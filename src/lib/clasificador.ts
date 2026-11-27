// Clasificador de lo que escribe la persona en el inicio. Sin IA: reglas con palabras completas.
// Se ejecuta SOLO en el navegador. El texto nunca se envía a ningún servidor ni se pone en la dirección de la página.
//
// Orden de prioridad: primero lo que la persona pide expresamente (tutela, Supersalud, reclamo) y luego el tema
// (medicamentos, autorizaciones y cirugías, citas). Las señales débiles («no me responden») solo cuentan si no hubo
// ninguna otra coincidencia.

export type FlujoSalud =
  | 'cita-medica'
  | 'medicamentos'
  | 'autorizaciones-y-cirugias'
  | 'reclamo-eps'
  | 'queja-supersalud'
  | 'tutela';

export interface Clasificacion {
  flujo: FlujoSalud | null;
  /** Tema que no es de salud (por ahora Tramitia solo ayuda con salud). */
  otroTema: string | null;
}

export const normalizar = (texto: string): string =>
  ` ${texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim()} `;

/** true si alguna de las frases aparece como palabras completas. Un «*» final permite cualquier terminación. */
const contiene = (t: string, frases: string[]): boolean =>
  frases.some((frase) => {
    if (frase.endsWith('*')) {
      const base = frase.slice(0, -1);
      return new RegExp(` ${base.replace(/ /g, ' ')}[a-zñ]* `).test(t);
    }
    return t.includes(` ${frase} `);
  });

const REGLAS: { flujo: FlujoSalud; frases: string[] }[] = [
  { flujo: 'tutela', frases: ['tutela*', 'entutelar', 'accion de tutela', 'desacato', 'juez'] },
  { flujo: 'queja-supersalud', frases: ['supersalud', 'super salud', 'superintendencia*'] },
  {
    flujo: 'reclamo-eps',
    // «reclamar» no está aquí: en Colombia se dice «reclamar los medicamentos» (recogerlos en la farmacia).
    frases: ['reclamo', 'reclamos', 'queja*', 'quejarme', 'pqr', 'pqrs', 'pqrd', 'pqrsd', 'pqrsf', 'derecho de peticion', 'peticion'],
  },
  {
    flujo: 'medicamentos',
    frases: [
      'medicamento*', 'droga', 'drogas', 'pastilla*', 'farmacia*', 'drogueria*', 'dispensario*',
      'insulina', 'remedio*', 'inhalador*', 'panal*',
    ],
  },
  {
    flujo: 'autorizaciones-y-cirugias',
    frases: [
      'autoriz*', 'cirugia*', 'operacion*', 'operar*', 'opere*', 'terapia*',
      'resonancia*', 'tac', 'tomografia*', 'ecografia*', 'biopsia*', 'quimio*', 'radioterapia*', 'hospitalizacion*',
      'endoscopia*', 'colonoscopia*', 'mamografia*', 'cateterismo*',
    ],
  },
  {
    flujo: 'cita-medica',
    frases: ['cita*', 'especialista*', 'medico general', 'medicina general', 'odontolog*'],
  },
];

/** Palabras de salud que también se usan en otros trámites («el procedimiento para sacar el RUT»).
 *  Solo cuentan si el texto no habla de otro trámite. */
const AMBIGUAS: { flujo: FlujoSalud; frases: string[] }[] = [
  { flujo: 'medicamentos', frases: ['formula*'] },
  { flujo: 'autorizaciones-y-cirugias', frases: ['examen*', 'procedimiento*', 'laboratorio*'] },
  { flujo: 'cita-medica', frases: ['agenda*', 'consulta*', 'control*', 'turno*'] },
];

const SEÑALES_DEBILES: { flujo: FlujoSalud; frases: string[] }[] = [
  { flujo: 'reclamo-eps', frases: ['no me responde*', 'no responde*', 'no contesta*', 'no me contesta*', 'me nego', 'me negaron', 'negaron', 'eps'] },
];

const OTROS_TEMAS: { tema: string; frases: string[] }[] = [
  { tema: 'pensión', frases: ['pension*', 'colpensiones', 'jubila*'] },
  { tema: 'subsidios', frases: ['colombia mayor', 'subsidio*', 'renta ciudadana'] },
  { tema: 'documentos de identidad', frases: ['cedula*', 'pasaporte*', 'registraduria'] },
  { tema: 'RUT e impuestos', frases: ['rut', 'dian', 'impuesto*', 'renta'] },
  { tema: 'licencia de conducción', frases: ['licencia de conduccion', 'pase de conduccion', 'runt'] },
  { tema: 'antecedentes', frases: ['antecedentes'] },
  { tema: 'servicios públicos', frases: ['factura*', 'servicios publicos', 'agua', 'energia', 'luz', 'gas'] },
];

export function clasificar(texto: string): Clasificacion {
  const t = normalizar(texto.slice(0, 500));
  if (t.trim().length < 2) return { flujo: null, otroTema: null };
  for (const regla of REGLAS) if (contiene(t, regla.frases)) return { flujo: regla.flujo, otroTema: null };
  for (const otro of OTROS_TEMAS) if (contiene(t, otro.frases)) return { flujo: null, otroTema: otro.tema };
  for (const regla of AMBIGUAS) if (contiene(t, regla.frases)) return { flujo: regla.flujo, otroTema: null };
  for (const regla of SEÑALES_DEBILES) if (contiene(t, regla.frases)) return { flujo: regla.flujo, otroTema: null };
  return { flujo: null, otroTema: null };
}
