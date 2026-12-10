// Genera: PLANNING-30-DIAS.md, copy/NN-*.md y portadas/NN-*.png a partir de datos/planning.json.
// Uso: node reels/scripts/generar.mjs [--sin-portadas]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { ICONOS } from './iconos.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROYECTO = resolve(RAIZ, '..');
const datos = JSON.parse(readFileSync(join(RAIZ, 'datos/planning.json'), 'utf8'));
const FUENTES = readFileSync(join(PROYECTO, 'FUENTES.md'), 'utf8');
const sinPortadas = process.argv.includes('--sin-portadas');
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const pad = (n) => String(n).padStart(2, '0');
const slug = (r) => `${pad(r.n)}-${r.guia}`.slice(0, 70);
const dia = (f) => DIAS[new Date(f + 'T12:00:00-05:00').getDay()];
const fechaLarga = (f) => `${dia(f)} ${Number(f.slice(8))}/${f.slice(5, 7)}/${f.slice(0, 4)}`;

/* ── 1. Verificación: cada norma citada debe estar en FUENTES.md ───────────── */
const reNorma = /(Resolución|Decreto-ley|Decreto|Ley|Circular Externa)\s+([0-9][0-9.\-A-Za-z]*)\s+de\s+(\d{4})/g;
const avisos = [];
for (const r of datos.reels) {
  const texto = [...r.fuentes, r.resumen, ...r.puntos].join(' | ');
  for (const m of texto.matchAll(reNorma)) {
    const numero = m[2].replace(/\.$/, '');
    if (!FUENTES.includes(numero) || !FUENTES.includes(m[3])) avisos.push(`Reel ${r.n}: «${m[0]}» no aparece en FUENTES.md`);
  }
  const guiaOk = (() => { try { readFileSync(join(PROYECTO, 'src/content/blog', r.guia + '.md')); return true; } catch { return false; } })();
  if (!guiaOk) avisos.push(`Reel ${r.n}: la guía «${r.guia}» no existe`);
  const pub = (() => { try { return readFileSync(join(PROYECTO, 'src/content/blog', r.guia + '.md'), 'utf8').match(/publicado:\s*"([\d-]+)"/)?.[1]; } catch { return null; } })();
  if (pub && pub > r.fecha) avisos.push(`Reel ${r.n} (${r.fecha}): la guía sale el ${pub}, después del reel`);
  r._publicadaGuia = pub;
}
if (avisos.length) { console.error('⚠ AVISOS DE VERIFICACIÓN\n' + avisos.join('\n')); process.exitCode = 1; } else console.log('✔ Todas las normas citadas están en FUENTES.md y cada guía ya está publicada el día del reel.');

/* ── 2. Copy por reel (Instagram + SEO) ────────────────────────────────────── */
const BASE_TAGS = ['Tramitia', 'EPS', 'DerechosEnSalud', 'Colombia'];
const hashtags = (r) => [...BASE_TAGS, ...r.tags].map((t) => '#' + t).join(' ');
const url = (r) => `tramitia.org/blog/${r.guia}`;

