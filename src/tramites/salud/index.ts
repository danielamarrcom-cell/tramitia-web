// Registro de los trámites de salud, en el orden en que aparecen en la web.
import type { Flujo } from '../tipos.ts';
import { citaMedica } from './cita-medica.ts';
import { medicamentos } from './medicamentos.ts';
import { autorizaciones } from './autorizaciones-y-cirugias.ts';
import { reclamoEps } from './reclamo-eps.ts';
import { quejaSupersalud } from './queja-supersalud.ts';
import { tutela } from './tutela.ts';

export const FLUJOS_SALUD: Flujo[] = [citaMedica, medicamentos, autorizaciones, reclamoEps, quejaSupersalud, tutela];

/** Ícono de cada trámite (ver src/components/Icono.astro). */
export const ICONO_FLUJO = {
  'cita-medica': 'calendario',
  medicamentos: 'pastilla',
  'autorizaciones-y-cirugias': 'autorizacion',
  'reclamo-eps': 'reclamo',
  'queja-supersalud': 'escudo',
  tutela: 'balanza',
} as const;

export const flujoPorId = (id: string): Flujo | undefined => FLUJOS_SALUD.find((f) => f.id === id);

/** La ruta de la salud: de pedir a la EPS hasta la tutela. */
export const ESCALERA = [
  { n: 1, titulo: 'Pedirlo a la EPS', texto: 'Cita, medicamento o autorización.', flujo: 'cita-medica' },
  { n: 2, titulo: 'Reclamo a la EPS', texto: 'Si no le cumplen.', flujo: 'reclamo-eps' },
  { n: 3, titulo: 'Queja ante la Supersalud', texto: 'Si la EPS no responde o no resuelve.', flujo: 'queja-supersalud' },
  { n: 4, titulo: 'Tutela', texto: 'Si es urgente o nada funcionó.', flujo: 'tutela' },
] as const;
