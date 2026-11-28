import type { Bloque, Flujo, Respuestas } from '../tipos.ts';
import {
  AYUDA_DATOS, CANAL, NORMA, blanco, camposPaciente, camposPersona, esOtro, lugarYFecha,
  pasoEdad, pasoHechos, pasoMotivo, pasoParentesco, pasoPara, pasoPide,
} from './comun.ts';

/** Agente oficioso: un familiar presenta la tutela porque la persona no puede hacerlo (Decreto 2591 de 1991, art. 10). */
const esAgente = (r: Respuestas) => esOtro(r) && r.firma === 'no_puede';

const RAZON: Record<string, string> = {
  enferma: 'se encuentra muy enferma, hospitalizada o no puede desplazarse',
  memoria: 'tiene problemas de memoria o una discapacidad que no le permiten hacerlo',
  leer: 'no sabe leer ni escribir',
};

const ANTES: Record<string, string> = {
  reclamo: 'Se presentó un reclamo ante la EPS sin obtener solución.',
  supersalud: 'Se presentó una queja ante la Superintendencia Nacional de Salud sin obtener solución.',
  ambos: 'Se presentó un reclamo ante la EPS y una queja ante la Superintendencia Nacional de Salud sin obtener solución.',
};

/** Quita el punto final para poder seguir la frase. */
const sinPunto = (t: string) => t.trim().replace(/[.\s]+$/, '');
/** «Que se autorice…» → «que se autorice…» para usarlo dentro de una frase. */
const enFrase = (t: string) => {
  const x = sinPunto(t);
  return x.charAt(0).toLowerCase() + x.slice(1);
};