function copyReel(r) {
  const titulo = r.titulo.replace(/\n/g, ' ');
  return `# Reel ${pad(r.n)} · ${titulo}

**Publicar:** ${fechaLarga(r.fecha)} · **Serie:** ${r.serie} · **Duración objetivo:** 65–80 s (más de 1 minuto)

## Gancho (primeros 3 segundos, texto grande en pantalla + voz)
${r.hook}

## Portada
- Título grande: **${titulo}**
- Pregunta gancho: ${r.hook}
- Archivo: \`reels/portadas/${slug(r)}.png\`

## Situación (escena 2, personajes ilustrativos, sin datos reales de nadie)
${r.situacion}

## Puntos en pantalla (cada uno con su norma)
${r.puntos.map((p) => `- ${p}`).join('\n')}

**Fuentes oficiales que se muestran en el video:** ${r.fuentes.join(' · ')}

## Descripción de Instagram (lista para pegar)
\`\`\`
${r.hook}

${r.resumen}

${r.puntos.map((p) => `✅ ${p}`).join('\n')}

📜 Fuente oficial: ${r.fuentes.join(' · ')}

🔎 Guía completa y calculadora de plazos gratis: ${url(r)} (enlace en la bio)

💾 Guarda este video para cuando lo necesites y compártelo con quien cuide de sus papás.

${hashtags(r)}

Información general basada en fuentes oficiales. No reemplaza asesoría jurídica ni médica. Tramitia no es una entidad del Estado ni una EPS.
\`\`\`

## SEO (Google, YouTube Shorts, búsqueda de Instagram)
- **Palabra clave principal:** ${r.keyword}
- **Título para YouTube Shorts (≤ 70 caracteres):** ${(r.hook.replace(/[¿?]/g, '').trim() + ' | Tramitia').slice(0, 70)}
- **Texto alternativo de la portada:** Portada de Tramitia con el título «${titulo}» y la pregunta «${r.hook}».
- **Nombre del archivo de video:** ${slug(r)}.mp4
- **Guía que respalda el video (incrustar el reel ahí):** ${url(r)}${r._publicadaGuia ? ` (publicada ${r._publicadaGuia})` : ''}
- **Comentario fijado:** «Fuente: ${r.fuentes[0]}. Guía completa en ${datos.meta.sitio}»

## Antes de publicar
- [ ] Cada cifra y norma coincide con \`FUENTES.md\` (el script \`generar.mjs\` lo revisa).
- [ ] Texto en pantalla y voz dicen lo mismo y citan la norma.
- [ ] Sale el aviso final (información general; urgencias → ir a urgencias).
- [ ] La guía enlazada ya está publicada.
`;
}

