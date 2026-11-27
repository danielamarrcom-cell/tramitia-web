// Dónde vive el caso de la persona: SOLO en su navegador.
// - Por defecto en sessionStorage: sobrevive a una recarga, pero se borra al cerrar la pestaña.
// - Solo si la persona marca «Guardar en este dispositivo», también en localStorage, y se borra solo a los 30 días.
// Nada de esto se envía a ningún servidor.

import type { Respuestas } from '../tramites/tipos.ts';

const PREF_GUARDAR = 'tramitia:guardar';
const PREFIJO = 'tramitia:caso:';
const TRASPASO = 'tramitia:traspaso';
const TREINTA_DIAS = 30 * 86_400_000;

export interface Caso {
  r: Respuestas;
  paso: string | null;
}

const seguro = <T>(fn: () => T, porDefecto: T): T => {
  try {
    return fn();
  } catch {
    return porDefecto;
  }
};

const clavesDeCaso = (s: Storage) => seguro(() => Object.keys(s).filter((k) => k.startsWith(PREFIJO) || k === TRASPASO), [] as string[]);

export const guardarActivo = (): boolean => seguro(() => localStorage.getItem(PREF_GUARDAR) === '1', false);

export function activarGuardar(activo: boolean): void {
  seguro(() => {
    if (activo) {
      localStorage.setItem(PREF_GUARDAR, '1');
      for (const k of clavesDeCaso(sessionStorage)) localStorage.setItem(k, sessionStorage.getItem(k) ?? '');
    } else {
      localStorage.removeItem(PREF_GUARDAR);
      for (const k of clavesDeCaso(localStorage)) localStorage.removeItem(k);
    }
  }, undefined);
}

function leer<T>(clave: string): T | null {
  const crudo = seguro(() => (guardarActivo() ? localStorage.getItem(clave) : null) ?? sessionStorage.getItem(clave), null);
  if (!crudo) return null;
  const dato = seguro(() => JSON.parse(crudo) as { v: T; t: number }, null);
  if (!dato || typeof dato.t !== 'number' || Date.now() - dato.t > TREINTA_DIAS) {
    borrar(clave);
    return null;
  }
  return dato.v;
}

function escribir(clave: string, valor: unknown): void {
  const crudo = JSON.stringify({ v: valor, t: Date.now() });
  seguro(() => sessionStorage.setItem(clave, crudo), undefined);
  if (guardarActivo()) seguro(() => localStorage.setItem(clave, crudo), undefined);
}

function borrar(clave: string): void {
  seguro(() => sessionStorage.removeItem(clave), undefined);
  seguro(() => localStorage.removeItem(clave), undefined);
}

export const leerCaso = (flujo: string) => leer<Caso>(PREFIJO + flujo);
export const guardarCaso = (flujo: string, caso: Caso) => escribir(PREFIJO + flujo, caso);
export const borrarCaso = (flujo: string) => borrar(PREFIJO + flujo);

/** Deja respuestas para el siguiente trámite (por ejemplo, del de medicamentos al reclamo). Nunca van en la dirección. */
export const dejarTraspaso = (destino: string, r: Respuestas) => escribir(TRASPASO, { destino, r });

export function tomarTraspaso(flujo: string): Respuestas | null {
  const dato = leer<{ destino: string; r: Respuestas }>(TRASPASO);
  if (!dato || dato.destino !== flujo) return null;
  borrar(TRASPASO);
  return dato.r;
}

/** Borra todo lo que Tramitia haya guardado en este dispositivo sobre casos. */
export function borrarTodo(): void {
  for (const s of [seguro(() => sessionStorage, null), seguro(() => localStorage, null)]) {
    if (!s) continue;
    for (const k of clavesDeCaso(s)) seguro(() => s.removeItem(k), undefined);
  }
  seguro(() => localStorage.removeItem(PREF_GUARDAR), undefined);
}

/** Quita los casos guardados hace más de 30 días. */
export function limpiarVencidos(): void {
  const s = seguro(() => localStorage, null);
  if (!s) return;
  for (const k of clavesDeCaso(s)) {
    const dato = seguro(() => JSON.parse(s.getItem(k) ?? '') as { t: number }, null);
    if (!dato || Date.now() - dato.t > TREINTA_DIAS) seguro(() => s.removeItem(k), undefined);
  }
}

export const hayDatosGuardados = (): boolean =>
  clavesDeCaso(seguro(() => sessionStorage, {} as Storage)).length + clavesDeCaso(seguro(() => localStorage, {} as Storage)).length > 0;
