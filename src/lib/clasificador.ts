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

export type CategoriaProxima = 'pension' | 'subsidios' | 'documentos' | 'servicios-publicos' | 'bancos' | 'impuestos' | 'transito';

export interface Clasificacion {
  flujo: FlujoSalud | null;
  /** Categoría que no es de salud (se lleva a su landing «Próximamente»). */
  categoria: CategoriaProxima | null;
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

const OTRAS_CATEGORIAS: { categoria: CategoriaProxima; frases: string[] }[] = [
  { categoria: 'pension', frases: ['pension*', 'pensionado*', 'colpensiones', 'jubila*', 'historia laboral', 'semanas cotizadas', 'fondo de pensiones', 'porvenir', 'proteccion', 'colfondos'] },
  { categoria: 'subsidios', frases: ['colombia mayor', 'subsidio*', 'renta ciudadana', 'sisben', 'adulto mayor bono', 'ayuda del gobierno'] },
  { categoria: 'documentos', frases: ['cedula*', 'pasaporte*', 'registraduria', 'registro civil', 'partida de nacimiento', 'antecedentes'] },
  { categoria: 'impuestos', frases: ['rut', 'dian', 'impuesto*', 'declaracion de renta', 'declarar renta', 'renta', 'predial'] },
  { categoria: 'transito', frases: ['licencia de conduccion', 'licencia de conducir', 'pase de conduccion', 'pase', 'runt', 'comparendo*', 'simit', 'multa de transito', 'fotomulta*'] },
  { categoria: 'servicios-publicos', frases: ['factura*', 'servicios publicos', 'agua', 'acueducto', 'energia', 'luz', 'gas', 'estrato', 'superservicios'] },
  { categoria: 'bancos', frases: ['banco*', 'tarjeta de credito', 'tarjeta debito', 'credito', 'prestamo', 'cuenta de ahorros', 'datacredito', 'centrales de riesgo', 'superfinanciera'] },
];

export function clasificar(texto: string): Clasificacion {
  const t = normalizar(texto.slice(0, 500));
  if (t.trim().length < 2) return { flujo: null, categoria: null };
  for (const regla of REGLAS) if (contiene(t, regla.frases)) return { flujo: regla.flujo, categoria: null };
  for (const otra of OTRAS_CATEGORIAS) if (contiene(t, otra.frases)) return { flujo: null, categoria: otra.categoria };
  for (const regla of AMBIGUAS) if (contiene(t, regla.frases)) return { flujo: regla.flujo, categoria: null };
  for (const regla of SEÑALES_DEBILES) if (contiene(t, regla.frases)) return { flujo: regla.flujo, categoria: null };
  return { flujo: null, categoria: null };
}