/* ── 3. PLANNING-30-DIAS.md ────────────────────────────────────────────────── */
function planning() {
  const filas = datos.reels.map((r) => `| ${r.n} | ${fechaLarga(r.fecha)} | ${r.serie} | ${r.hook} | ${r.titulo.replace(/\n/g, ' ')} | ${r.puntos.slice(0, 2).join('; ')} | ${r.fuentes[0]} | [${r.guia}](../src/content/blog/${r.guia}.md) | ${r.keyword} |`).join('\n');
  return `# Tramitia · Planning de Reels · 30 días (${fechaLarga(datos.meta.inicio)} → ${fechaLarga(datos.reels.at(-1).fecha)})

> Todo dato sale de \`FUENTES.md\` (normas y cifras oficiales leídas en la fuente). Si un dato no está ahí, no entra a un video.
> Los personajes son ilustrativos: nunca se usan personas ni datos de salud reales.
> **Video de prueba: Reel 1.** Carpeta \`reels/prueba-01/\`.

## 1. La fórmula de cada reel (más de 1 minuto, 65–80 s)

| Segundos | Bloque | Qué pasa en pantalla |
|---|---|---|
| 0–4 | **Gancho** | Pregunta grande, una palabra resaltada, movimiento desde el primer cuadro |
| 4–16 | **Situación real** | Personaje ilustrado en una escena cotidiana (llamada, farmacia, clínica) |
| 16–56 | **Lo que dice la norma** | 3 a 4 datos, uno por escena, con cifra gigante y chip con la norma |
| 56–68 | **Qué hacer** | Lista de pasos que se marcan uno a uno |
| 68–80 | **Cierre** | Fuentes oficiales, «guarda y comparte», tramitia.org, aviso |

Reglas de retención: cambio visual cada 3–5 s · subtítulos grandes siempre (la mayoría ve sin sonido) · **zona segura (1080 × 1920): 250 px libres arriba, 480 px abajo, 80 px a la izquierda y 120 px a la derecha** (barra, usuario, descripción, audio y botones de Instagram); logo, textos y subtítulos solo dentro de ese recuadro · el final conecta con el gancho para que den otra vuelta.

## 2. Ritmo semanal

| Día | Serie | Para qué sirve |
|---|---|---|
| Lunes | SABÍAS QUE | Un derecho o norma que casi nadie conoce |
| Martes | SITUACIÓN REAL | Caso cotidiano → qué hacer |
| Miércoles | DATO OFICIAL | Cifras de la Defensoría / Supersalud |
| Jueves | MITO O VERDAD | Desmontar una creencia |
| Viernes | PASO A PASO | Cómo hacer el trámite |
| Sábado | PARA FAMILIAS | Hijos y cuidadores (el público que más comparte) |
| Domingo | GUÁRDALO | Resumen para guardar (señal fuerte para el algoritmo) |

Hora sugerida (hipótesis a validar con Insights en las 2 primeras semanas): 12:00 m. o 7:00 p. m. (hora de Colombia).

## 3. Calendario

| # | Fecha | Serie | Pregunta gancho | Título de portada | Datos clave | Fuente oficial | Guía (SEO) | Palabra clave |
|---|---|---|---|---|---|---|---|---|
${filas}

Cada fila tiene su descripción lista en \`reels/copy/\` y su portada en \`reels/portadas/\`.

## 4. SEO: cómo hacer que nos encuentren en Google

1. **Una palabra clave por reel**, la misma de la guía del blog (columna «Palabra clave»). Va en la primera línea de la descripción, en el texto en pantalla y en el nombre del archivo.
2. **Cada reel apunta a su guía** y la guía incrusta el reel: Google ya indexa las guías (\`BlogPosting\`, \`FAQPage\`); el video aumenta el tiempo en página.
3. **Misma pieza, tres lugares:** Instagram, YouTube Shorts (el título sí posiciona en Google) y TikTok. Cambia solo el título y los hashtags.
4. **Biografía de Instagram con palabras clave:** «Trámites de salud paso a paso · EPS, tutela, reclamos · Colombia».
5. **Texto alternativo** en cada portada y **subtítulos incrustados** (Instagram los lee para recomendar).
6. **Hashtags:** 4 de marca + 3 específicos del tema (ya en cada copy). No más de 8.

## 5. Control de calidad (solo información validada)

- \`node reels/scripts/generar.mjs\` falla si un reel cita una norma que no está en \`FUENTES.md\` o enlaza a una guía que aún no salió.
- Sin cifras de prensa. Solo Defensoría del Pueblo, Supersalud, normas en sitios oficiales.
- Datos con año (p. ej. «2023») siempre muestran el año en pantalla.
- Canales de la Supersalud: confirmar que el formulario PQRD esté activo antes de publicar los reels 12, 18 y 26 (en octubre de 2026 estuvo suspendido por mantenimiento).
- Urgencias: cualquier reel que hable de trámites cierra recordando que en urgencias no piden autorización.
- Pendiente de verificar (no se usa): plazos de la Resolución 4331 de 2012.

## 6. Banco de reserva (para reemplazar o repetir con otro ángulo)

${datos.reserva.map((x) => `- ${x}`).join('\n')}

## 7. Producción

1. Cada reel se construye con la misma plantilla animada (marca Tramitia, 1080 × 1920, 30 fps) a partir de \`datos/planning.json\`.
2. Voz: se elige una vez y se usa en los 30 (pendiente de decidir).
3. Música: instrumental suave, −20 dB bajo la voz, sin letra.
4. Entrega por reel: video .mp4, portada .png, descripción .md.
`;
}

mkdirSync(join(RAIZ, 'copy'), { recursive: true });
mkdirSync(join(RAIZ, 'portadas'), { recursive: true });
for (const r of datos.reels) writeFileSync(join(RAIZ, 'copy', slug(r) + '.md'), copyReel(r));
writeFileSync(join(RAIZ, 'PLANNING-30-DIAS.md'), planning());
console.log(`✔ ${datos.reels.length} copies y PLANNING-30-DIAS.md escritos`);

