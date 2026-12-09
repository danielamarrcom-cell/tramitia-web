// Informe en español de los contadores anónimos de Tramitia (Workers Analytics Engine, dataset tramitia_eventos).
//
// Uso:
//   CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... node scripts/informe-contadores.mjs [días]
//
// El token solo necesita el permiso «Account Analytics: Read» (Cloudflare → Mi perfil → Tokens de API).
// No se guarda en el repositorio. Los contadores no tienen texto, IP ni identificadores (ver SEGURIDAD-Y-DATOS.md).
//
// Columnas de cada punto: blob1 = evento, blob2 = trámite/categoría/página, blob3 = origen,
// blob4 = dispositivo, blob5 = país, double1 = 1.

const DATASET = 'tramitia_eventos';

export const pct = (a, b) => (b > 0 ? `${((a / b) * 100).toFixed(1).replace('.', ',')} %` : '—');
const num = (n) => Number(n || 0).toLocaleString('es-CO');

/** Convierte filas [{evento, total}] en un mapa evento → total. */
export const porEvento = (filas) => Object.fromEntries(filas.map((f) => [f.evento, Number(f.total)]));

/** Arma el texto del informe a partir de los resultados de las consultas. */
export function armarInforme({ dias, eventos, origenes, tramites, dispositivos, paginas }) {
  const e = porEvento(eventos);
  const g = (k) => e[k] ?? 0;
  const L = [];
  L.push(`INFORME DE TRAMITIA — últimos ${dias} días`, '');

  L.push('1. Visitas');
  L.push(`   Páginas vistas: ${num(g('vista'))}`);
  L.push(`   Personas que llegaron desde fuera: ${num(g('llegada'))}`);
  if (origenes.length) {
    L.push('   De dónde llegan:');
    for (const o of origenes) L.push(`     - ${o.origen || 'sin dato'}: ${num(o.total)} (${pct(o.total, g('llegada'))})`);
  }
  L.push('');

  L.push('2. ¿Resuelven su trámite?');
  L.push(`   Empezaron un trámite: ${num(g('flujo_inicio'))}`);
  L.push(`   Lo terminaron: ${num(g('flujo_fin'))} (${pct(g('flujo_fin'), g('flujo_inicio'))} de los que empezaron)`);
  L.push(`   Descargaron el PDF: ${num(g('pdf'))} · imprimieron: ${num(g('imprimir'))} · copiaron el texto: ${num(g('copiar'))}`);
  L.push(`   Llevaron el resultado (PDF, imprimir o copiar) sobre los que terminaron: ${pct(g('pdf') + g('imprimir') + g('copiar'), g('flujo_fin'))}`);
  L.push(`   «¿Le sirvió?» Sí: ${num(g('util_si'))} · No: ${num(g('util_no'))} (${pct(g('util_si'), g('util_si') + g('util_no'))} dice que sí)`);
  L.push(`   Buscador del inicio: encontró su trámite ${num(g('clasificar_ok'))} veces; no lo encontró ${num(g('clasificar_no'))} (${pct(g('clasificar_no'), g('clasificar_ok') + g('clasificar_no'))} sin resultado)`);
  L.push('');

  if (tramites.length) {
    L.push('3. Trámites más usados (los que empezaron)');
    for (const t of tramites) L.push(`   - ${t.etiqueta}: ${num(t.total)}`);
    L.push('');
  }

  L.push('4. Blog');
  L.push(`   Guía útil: Sí ${num(g('guia_util_si'))} · No ${num(g('guia_util_no'))} (${pct(g('guia_util_si'), g('guia_util_si') + g('guia_util_no'))} dice que sí)`);
  L.push(`   Abrieron el video narrado: ${num(g('video'))} · usaron la calculadora de plazos: ${num(g('calculadora'))} · compartieron: ${num(g('compartir'))}`);
  if (paginas.length) {
    L.push('   Páginas más vistas:');
    for (const p of paginas) L.push(`     - ${p.etiqueta}: ${num(p.total)}`);
  }
  L.push('');

  L.push('5. Tramitia Familia');
  L.push(`   Inscripciones a la lista de espera: ${num(g('lista_espera'))} (la lista está cerrada mientras un abogado revisa la política de datos)`);
  L.push('');

  if (dispositivos.length) {
    L.push('6. Dispositivo');
    const total = dispositivos.reduce((s, d) => s + Number(d.total), 0);
    for (const d of dispositivos) L.push(`   - ${d.dispositivo || 'sin dato'}: ${num(d.total)} (${pct(d.total, total)})`);
    L.push('');
  }

  L.push('Nota: son contadores anónimos; no se sabe quién es cada persona ni se unen entre sí, así que los porcentajes son aproximados.');
  return L.join('\n');
}

async function consultar(cuenta, token, sql) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cuenta}/analytics_engine/sql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: sql,
  });
  if (!r.ok) {
    const cuerpo = await r.text();
    throw new Error(`Cloudflare respondió ${r.status}: ${cuerpo.slice(0, 300)}`);
  }
  return (await r.json()).data ?? [];
}

async function main() {
  const cuenta = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const dias = Math.max(1, Math.min(90, Number(process.argv[2]) || 28));
  if (!cuenta || !token) {
    console.error('Faltan CLOUDFLARE_ACCOUNT_ID y CLOUDFLARE_API_TOKEN (permiso «Account Analytics: Read»).');
    process.exit(1);
  }
  const rango = `timestamp > NOW() - INTERVAL '${dias}' DAY`;
  const q = (sql) => consultar(cuenta, token, sql);
  const [eventos, origenes, tramites, dispositivos, paginas] = await Promise.all([
    q(`SELECT blob1 AS evento, SUM(_sample_interval * double1) AS total FROM ${DATASET} WHERE ${rango} GROUP BY evento`),
    q(`SELECT blob3 AS origen, SUM(_sample_interval * double1) AS total FROM ${DATASET} WHERE ${rango} AND blob1 = 'llegada' GROUP BY origen ORDER BY total DESC`),
    q(`SELECT blob2 AS etiqueta, SUM(_sample_interval * double1) AS total FROM ${DATASET} WHERE ${rango} AND blob1 = 'flujo_inicio' AND blob2 != '' GROUP BY etiqueta ORDER BY total DESC LIMIT 10`),
    q(`SELECT blob4 AS dispositivo, SUM(_sample_interval * double1) AS total FROM ${DATASET} WHERE ${rango} AND blob1 = 'vista' GROUP BY dispositivo ORDER BY total DESC`),
    q(`SELECT blob2 AS etiqueta, SUM(_sample_interval * double1) AS total FROM ${DATASET} WHERE ${rango} AND blob1 = 'vista' AND blob2 LIKE '/blog/%' GROUP BY etiqueta ORDER BY total DESC LIMIT 10`),
  ]);
  console.log(armarInforme({ dias, eventos, origenes, tramites, dispositivos, paginas }));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