const documento = (r: Respuestas): Bloque[] => {
  const agente = esAgente(r);
  const titular = agente ? blanco(r.paciente_nombre) : blanco(r.nombre);
  const eps = blanco(r.eps);
  const razon = r.razon === 'otra' ? (r.razon_otra?.trim() || '_'.repeat(40)) : (RAZON[r.razon] ?? '_'.repeat(40));
  const bloques: Bloque[] = [
    { t: 'linea', texto: lugarYFecha(r, r._hoy) },
    { t: 'espacio' },
    { t: 'linea', texto: 'Señor(a)' },
    { t: 'linea', texto: 'Juez de la República (reparto)' },
    { t: 'linea', texto: blanco(r.ciudad, 20) },
    { t: 'espacio' },
    { t: 'linea', texto: 'Referencia: Acción de tutela' },
    { t: 'linea', texto: `Accionante: ${blanco(r.nombre)}, C.C. ${blanco(r.cedula, 16)}${agente ? `, como agente oficioso de ${titular}, C.C. ${blanco(r.paciente_cedula, 16)}` : ''}` },
    { t: 'linea', texto: `Accionada: ${eps} (EPS)` },
    { t: 'linea', texto: 'Derechos vulnerados: salud y vida en condiciones dignas' },
    { t: 'espacio' },
    {
      t: 'p',
      texto: agente
        ? `Yo, ${blanco(r.nombre)}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.cedula, 16)}${r.parentesco ? `, ${r.parentesco.trim()} de ${titular},` : ''} actúo como agente oficioso de ${titular}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.paciente_cedula, 16)}, quien no está en condiciones de promover su propia defensa porque ${razon} (artículo 10 del Decreto 2591 de 1991). Presento acción de tutela contra ${eps} por los siguientes hechos:`
        : `Yo, ${blanco(r.nombre)}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.cedula, 16)}, presento acción de tutela contra ${eps} por los siguientes hechos:`,
    },
    { t: 'titulo', texto: 'Hechos' },
    {
      t: 'lista',
      items: [
        `${titular} está afiliado(a) a ${eps}.`,
        r.hechos?.trim() || '_'.repeat(60),
        ...(ANTES[r.antes] ? [ANTES[r.antes]] : []),
        ...(r.antes_detalle?.trim() ? [r.antes_detalle.trim()] : []),
        ...(r.edad === 'si' ? [`${titular} es una persona adulta mayor (60 años o más).`] : []),
      ],
    },
    { t: 'titulo', texto: 'Pretensiones' },
    {
      t: 'lista',
      items: [
        `Que se tutele el derecho fundamental a la salud de ${titular}.`,
        r.pide?.trim() ? `Que se ordene a ${eps} lo siguiente: ${enFrase(r.pide)}.` : `Que se ordene a ${eps}: ${'_'.repeat(50)}`,
        'Que la orden se cumpla en un plazo máximo de 48 horas a partir de la notificación del fallo.',
      ],
    },
  ];
  if (r.urgente === 'si') {
    bloques.push({ t: 'titulo', texto: 'Medida provisional' });
    bloques.push({
      t: 'p',
      texto: `Solicito que, como medida provisional, se ordene a ${eps} ${r.pide?.trim() ? `lo siguiente: ${enFrase(r.pide)}` : 'prestar el servicio requerido'}, mientras se decide esta tutela, porque esperar pone en riesgo la salud y la vida de ${titular} (artículo 7 del Decreto 2591 de 1991).`,
    });
  }
  const fundamentos = [
    'La salud es un derecho fundamental, autónomo e irrenunciable, que comprende el acceso oportuno a los servicios (Ley 1751 de 2015, artículo 2).',
    'La acción de tutela procede contra particulares encargados de la prestación del servicio público de salud (Decreto 2591 de 1991, artículo 42).',
  ];
  if (r.edad === 'si') fundamentos.push('La población adulta mayor es sujeto de especial protección; su atención en salud no puede limitarse por restricciones administrativas o económicas (Ley 1751 de 2015, artículo 11).');
  if (r.motivo === 'medicamento') fundamentos.push('Cuando la entrega de un medicamento no es completa, la EPS debe entregar lo pendiente en un plazo máximo de 48 horas (Decreto-ley 019 de 2012, artículo 131, y Resolución 1604 de 2013).');
  if (r.motivo === 'autorizacion' || r.motivo === 'cirugia') fundamentos.push('El trámite de autorización lo debe hacer la institución prestadora ante la EPS; ningún trámite puede trasladarse al usuario (Decreto-ley 019 de 2012, artículo 120).');
  if (r.motivo === 'cita') fundamentos.push('Las EPS deben mantener agendas abiertas y no pueden negarse a recibir la solicitud ni a fijar la fecha de la cita (Resolución 1552 de 2013, artículo 1).');
  bloques.push({ t: 'titulo', texto: 'Fundamentos' }, { t: 'lista', items: fundamentos });
  bloques.push({ t: 'titulo', texto: 'Pruebas' });
  bloques.push({
    t: 'lista',
    items: [
      `Copia de la cédula de ${titular}.`,
      'Copia de la orden o fórmula médica.',
      'Historia clínica o concepto del médico tratante, si se tiene.',
      'Respuestas de la EPS y números de radicado de los reclamos, si los hay.',
    ],
  });
  bloques.push({ t: 'titulo', texto: 'Juramento' });
  bloques.push({ t: 'p', texto: 'Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos (artículo 37 del Decreto 2591 de 1991).' });
  bloques.push({ t: 'titulo', texto: 'Notificaciones' });
  bloques.push({ t: 'linea', texto: `Accionante: ${blanco(r.direccion)}. Celular: ${blanco(r.celular, 16)}. Correo: ${blanco(r.correo)}.` });
  bloques.push({ t: 'linea', texto: `Accionada: ${eps}, en su dirección o correo de notificaciones judiciales (aparece en su página web).` });
  bloques.push({ t: 'espacio' });
  bloques.push({ t: 'firma', lineas: ['Atentamente,', '', '', '______________________________', blanco(r.nombre), `C.C. ${blanco(r.cedula, 16)}`] });
  return bloques;
};

