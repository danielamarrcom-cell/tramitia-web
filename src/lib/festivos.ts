// Días hábiles en Colombia: lunes a viernes, sin festivos.
// Festivos: fechas fijas, festivos que se trasladan al lunes siguiente (Ley 51 de 1983) y festivos que dependen
// de la Pascua. Todo se calcula en UTC con fechas 'AAAA-MM-DD' para que la zona horaria no cambie el día.
// Sin dependencias: este archivo lo usan la web (en el navegador) y las pruebas (node --test).

const DIA_MS = 86_400_000;

export const aFecha = (iso: string): Date => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};

export const aIso = (fecha: Date): string => fecha.toISOString().slice(0, 10);

const sumarDias = (fecha: Date, dias: number): Date => new Date(fecha.getTime() + dias * DIA_MS);

/** Domingo de Pascua (algoritmo gregoriano anónimo). */
export function pascua(anio: number): Date {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(anio, mes - 1, dia));
}

/** Si la fecha no cae en lunes, la pasa al lunes siguiente. */
const alLunes = (fecha: Date): Date => {
  const dia = fecha.getUTCDay();
  return dia === 1 ? fecha : sumarDias(fecha, (8 - dia) % 7);
};

const cache = new Map<number, Set<string>>();

export function festivos(anio: number): Set<string> {
  const guardado = cache.get(anio);
  if (guardado) return guardado;
  const f = (mes: number, dia: number) => new Date(Date.UTC(anio, mes - 1, dia));
  const p = pascua(anio);
  const lista: Date[] = [
    // Fijos
    f(1, 1), f(5, 1), f(7, 20), f(8, 7), f(12, 8), f(12, 25),
    // Se trasladan al lunes
    alLunes(f(1, 6)), alLunes(f(3, 19)), alLunes(f(6, 29)), alLunes(f(8, 15)),
    alLunes(f(10, 12)), alLunes(f(11, 1)), alLunes(f(11, 11)),
    // Según la Pascua
    sumarDias(p, -3), // Jueves Santo
    sumarDias(p, -2), // Viernes Santo
    alLunes(sumarDias(p, 39)), // Ascensión del Señor
    alLunes(sumarDias(p, 60)), // Corpus Christi
    alLunes(sumarDias(p, 68)), // Sagrado Corazón
  ];
  const conjunto = new Set(lista.map(aIso));
  cache.set(anio, conjunto);
  return conjunto;
}

export function esDiaHabil(fecha: Date): boolean {
  const dia = fecha.getUTCDay();
  if (dia === 0 || dia === 6) return false;
  return !festivos(fecha.getUTCFullYear()).has(aIso(fecha));
}

/** Suma días hábiles: el conteo empieza el día hábil siguiente a la fecha dada. */
export function sumarDiasHabiles(iso: string, dias: number): string {
  let fecha = aFecha(iso);
  let restantes = dias;
  while (restantes > 0) {
    fecha = sumarDias(fecha, 1);
    if (esDiaHabil(fecha)) restantes--;
  }
  return aIso(fecha);
}

/** Suma días calendario (por ejemplo, para plazos en horas corridas: 48 horas = 2 días). */
export function sumarDiasCalendario(iso: string, dias: number): string {
  return aIso(sumarDias(aFecha(iso), dias));
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** «martes 1 de diciembre de 2026» */
export function fechaLarga(iso: string): string {
  const f = aFecha(iso);
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]} de ${f.getUTCFullYear()}`;
}

/** Fecha de hoy en Colombia (UTC−5), en formato 'AAAA-MM-DD'. */
export function hoyColombia(ahora: Date = new Date()): string {
  return aIso(new Date(ahora.getTime() - 5 * 3_600_000));
}
