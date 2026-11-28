// Utilidades del blog. Las guías futuras se construyen igual, pero el Worker las oculta hasta su fecha
// (atributo data-publica en listas y 404 en su página), así se publican solas sin volver a desplegar.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Guia = CollectionEntry<'blog'>;

export const CATEGORIAS_BLOG = {
  derechos: 'Sus derechos',
  tramites: 'Trámites con la EPS',
  tutela: 'Tutela',
  comparativas: 'Comparativas y datos',
  familia: 'Para familias',
} as const;

/** Todas las guías, de la más reciente a la más antigua (incluye las programadas). */
export async function guias(): Promise<Guia[]> {
  const todas = await getCollection('blog');
  return todas.sort((a, b) => (a.data.publicado < b.data.publicado ? 1 : a.data.publicado > b.data.publicado ? -1 : a.id.localeCompare(b.id)));
}

export const urlGuia = (g: Guia) => `/blog/${g.id}/`;

/** Minutos de lectura (200 palabras por minuto para lectura tranquila). */
export const minutosLectura = (texto = '') => Math.max(2, Math.round(texto.split(/\s+/).filter(Boolean).length / 200));

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fechaLegible = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
};
