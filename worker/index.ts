// Worker de Tramitia: entrega el sitio estático, agrega cabeceras de seguridad y atiende dos rutas de API.
//
//   POST /api/evento        contador anónimo de uso. Solo acepta nombres de evento, trámites y páginas de listas cerradas.
//                           No guarda IP, ni texto, ni identificadores. Escribe en Workers Analytics Engine.
//   GET  /api/lista-espera  { abierta: true|false } para mostrar el formulario o el aviso «abre pronto» (sin datos personales).
//   POST /api/lista-espera  inscripción a la lista de espera de Tramitia Familia (correo; celular, nombre y ciudad opcionales).
//                           Requiere autorización expresa y guarda la versión del texto aceptado y la fecha.
//
// Privacidad: este Worker NUNCA recibe datos de salud. Los casos se procesan en el navegador de la persona.

import INDICE_BLOG from './blog-indice.json';

// HTMLRewriter es parte del entorno de Cloudflare Workers (tipos mínimos para TypeScript).
interface ElementoHtml {
  getAttribute(nombre: string): string | null;
  remove(): void;
}
declare class HTMLRewriter {
  on(selector: string, manejador: { element(e: ElementoHtml): void }): HTMLRewriter;
  transform(respuesta: Response): Response;
}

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
  /** 'clave' = piloto cerrado con usuario y clave; 'publico' = abierto a todos. */
  ACCESO?: string;
  /** Clave del piloto cerrado (secreto: npx wrangler secret put CLAVE_PILOTO). */
  CLAVE_PILOTO?: string;
  /** Solo en local (.dev.vars): simula otra fecha para ver qué guías del blog estarían publicadas. */
  BLOG_HASTA?: string;
}

// ── Blog: publicación automática por fecha ──
// Todas las guías se construyen y despliegan de una vez; el Worker solo muestra las que ya llegaron a su fecha
// en hora de Colombia: oculta las futuras de las listas, responde 404 en su página y arma el sitemap y el RSS
// solo con las publicadas. Así sale una guía nueva cada día sin volver a desplegar y sin intervención de nadie.
interface GuiaIndice {
  slug: string;
  titulo: string;
  descripcion: string;
  publicado: string;
  actualizado: string;
}
const GUIAS = INDICE_BLOG as GuiaIndice[];
const hoyColombia = (env: Env) =>
  env.ENTORNO !== 'produccion' && env.BLOG_HASTA && /^\d{4}-\d{2}-\d{2}$/.test(env.BLOG_HASTA)
    ? env.BLOG_HASTA
    : new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