export const tutela: Flujo = {
  id: 'tutela',
  titulo: 'Hacer una tutela de salud',
  tituloCorto: 'Tutela de salud',
  palabraClave: 'tutela de salud',
  h1: 'Cómo hacer una tutela de salud contra la EPS',
  tituloSeo: 'Tutela de salud contra la EPS: modelo en PDF',
  // Preguntas frecuentes: solo datos registrados en FUENTES.md
  preguntas: [
    { p: '¿Necesito abogado para poner una tutela de salud?', r: 'No. La tutela no necesita abogado ni formalidades especiales. Se presenta por escrito y, en caso de urgencia o si la persona no sabe escribir, también de forma verbal (Decreto 2591 de 1991, artículo 14).' },
    { p: '¿Puedo poner una tutela por mi mamá o mi papá?', r: 'Sí, cuando la persona no puede defenderse por sí misma. Usted actúa como agente oficioso y debe decirlo en la tutela (Decreto 2591 de 1991, artículo 10).' },
    { p: '¿Cuánto se demora el juez en resolver una tutela?', r: 'El juez debe fallar dentro de los 10 días siguientes a la presentación, y el plazo para cumplir el fallo no puede pasar de 48 horas (Decreto 2591 de 1991, artículo 29).' },
    { p: '¿Se puede poner una tutela contra la EPS?', r: 'Sí. La tutela procede contra particulares encargados del servicio público de salud, como las EPS (Decreto 2591 de 1991, artículo 42).' },
    { p: '¿Qué pasa si la EPS no cumple el fallo de tutela?', r: 'Incumplir el fallo es desacato y puede castigarse con arresto hasta de 6 meses y multa hasta de 20 salarios mínimos mensuales (Decreto 2591 de 1991, artículo 52).' },
    { p: '¿Dónde presento la tutela?', r: 'Puede presentarla en línea en el portal Tutela en Línea de la Rama Judicial. La oficina de reparto le asigna el juez.' },
  ],
  descripcion:
    'Cómo hacer una tutela de salud contra la EPS paso a paso, sin abogado, y descargarla en PDF. Incluye la versión para un familiar (agente oficioso).',
  resumen: 'Cuando la EPS no responde o es urgente. No necesita abogado.',
  escalon: 4,
  intro: 'Le hacemos unas preguntas y armamos la tutela en PDF. No necesita abogado y presentarla es gratis.',
  guia: [
    {
      titulo: 'Lo que dice la norma',
      items: [
        { texto: 'Cualquier persona puede presentar una tutela, sin abogado y sin formalidades. Si es urgente o la persona no sabe escribir, se puede presentar de forma verbal.', fuente: NORMA.tutelaInformal },
        { texto: 'Un familiar puede presentarla en nombre de quien no está en condiciones de hacerlo (agente oficioso), y debe decirlo en la tutela. La Defensoría del Pueblo y las personerías municipales también pueden presentarla.', fuente: NORMA.tutelaQuien },
        { texto: 'Si es urgente, se le puede pedir al juez una medida provisional desde que se presenta la tutela.', fuente: NORMA.medidaProvisional },
        { texto: 'El juez debe decidir dentro de los 10 días siguientes a la presentación. El plazo que da para cumplir no puede pasar de 48 horas.', fuente: NORMA.fallo },
        { texto: 'Procede contra las EPS porque prestan el servicio público de salud.', fuente: NORMA.particulares },
      ],
    },
  ],
  pasos: [
    pasoPara,
    pasoEdad,
    {
      id: 'firma',
      tipo: 'opciones',
      si: esOtro,
      pregunta: '¿La persona puede firmar la tutela?',
      ayuda: 'Si puede firmarla, es mejor que la presente ella misma y usted le ayude. Si no puede, usted la presenta como agente oficioso.',
      opciones: [
        { valor: 'puede', texto: 'Sí, puede firmarla (yo le ayudo)' },
        { valor: 'no_puede', texto: 'No, no puede hacerlo ella misma' },
      ],
    },
    {
      id: 'razon',
      tipo: 'opciones',
      si: esAgente,
      pregunta: '¿Por qué la persona no puede presentarla?',
      ayuda: 'La ley pide decirlo en la tutela.',
      opciones: [
        { valor: 'enferma', texto: 'Está muy enferma, hospitalizada o no puede salir' },
        { valor: 'memoria', texto: 'Tiene problemas de memoria o una discapacidad' },
        { valor: 'leer', texto: 'No sabe leer ni escribir' },
        { valor: 'otra', texto: 'Otra razón' },
      ],
    },
    {
      id: 'razon_otra',
      tipo: 'texto',
      corto: true,
      si: (r) => esAgente(r) && r.razon === 'otra',
      pregunta: 'Escriba la razón',
    },
    { ...pasoParentesco, si: esAgente } as typeof pasoParentesco,
    pasoMotivo,
    pasoHechos,
    {
      id: 'antes',
      tipo: 'opciones',
      pregunta: '¿Qué se ha hecho antes?',
      opciones: [
        { valor: 'reclamo', texto: 'Un reclamo a la EPS' },
        { valor: 'supersalud', texto: 'Una queja ante la Supersalud' },
        { valor: 'ambos', texto: 'Las dos cosas' },
        { valor: 'nada', texto: 'Nada todavía' },
      ],
    },
    {
      id: 'antes_detalle',
      tipo: 'texto',
      opcional: true,
      si: (r) => r.antes !== 'nada',
      pregunta: 'Fechas y números de radicado (opcional)',
      ejemplo: 'Por ejemplo: Reclamo a la EPS del 10 de noviembre, radicado 123456. Sin respuesta.',
    },
    pasoPide,
    {
      id: 'urgente',
      tipo: 'opciones',
      pregunta: '¿Necesita que el juez ordene algo de inmediato, antes de decidir?',
      ayuda: 'Es la medida provisional. Úsela si esperar 10 días pone en peligro la salud o la vida.',
      opciones: [
        { valor: 'si', texto: 'Sí, es urgente' },
        { valor: 'no', texto: 'No' },
      ],
    },
    {
      id: 'datos',
      tipo: 'datos',
      pregunta: (r) => (esOtro(r) && !esAgente(r) ? 'Datos de la persona que va a firmar la tutela' : 'Datos para la tutela'),
      ayuda: AYUDA_DATOS,
      campos: [...camposPersona((r) => esOtro(r) && !esAgente(r)), ...camposPaciente.map((c) => ({ ...c, si: esAgente }))],
    },
  ],
  resultado: (r) => ({
    titulo: 'Su tutela está lista',
    intro: 'Revísela, descárguela o imprímala y fírmela antes de presentarla.',
    documento: { titulo: 'Acción de tutela', archivo: 'tutela-salud-tramitia.pdf', bloques: documento(r) },
    secciones: [
      {
        titulo: 'Cómo presentarla (es gratis)',
        numerada: true,
        items: [
          'Imprima la tutela y fírmela. Si la va a presentar por internet, tómele fotos claras o escanéela.',
          { texto: 'Por internet: en el portal Tutela en Línea de la Rama Judicial. Suba la tutela y las pruebas (orden médica, respuestas de la EPS, cédula).', enlace: { texto: 'Abrir Tutela en Línea', href: CANAL.tutelaEnLinea } },
          'En persona: en un juzgado del municipio donde ocurre el problema. Lleve la tutela firmada, las pruebas y una copia para usted.',
          { texto: 'Si es urgente o la persona no sabe escribir, la tutela se puede presentar de forma verbal en el juzgado.', fuente: NORMA.tutelaInformal },
          'Guarde el número o la constancia de radicación.',
        ],
      },
      {
        titulo: 'Ayuda gratuita',
        items: [
          { texto: 'La Defensoría del Pueblo y la personería de su municipio pueden ayudarle y también pueden presentar la tutela.', fuente: NORMA.tutelaQuien, enlace: { texto: 'Página de la Defensoría del Pueblo', href: CANAL.defensoria } },
          'Nadie le debe cobrar por presentar una tutela. Desconfíe de quien le pida dinero por radicarla.',
        ],
      },
      {
        titulo: 'Qué pasa después',
        items: [
          { texto: 'El juez debe decidir dentro de los 10 días siguientes a la presentación. Si le da la razón, la EPS tiene máximo 48 horas para cumplir.', fuente: NORMA.fallo },
          { texto: 'Si no está de acuerdo con la decisión, puede impugnarla dentro de los 3 días siguientes a la notificación.', fuente: NORMA.impugnar },
          { texto: 'Si la EPS no cumple el fallo, puede pedirle al juez un incidente de desacato.', fuente: NORMA.desacato },
        ],
      },
    ],
  }),
};

export { esAgente };
