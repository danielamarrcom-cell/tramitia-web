// Colección del blog: una guía por archivo en src/content/blog/<slug>.md
// Cada guía se publica sola el día de su fecha `publicado` (hora de Colombia): el Worker oculta las futuras.
// Reglas de contenido (ver ESTRATEGIA-BLOG.md y FUENTES.md): solo datos registrados en FUENTES.md, con su fuente enlazada.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha AAAA-MM-DD');

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    /** H1 de la guía. */
    titulo: z.string().min(10),
    /** Título para Google (<title>), máximo 50 caracteres antes de « | Tramitia». */
    tituloSeo: z.string().min(10).max(50),
    /** Descripción para Google: máximo 160 caracteres. */
    descripcion: z.string().min(50).max(160),
    palabraClave: z.string(),
    publicado: fecha,
    actualizado: fecha.optional(),
    categoria: z.enum(['derechos', 'tramites', 'tutela', 'comparativas', 'familia']),
    /** Respuesta corta al inicio (la que Google puede mostrar como fragmento destacado). */
    respuesta: z.string().min(40).max(400),
    /** Trámite de Tramitia al que lleva la guía (id del flujo de salud). */
    tramite: z.enum(['cita-medica', 'medicamentos', 'autorizaciones-y-cirugias', 'reclamo-eps', 'queja-supersalud', 'tutela']).optional(),
    faqs: z.array(z.object({ p: z.string(), r: z.string() })).min(3),
    fuentes: z.array(z.object({ texto: z.string(), url: z.url() })).min(1),
    /** 3 a 5 puntos clave que se ven en una caja al inicio de la guía. */
    claves: z.array(z.string()).max(5).default([]),
    /** Calculadora de plazo dentro de la guía (se calcula en el navegador, no se envía nada). */
    calculadora: z.enum(['cita', 'autorizacion', 'medicamento', 'reclamo']).optional(),
    /** Otras guías (slugs) con fecha igual o anterior. */
    relacionados: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