const publicadas = (hoy: string) => GUIAS.filter((g) => g.publicado <= hoy);
const xml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function sitemapBlog(hoy: string): Response {
  const lista = publicadas(hoy);
  const urls = [
    `<url><loc>https://${DOMINIO}/blog/</loc><lastmod>${lista[0]?.actualizado ?? hoy}</lastmod></url>`,
    ...lista.map((g) => `<url><loc>https://${DOMINIO}/blog/${g.slug}/</loc><lastmod>${g.actualizado}</lastmod></url>`),
  ];
  const cuerpo = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(cuerpo, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

function rssBlog(hoy: string): Response {
  const items = publicadas(hoy)
    .slice(0, 30)
    .map((g) => {
      const url = `https://${DOMINIO}/blog/${g.slug}/`;
      const fecha = new Date(`${g.publicado}T06:00:00-05:00`).toUTCString();
      return `<item><title>${xml(g.titulo)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${fecha}</pubDate><description>${xml(g.descripcion)}</description></item>`;
    });
  const cuerpo = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Blog de Tramitia: guías de salud con la EPS</title><link>https://${DOMINIO}/blog/</link><atom:link href="https://${DOMINIO}/blog/rss.xml" rel="self" type="application/rss+xml"/><description>Guías sencillas para resolver problemas con la EPS, con fuentes oficiales.</description><language>es-co</language>${items.join('')}</channel></rss>\n`;
  return new Response(cuerpo, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}

/** Quita de cualquier página HTML los elementos con data-publica posterior a hoy (guías que todavía no salen). */
function ocultarFuturas(respuesta: Response, hoy: string): Response {
  if (!(respuesta.headers.get('content-type') ?? '').includes('text/html')) return respuesta;
  const r = new Response(respuesta.body, respuesta);
  // La página cambia con la fecha aunque el archivo sea el mismo: sin ETag para que nadie vea una lista vieja.
  r.headers.delete('etag');
  r.headers.delete('last-modified');
  return new HTMLRewriter()
    .on('[data-publica]', {
      element(e) {
        const fecha = e.getAttribute('data-publica') ?? '';
        if (fecha > hoy) e.remove();
      },
    })
    .transform(r);
}

/** Para páginas HTML se pide siempre el archivo completo (sin «If-None-Match»), porque el resultado depende de la fecha. */
function sinCondicionales(request: Request): Request {
  if (!request.headers.has('if-none-match') && !request.headers.has('if-modified-since')) return request;
  const h = new Headers(request.headers);
  h.delete('if-none-match');
  h.delete('if-modified-since');
  return new Request(request, { headers: h });
}

async function paginaNoEncontrada(request: Request, env: Env): Promise<Response> {
  const pagina = await env.ASSETS.fetch(new Request(new URL('/404.html', request.url), { method: 'GET' }));
  return new Response(pagina.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

const USUARIO_PILOTO = 'piloto';

/** Comparación en tiempo constante para no dar pistas sobre la clave. */
function iguales(a: string, b: string): boolean {
  const ca = new TextEncoder().encode(a);
  const cb = new TextEncoder().encode(b);
  let diferencia = ca.length ^ cb.length;
  for (let i = 0; i < Math.max(ca.length, cb.length); i++) diferencia |= (ca[i] ?? 0) ^ (cb[i] ?? 0);
  return diferencia === 0;
}

const PAGINA_CERRADA = (mensaje: string) => `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Tramitia · piloto privado</title></head><body><main><h1>Tramitia está en piloto privado</h1><p>${mensaje}</p><p>Si quiere participar, escriba a info@tramitia.org.</p></main></body></html>`;

/**
 * Piloto cerrado: mientras ACCESO sea 'clave', toda la web pide usuario y clave (autenticación básica sobre HTTPS).
 * Si la clave no está configurada, la web queda CERRADA (falla segura), nunca abierta.
 */
function accesoPiloto(request: Request, env: Env): Response | null {
  if (env.ACCESO !== 'clave') return null;
  const cabeceras = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' };
  if (!env.CLAVE_PILOTO) return new Response(PAGINA_CERRADA('La web todavía no está abierta.'), { status: 503, headers: cabeceras });
  const auth = request.headers.get('authorization') ?? '';
  if (auth.startsWith('Basic ')) {
    try {
      const [usuario, ...resto] = atob(auth.slice(6)).split(':');
      if (iguales(usuario, USUARIO_PILOTO) && iguales(resto.join(':'), env.CLAVE_PILOTO)) return null;
    } catch {
      /* cabecera mal formada: se pide de nuevo */
    }
  }
  return new Response(PAGINA_CERRADA('Para entrar necesita el usuario y la clave del piloto.'), {
    status: 401,
    headers: { ...cabeceras, 'www-authenticate': 'Basic realm="Tramitia piloto", charset="UTF-8"' },
  });
}

const DOMINIO = 'tramitia.org';
// Guías del blog que se unieron a otra página (SEO: dos páginas competían por la misma búsqueda).
const REDIRECCIONES: Record<string, string> = {
  '/blog/como-poner-una-queja-ante-la-supersalud/': '/salud/queja-supersalud/', // unida el 2026-12-13
};

const EVENTOS = new Set([
  'vista', 'llegada', 'flujo_inicio', 'flujo_fin', 'pdf', 'imprimir', 'copiar', 'util_si', 'util_no', 'siguiente',
  'clasificar_ok', 'clasificar_no', 'lista_espera',
  // Blog: guía útil o no, compartir y uso de la calculadora de plazos (solo el nombre y la página)
  'guia_util_si', 'guia_util_no', 'compartir', 'calculadora',
  // Blog: alguien abrió el video narrado de la guía (solo el nombre y la página)
  'video',
]);
const FLUJOS = new Set(['cita-medica', 'medicamentos', 'autorizaciones-y-cirugias', 'reclamo-eps', 'queja-supersalud', 'tutela']);
const ORIGENES = new Set(['directo', 'interno', 'google', 'bing', 'whatsapp', 'facebook', 'instagram', 'x', 'otro']);
const CATEGORIAS = new Set(['salud', 'pension', 'subsidios', 'documentos', 'servicios-publicos', 'bancos', 'impuestos', 'transito']);
const RUTA = /^\/(?:|salud\/(?:[a-z-]{3,40}\/)?|salud\/eps\/(?:[a-z0-9-]{3,40}\/){1,2}|(?:pension|subsidios|documentos|servicios-publicos|bancos|impuestos|transito)\/|tu-privacidad\/|familia\/|en\/|convocatorias\/|legal\/[a-z-]{3,40}\/|blog\/(?:[a-z0-9-]{3,70}\/)?)$/;
const CORREO = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
// v1: correo, nombre y ciudad. v2 (desde el 2026-11-28): además el celular opcional.
const VERSIONES_AUTORIZACION = new Set(['lista-espera-v1-2026-11', 'lista-espera-v2-2026-11']);
const VERSION_CON_CELULAR = 'lista-espera-v2-2026-11';
// Celular colombiano: 10 dígitos que empiezan por 3. Se aceptan espacios, guiones y el indicativo +57.
const normalizarCelular = (v: unknown) => {
  const digitos = texto(v, 30).replace(/\D/g, '');
  return digitos.length === 12 && digitos.startsWith('57') ? digitos.slice(2) : digitos;
};

// El video animado del inicio (/video/historia-es/ y /video/historia-en/) se muestra dentro de la propia portada.
// Solo esas dos páginas pueden ser enmarcadas, y solo por este mismo sitio; todo lo demás sigue sin poder enmarcarse.
const EMBEBIBLE = /^\/video\/historia-[a-z]{2}\/$/;

function cabecerasSeguridad(respuesta: Response, https: boolean, ruta = ''): Response {
  const r = new Response(respuesta.body, respuesta);
  const h = r.headers;
  const embebible = EMBEBIBLE.test(ruta);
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
    embebible ? "frame-ancestors 'self'" : "frame-ancestors 'none'",
    ...(https ? ['upgrade-insecure-requests'] : []),
  ].join('; ');
  h.set('Content-Security-Policy', csp);
  h.set('Referrer-Policy', 'no-referrer');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('X-Frame-Options', embebible ? 'SAMEORIGIN' : 'DENY');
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
  const etiqueta = FLUJOS.has(f) || CATEGORIAS.has(f) ? f : RUTA.test(p) ? p : '';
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
  // El celular solo se acepta con la autorización que lo menciona (v2).
  const celular = normalizarCelular(d.celular);
  if (celular && (!/^3\d{9}$/.test(celular) || version !== VERSION_CON_CELULAR)) return json({ error: 'datos' }, 400);
  const ahora = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT OR IGNORE INTO lista_espera (correo, celular, nombre, ciudad, autorizacion_version, autorizacion_fecha, creado) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(correo, celular || null, texto(d.nombre, 100) || null, texto(d.ciudad, 100) || null, version, ahora, ahora)
      .run();
  } catch {
    // Sin registrar el correo ni los datos en los registros del servidor.
    return json({ error: 'servidor' }, 500);
  }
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
    const destino = REDIRECCIONES[url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`];
    if (destino) return Response.redirect(new URL(destino, url).toString(), 301);
    const cerrada = accesoPiloto(request, env);
    if (cerrada) return cabecerasSeguridad(cerrada, https);
    let respuesta: Response;
    if (url.pathname === '/api/evento') respuesta = request.method === 'POST' ? await evento(request, env, url) : vacio(405);
    else if (url.pathname === '/api/lista-espera') {
      // GET solo dice si las inscripciones están abiertas (sin datos personales); POST inscribe.
      if (request.method === 'POST') respuesta = await listaEspera(request, env, url);
      else if (request.method === 'GET') respuesta = json({ abierta: env.LISTA_ESPERA_ACTIVA === '1' && Boolean(env.DB) });
      else respuesta = json({ error: 'metodo' }, 405);
    }
    else if (url.pathname.startsWith('/api/')) respuesta = vacio(404);
    else if (url.pathname === '/sitemap-blog.xml') respuesta = sitemapBlog(hoyColombia(env));
    else if (url.pathname === '/blog/rss.xml') respuesta = rssBlog(hoyColombia(env));
    else {
      const hoy = hoyColombia(env);
      const guia = /^\/blog\/([a-z0-9-]+)\/?$/.exec(url.pathname);
      const futura = guia ? GUIAS.find((g) => g.slug === guia[1] && g.publicado > hoy) : undefined;
      const esHtml = url.pathname.endsWith('/') || url.pathname.endsWith('.html');
      respuesta = futura ? await paginaNoEncontrada(request, env) : ocultarFuturas(await env.ASSETS.fetch(esHtml ? sinCondicionales(request) : request), hoy);
    }
    return cabecerasSeguridad(respuesta, https, url.pathname);
  },
};
