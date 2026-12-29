// Revisa las guías del blog y genera el índice que usa el Worker para publicarlas solas en su fecha.
// Corre antes de cada build. Si algo falla, no se compila (y no se despliega).
//  1. Nombre del archivo = dirección de la guía (minúsculas, números y guiones).
//  2. Fechas válidas (AAAA-MM-DD) y una sola guía por dirección.
//  3. Las normas citadas deben estar en la lista de normas verificadas (FUENTES.md): ninguna norma sin verificar.
//  4. Una guía solo enlaza a guías publicadas el mismo día o antes (nunca a una que todavía no sale).
//     Los enlaces a otros sitios van solo en «fuentes» (la plantilla les pone rel="noopener noreferrer").
//  5. Genera worker/blog-indice.json (dirección, título, descripción y fechas).
import { readdir, readFile, writeFile } from 'node:fs/promises';

const DIR = new URL('../src/content/blog/', import.meta.url);
const SALIDA = new URL('../worker/blog-indice.json', import.meta.url);

// Normas verificadas en FUENTES.md. Para citar otra, primero verifíquela y regístrela allí y aquí.
const NORMAS_VERIFICADAS = [
  'Resolución 1552 de 2013',
  'Decreto-ley 019 de 2012',
  'Decreto Ley 019 de 2012',
  'Decreto 019 de 2012',
  'Resolución 1604 de 2013',
  'Ley 1751 de 2015',
  'Ley 1251 de 2008',
  'Ley 1276 de 2009',
  'Decreto 2591 de 1991',
  'Ley 1581 de 2012',
  'Ley 1712 de 2014',
  'Ley 1966 de 2019',
  'Ley 1755 de 2015',
  'Resolución 2335 de 2023',
  'Decreto 780 de 2016',
  'Decreto 2353 de 2015',
  'Decreto 1683 de 2013',
  'Ley 51 de 1983',
];
const CIRCULARES_VERIFICADAS = ['2023151000000010-5'];

const errores = [];
const escalar = (fm, campo) => {
  const m = new RegExp(`^${campo}:\\s*"?(.*?)"?\\s*$`, 'm').exec(fm);
  return m ? m[1] : undefined;
};
const lista = (fm, campo) => {
  const enLinea = new RegExp(`^${campo}:\\s*\\[(.*)\\]\\s*$`, 'm').exec(fm);
  if (enLinea) return enLinea[1].split(',').map((s) => s.trim().replace(/^"|"$/g, '')).filter(Boolean);
  const bloque = new RegExp(`^${campo}:\\s*\\n((?:\\s+-\\s+.*\\n?)*)`, 'm').exec(fm);
  return bloque ? [...bloque[1].matchAll(/-\s+"?([^"\n]+)"?/g)].map((m) => m[1].trim()) : [];
};

const guias = [];
for (const archivo of (await readdir(DIR)).filter((f) => f.endsWith('.md')).sort()) {
  const slug = archivo.replace(/\.md$/, '');
  const texto = await readFile(new URL(archivo, DIR), 'utf8');
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(texto);
  if (!m) { errores.push(`${archivo}: sin encabezado (frontmatter)`); continue; }
  const [, fm, cuerpo] = m;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errores.push(`${archivo}: el nombre solo puede tener minúsculas, números y guiones`);
  const publicado = escalar(fm, 'publicado');
  const actualizado = escalar(fm, 'actualizado');
  for (const [campo, valor] of [['publicado', publicado], ['actualizado', actualizado]]) {
    if (valor !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) errores.push(`${archivo}: ${campo} debe ser AAAA-MM-DD`);
  }
  // Normas citadas (en el encabezado y en el cuerpo)
  for (const n of texto.matchAll(/\b(Ley|Decreto(?:[- ][Ll]ey)?|Resolución)\s+(\d[\d.]*)\s+de\s+(\d{4})/g)) {
    const cita = `${n[1]} ${n[2]} de ${n[3]}`.replace('Decreto-Ley', 'Decreto-ley');
    if (!NORMAS_VERIFICADAS.includes(cita)) errores.push(`${archivo}: cita una norma que no está en FUENTES.md: «${cita}»`);
  }
  for (const c of texto.matchAll(/Circular(?: Externa)?\s+(?:n\.?°\s*)?([\d-]{6,})/g)) {
    if (!CIRCULARES_VERIFICADAS.includes(c[1])) errores.push(`${archivo}: cita una circular que no está en FUENTES.md: «${c[1]}»`);
  }
  if (/\]\(\s*(https?:)?\/\//.test(cuerpo)) errores.push(`${archivo}: los enlaces a otros sitios van en «fuentes», no en el texto`);
  const enlaces = [...cuerpo.matchAll(/\]\(\/blog\/([a-z0-9-]+)\/?\)/g)].map((e) => e[1]);
  guias.push({
    slug,
    titulo: escalar(fm, 'titulo') ?? slug,
    descripcion: escalar(fm, 'descripcion') ?? '',
    publicado,
    actualizado,
    relacionados: lista(fm, 'relacionados'),
    enlaces,
    archivo,
  });
}

const porSlug = new Map(guias.map((g) => [g.slug, g]));
for (const g of guias) {
  for (const otro of [...g.relacionados, ...g.enlaces]) {
    const destino = porSlug.get(otro);
    if (!destino) errores.push(`${g.archivo}: enlaza a una guía que no existe: ${otro}`);
    else if (destino.publicado > g.publicado) errores.push(`${g.archivo}: enlaza a «${otro}», que sale después (${destino.publicado})`);
  }
}

if (errores.length) {
  console.error('✗ Blog con errores:\n' + errores.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

const indice = guias
  .map(({ slug, titulo, descripcion, publicado, actualizado }) => ({ slug, titulo, descripcion, publicado, actualizado: actualizado ?? publicado }))
  .sort((a, b) => (a.publicado < b.publicado ? 1 : a.publicado > b.publicado ? -1 : a.slug.localeCompare(b.slug)));
await writeFile(SALIDA, JSON.stringify(indice, null, 2) + '\n');
const fechas = indice.map((g) => g.publicado).sort();
console.log(`✓ Blog: ${indice.length} guías revisadas (del ${fechas[0] ?? '—'} al ${fechas.at(-1) ?? '—'}), normas verificadas y enlaces en orden.`);
