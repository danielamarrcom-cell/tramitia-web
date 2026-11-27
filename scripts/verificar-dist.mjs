// Verificación de privacidad y seguridad del sitio compilado (dist/). Corre en cada build: si falla, no se despliega.
//  1. Ningún <script> ejecutable en línea (la CSP es estricta: script-src 'self').
//  2. Ningún <style> en línea ni atributo style="" (CSP: style-src 'self').
//  3. Ningún recurso cargado desde otro sitio (scripts, hojas de estilo, imágenes, fuentes, iframes).
//  4. Los enlaces a otros sitios llevan rel="noopener noreferrer".
//  5. Ningún JavaScript menciona servicios de terceros conocidos (analítica, píxeles, chats).
//  6. Ningún JavaScript hace fetch/sendBeacon a algo que no sea /api/.
import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const errores = [];

async function* archivos(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const ruta = join(dir, e.name);
    if (e.isDirectory()) yield* archivos(ruta);
    else yield ruta;
  }
}

const TERCEROS = /googletagmanager|google-analytics|gtag\(|fbq\(|facebook\.net|hotjar|clarity\.ms|segment\.(io|com)|mixpanel|intercom|crisp\.chat|tawk\.to|fonts\.googleapis|fonts\.gstatic|cloudflareinsights|sentry|datadog|newrelic/i;

let paginas = 0;
for await (const ruta of archivos(DIST)) {
  const rel = ruta.slice(DIST.length);
  const ext = extname(ruta);
  if (ext === '.html') {
    paginas++;
    const html = await readFile(ruta, 'utf8');
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1];
      const tipo = /type=["']?([^"'\s>]+)/i.exec(attrs)?.[1] ?? '';
      const esDatos = /application\/(ld\+)?json/i.test(tipo);
      if (!/\bsrc=/i.test(attrs) && !esDatos && m[2].trim()) errores.push(`${rel}: <script> en línea`);
      const src = /\bsrc=["']([^"']+)/i.exec(attrs)?.[1];
      if (src && /^(https?:)?\/\//i.test(src)) errores.push(`${rel}: script de otro sitio: ${src}`);
    }
    if (/<style\b/i.test(html)) errores.push(`${rel}: <style> en línea`);
    if (/\sstyle=["']/i.test(html)) errores.push(`${rel}: atributo style="" en línea`);
    for (const m of html.matchAll(/<(link|img|iframe|source|video|audio|embed|object)\b[^>]*?(?:href|src|srcset|data)=["']([^"']+)["'][^>]*>/gi)) {
      const [etiqueta, nombre, valor] = m;
      if (nombre.toLowerCase() === 'link' && /rel=["'](canonical|alternate|sitemap)["']/i.test(etiqueta)) continue;
      if (/^(https?:)?\/\//i.test(valor)) errores.push(`${rel}: recurso de otro sitio en <${nombre}>: ${valor}`);
    }
    for (const m of html.matchAll(/<a\b[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
      if (m[1].startsWith('https://tramitia.org')) continue;
      if (!/rel=["'][^"']*noopener[^"']*noreferrer|rel=["'][^"']*noreferrer[^"']*noopener/i.test(m[0])) errores.push(`${rel}: enlace externo sin rel="noopener noreferrer": ${m[1]}`);
    }
    if (TERCEROS.test(html)) errores.push(`${rel}: menciona un servicio de terceros`);
  }
  if (ext === '.js' || ext === '.mjs') {
    const js = await readFile(ruta, 'utf8');
    if (TERCEROS.test(js)) errores.push(`${rel}: menciona un servicio de terceros`);
    for (const m of js.matchAll(/(?:fetch|sendBeacon)\(\s*(["'`])([^"'`]*)\1/g)) {
      if (!m[2].startsWith('/api/')) errores.push(`${rel}: envío de red a «${m[2]}» (solo se permite /api/)`);
    }
  }
}

if (paginas === 0) errores.push('No se encontraron páginas en dist/. ¿Corrió astro build?');

// 7. Si la web está abierta al público, ninguna página puede tener datos pendientes («[POR DEFINIR]»),
//    por ejemplo los datos del responsable que exige el Decreto 1377 de 2013 en la política de datos.
const wrangler = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
if (/"ACCESO"\s*:\s*"publico"/.test(wrangler)) {
  for await (const ruta of archivos(DIST)) {
    if (extname(ruta) === '.html' && (await readFile(ruta, 'utf8')).includes('[POR DEFINIR]')) {
      errores.push(`${ruta.slice(DIST.length)}: tiene datos «[POR DEFINIR]» y la web está abierta al público`);
    }
  }
}
if (errores.length) {
  console.error(`\n✗ Verificación de privacidad: ${errores.length} problema(s)\n  - ${[...new Set(errores)].join('\n  - ')}\n`);
  process.exit(1);
}
console.log(`✓ Verificación de privacidad: ${paginas} páginas sin scripts en línea, sin estilos en línea y sin recursos de terceros.`);
