// Worker de Tramitia: entrega el sitio estático, agrega cabeceras de seguridad y atiende dos rutas de API.
//
//   POST /api/evento        contador anónimo de uso. Solo acepta nombres de evento, trámites y páginas de listas cerradas.
//                           No guarda IP, ni texto, ni identificadores. Escribe en Workers Analytics Engine.
//   POST /api/lista-espera  inscripción a la lista de espera de Tramitia Familia (correo, nombre y ciudad opcionales).
//                           Requiere autorización expresa y guarda la versión del texto aceptado y la fecha.
//
// Privacidad: este Worker NUNCA recibe datos de salud. Los casos se procesan en el navegador de la persona.

interface D1 {
  prepare(sql: string): { bind(...valores: unknown[]): { run(): Promise<unknown> } };
}
interface AnalyticsEngine {
  writeDataPoint(punto: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void;
}
interface Limitador {
  limit(opciones: { key: string }): Promise<{ success: boolean }>;
}
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB?: D1;
  METRICAS?: AnalyticsEngine;
  LIMITE?: Limitador;
  LISTA_ESPERA_ACTIVA?: string;
  /** 'produccion' en Cloudflare; 'local' en .dev.vars. */
  ENTORNO?: string;
}

const DOMINIO = 'tramitia.org';

const EVENTOS = new Set([
  'vista', 'llegada', 'flujo_inicio', 'flujo_fin', 'pdf', 'imprimir', 'copiar', 'util_si', 'util_no', 'siguiente',
  'clasificar_ok', 'clasificar_no', 'lista_espera',
]);
const FLUJOS = new Set(['cita-medica', 'medicamentos', 'autorizaciones-y-cirugias', 'reclamo-eps', 'queja-supersalud', 'tutela']);
const ORIGENES = new Set(['directo', 'interno', 'google', 'bing', 'whatsapp', 'facebook', 'instagram', 'x', 'otro']);
const RUTA = /^\/(?:|salud\/(?:[a-z-]{3,40}\/)?|tu-privacidad\/|familia\/|legal\/[a-z-]{3,40}\/)$/;
const CORREO = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const VERSIONES_AUTORIZACION = new Set(['lista-espera-v1-2026-11']);

function cabecerasSeguridad(respuesta: Response, https: boolean): Response {
  const r = new Response(respuesta.body, respuesta);
  const h = r.headers;
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
  h.set('Content-Security-Policy', csp);
  h.set('Referrer-Policy', 'no-referrer');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', 'DENY');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  if (https) h.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  return r;
}

const json = (datos: unknown, status = 200) =>
  new Response(JSON.stringify(datos), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const vacio = (status = 204) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

async function leerJson(request: Request, max = 2_000): Promise<Record<string, unknown> | null> {
  const largo = Number(request.headers.get('content-length') ?? '0');
  if (largo > max) return null;
  const crudo = await request.text();
  if (crudo.length > max) return null;
  try {
    const dato = JSON.parse(crudo);
    return dato && typeof dato === 'object' ? (dato as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Mismo origen: rechaza envíos desde otros sitios. */
function mismoOrigen(request: Request, url: URL): boolean {
  const origen = request.headers.get('origin');
  return !origen || origen === url.origin;
}

function dispositivo(ua: string): string {
  if (/iPad|Tablet/i.test(ua)) return 'tableta';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'movil';
  return 'computador';
}

async function evento(request: Request, env: Env, url: URL): Promise<Response> {
  if (!mismoOrigen(request, url)) return vacio(403);
  const d = await leerJson(request, 500);
  if (!d) return vacio(400);
  const e = texto(d.e, 30);
  if (!EVENTOS.has(e)) return vacio(400);
  const f = texto(d.f, 40);
  const p = texto(d.p, 80);
  const o = texto(d.o, 20);
  // Solo valores de las listas cerradas. Cualquier otra cosa se descarta.
  const etiqueta = FLUJOS.has(f) ? f : RUTA.test(p) ? p : '';
  const origen = ORIGENES.has(o) ? o : '';
  const pais = String((request as Request & { cf?: { country?: string } }).cf?.country ?? '').slice(0, 2);
  env.METRICAS?.writeDataPoint({
    indexes: [e],
    blobs: [e, etiqueta, origen, dispositivo(request.headers.get('user-agent') ?? ''), pais],
    doubles: [1],
  });
  return vacio();
}

async function listaEspera(request: Request, env: Env, url: URL): Promise<Response> {
  if (!mismoOrigen(request, url)) return json({ error: 'origen' }, 403);
  if (env.LISTA_ESPERA_ACTIVA !== '1' || !env.DB) return json({ error: 'no-disponible' }, 503);
  // La IP se usa solo aquí, en memoria, para limitar abusos. No se guarda.
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  if (env.LIMITE && !(await env.LIMITE.limit({ key: ip })).success) return json({ error: 'muchos-intentos' }, 429);
  const d = await leerJson(request);
  if (!d) return json({ error: 'datos' }, 400);
  if (texto(d.sitio_web, 200)) return json({ ok: true }, 201); // trampa para robots
  const correo = texto(d.correo, 254).toLowerCase();
  const version = texto(d.version, 60);
  if (!CORREO.test(correo) || d.autoriza !== true || !VERSIONES_AUTORIZACION.has(version)) return json({ error: 'datos' }, 400);
  const ahora = new Date().toISOString();
  await env.DB.prepare(
    'INSERT OR IGNORE INTO lista_espera (correo, nombre, ciudad, autorizacion_version, autorizacion_fecha, creado) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(correo, texto(d.nombre, 100) || null, texto(d.ciudad, 100) || null, version, ahora, ahora)
    .run();
  // Misma respuesta si el correo ya existía: no revela quién está inscrito.
  return json({ ok: true }, 201);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const https = url.protocol === 'https:';
    // Una sola dirección: www y http redirigen a https://tramitia.org (solo en producción)
    if (env.ENTORNO === 'produccion' && (url.hostname === `www.${DOMINIO}` || (url.hostname === DOMINIO && !https))) {
      return Response.redirect(`https://${DOMINIO}${url.pathname}${url.search}`, 301);
    }
    let respuesta: Response;
    if (url.pathname === '/api/evento') respuesta = request.method === 'POST' ? await evento(request, env, url) : vacio(405);
    else if (url.pathname === '/api/lista-espera') respuesta = request.method === 'POST' ? await listaEspera(request, env, url) : json({ error: 'metodo' }, 405);
    else if (url.pathname.startsWith('/api/')) respuesta = vacio(404);
    else respuesta = await env.ASSETS.fetch(request);
    return cabecerasSeguridad(respuesta, https);
  },
};