/* ── 4. Portadas 1080 × 1920 (lo importante dentro del recuadro 1080 × 1440 de la cuadrícula) ── */
const logoB64 = readFileSync(join(PROYECTO, 'public/marca/tramitia-horizontal.png')).toString('base64');
const fuenteUrl = pathToFileURL(join(PROYECTO, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')).href;
const fuenteExt = pathToFileURL(join(PROYECTO, 'node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2')).href;
export const CSS_BASE = `
@font-face{font-family:'Inter';src:url('${fuenteExt}') format('woff2');font-weight:100 900;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Inter';src:url('${fuenteUrl}') format('woff2');font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:'Inter',system-ui,sans-serif;color:#1e293b;background:linear-gradient(180deg,#eef7fe 0%,#f6fbff 55%,#fff 100%);position:relative}
.m{position:absolute;border-radius:50%;filter:blur(90px);opacity:.5}
.m1{width:760px;height:760px;background:#5cc2ec;left:-260px;top:-200px}
.m2{width:700px;height:700px;background:#4fcbb4;right:-260px;bottom:-220px}
.puntos{position:absolute;inset:0;background-image:radial-gradient(#cfe6f5 3px,transparent 3px);background-size:54px 54px;opacity:.55;-webkit-mask-image:linear-gradient(180deg,transparent,#000 40%,transparent)}
.grad{background:linear-gradient(120deg,#0f86c8 0%,#0e8a74 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
`;

function htmlPortada(r) {
  const lineas = r.titulo.split('\n');
  return `<!doctype html><meta charset="utf-8"><style>${CSS_BASE}
.zona{position:absolute;left:90px;right:90px;top:250px;bottom:250px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.fila{width:100%;display:flex;justify-content:space-between;align-items:center}
.fila img{height:76px}
.serie{background:#fff;border:3px solid #cfe6f5;border-radius:999px;padding:14px 34px;font-weight:800;font-size:34px;letter-spacing:.06em;color:#08669f;box-shadow:0 8px 24px -10px rgb(35 120 180/.35)}
.titulo{width:100%;text-align:center;font-weight:900;letter-spacing:-.035em;line-height:.98}
.titulo div{white-space:nowrap}
.pregunta{width:100%;background:#fff;border:3px solid #cfe6f5;border-radius:44px;padding:34px 44px;text-align:center;font-size:50px;font-weight:700;line-height:1.2;text-wrap:balance;box-shadow:0 30px 60px -28px rgb(35 120 180/.45)}
.pregunta b{display:block;font-size:30px;letter-spacing:.1em;text-transform:uppercase;color:#0a7d69;margin-bottom:10px}
.icono{width:380px;height:380px;border-radius:50%;background:#fff;border:3px solid #cfe6f5;display:grid;place-items:center;box-shadow:0 40px 80px -30px rgb(35 120 180/.45)}
.icono svg{width:250px;height:250px}
.pie{font-size:36px;font-weight:700;color:#4b5b6b;display:flex;gap:18px;align-items:center}
.pie i{font-style:normal;background:#e9f7f3;border:3px solid #c4e8de;color:#0a7d69;border-radius:999px;padding:8px 22px;font-size:30px}
</style>
<div class="m m1"></div><div class="m m2"></div><div class="puntos"></div>
<div class="zona">
  <div class="fila"><img src="data:image/png;base64,${logoB64}"><div class="serie">${r.serie}</div></div>
  <div class="titulo" id="t">${lineas.map((l, i) => `<div class="${i === lineas.length - 1 && lineas.length > 1 ? 'grad' : ''}">${l}</div>`).join('')}</div>
  <div class="pregunta"><b>${r.sub}</b>${r.hook}</div>
  <div class="icono">${ICONOS[r.icono] ?? ICONOS.corazon}</div>
  <div class="pie">tramitia.org <i>✓ Fuente oficial</i></div>
</div>
<script>
  const t=document.getElementById('t');let fs=190;t.style.fontSize=fs+'px';
  while(fs>70&&[...t.children].some(d=>d.scrollWidth>t.clientWidth)){fs-=4;t.style.fontSize=fs+'px'}
  [...t.children].forEach(d=>{d.style.width='fit-content';d.style.margin='0 auto'});
  while(fs>70&&[...t.children].some(d=>d.getBoundingClientRect().width>t.clientWidth)){fs-=4;t.style.fontSize=fs+'px'}
</script>`;
}

if (!sinPortadas) {
  const { chromium } = await import('@playwright/test');
  const nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const r of datos.reels) {
    const f = join(RAIZ, 'portadas', '_tmp.html');
    writeFileSync(f, htmlPortada(r));
    await pag.goto(pathToFileURL(f).href);
    await pag.evaluate(() => document.fonts.ready);
    await pag.screenshot({ path: join(RAIZ, 'portadas', slug(r) + '.png') });
  }
  await nav.close();
  const { unlinkSync } = await import('node:fs');
  unlinkSync(join(RAIZ, 'portadas', '_tmp.html'));
  console.log(`✔ ${datos.reels.length} portadas en reels/portadas/`);
}
