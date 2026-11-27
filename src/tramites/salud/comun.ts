// Piezas compartidas por los trámites de salud: normas verificadas, canales oficiales y preguntas comunes.
// Cada norma citada aquí está en FUENTES.md con su fuente oficial y la fecha en que se verificó.

import type { Campo, Paso, Respuestas } from '../tipos.ts';
import { fechaLarga } from '../../lib/festivos.ts';

export const NORMA = {
  citaGeneral: 'Resolución 1552 de 2013, art. 1, parágrafo 3',
  agendas: 'Resolución 1552 de 2013, art. 1',
  autorizacionEspecialista: 'Resolución 1552 de 2013, art. 1, parágrafo 1',
  canalesNoPresenciales: 'Resolución 1552 de 2013, art. 2',
  medicamentos48: 'Decreto-ley 019 de 2012, art. 131, y Resolución 1604 de 2013, art. 1',
  registroFarmacia: 'Resolución 1604 de 2013, art. 8',
  autorizacionIps: 'Decreto-ley 019 de 2012, art. 120',
  derechoFundamental: 'Ley 1751 de 2015, art. 2',
  especialProteccion: 'Ley 1751 de 2015, art. 11',
  urgencias: 'Ley 1751 de 2015, art. 14',
  plazosReclamo: 'Superintendencia Nacional de Salud, Circular Externa 2023151000000010-5 de 2023',
  tutelaQuien: 'Decreto 2591 de 1991, art. 10',
  tutelaInformal: 'Decreto 2591 de 1991, art. 14',
  medidaProvisional: 'Decreto 2591 de 1991, art. 7',
  fallo: 'Decreto 2591 de 1991, art. 29',
  impugnar: 'Decreto 2591 de 1991, art. 31',
  juramento: 'Decreto 2591 de 1991, art. 37',
  particulares: 'Decreto 2591 de 1991, art. 42',
  desacato: 'Decreto 2591 de 1991, art. 52',
} as const;

export const CANAL = {
  supersaludFormulario: 'https://superargo.supersalud.gov.co/2/formularioWeb/pqrd.php',
  supersaludContacto: 'https://www.supersalud.gov.co/es-co/atencion-ciudadano/contactenos',
  supersaludLinea: '01 8000 513 700',
  supersaludBogota: '(601) 483 7000',
  supersaludPresencial: 'Carrera 13 n.° 28-08, locales 21 y 22, Bogotá. Lunes a viernes, de 8:00 a. m. a 4:00 p. m.',
  tutelaEnLinea: 'https://procesojudicial.ramajudicial.gov.co/TutelaEnLinea',
  defensoria: 'https://www.defensoria.gov.co/',
} as const;

export const esOtro = (r: Respuestas) => r.para === 'otro';

/** «usted» o «la persona que usted ayuda». */
export const quien = (r: Respuestas, mayuscula = false) => {
  const t = esOtro(r) ? 'la persona que usted ayuda' : 'usted';
  return mayuscula ? t[0].toUpperCase() + t.slice(1) : t;
};

/** Espacio en blanco para escribir a mano si la persona no quiso escribir el dato. */
export const blanco = (valor: string | undefined, largo = 28) => (valor && valor.trim() ? valor.trim() : '_'.repeat(largo));

export const fechaTexto = (iso?: string) => (iso ? fechaLarga(iso).replace(/^\S+ /, '') : '');

export const pasoPara: Paso = {
  id: 'para',
  tipo: 'opciones',
  pregunta: '¿Para quién es este trámite?',
  opciones: [
    { valor: 'yo', texto: 'Para mí' },
    { valor: 'otro', texto: 'Para otra persona', nota: 'Por ejemplo, su mamá, su papá u otro familiar' },
  ],
};

export const pasoEdad: Paso = {
  id: 'edad',
  tipo: 'opciones',
  pregunta: (r) => (esOtro(r) ? '¿La persona tiene 60 años o más?' : '¿Usted tiene 60 años o más?'),
  ayuda: 'Las personas adultas mayores tienen especial protección en salud. Lo incluiremos en el documento.',
  opciones: [
    { valor: 'si', texto: 'Sí' },
    { valor: 'no', texto: 'No' },
  ],
};

export const pasoParentesco: Paso = {
  id: 'parentesco',
  tipo: 'texto',
  corto: true,
  opcional: true,
  si: esOtro,
  pregunta: '¿Qué es usted de esa persona?',
  ejemplo: 'Por ejemplo: hija, hijo, esposa, hermano',
};

export const MOTIVOS = [
  { valor: 'cita', texto: 'Una cita médica' },
  { valor: 'medicamento', texto: 'Un medicamento' },
  { valor: 'autorizacion', texto: 'Una autorización, examen o procedimiento' },
  { valor: 'cirugia', texto: 'Una cirugía' },
  { valor: 'trato', texto: 'La atención o el trato que recibió' },
  { valor: 'otro', texto: 'Otro motivo' },
];

export const pasoMotivo: Paso = {
  id: 'motivo',
  tipo: 'opciones',
  pregunta: '¿Sobre qué es?',
  opciones: MOTIVOS,
};

export const MOTIVO_DOC: Record<string, string> = {
  cita: 'la falta de asignación de una cita médica',
  medicamento: 'la falta de entrega completa de un medicamento formulado',
  autorizacion: 'la falta de autorización de un servicio de salud ordenado por el médico tratante',
  cirugia: 'la falta de autorización o programación de una cirugía ordenada por el médico tratante',
  trato: 'la atención recibida',
  otro: 'la prestación de un servicio de salud',
};

export const PIDE_SUGERIDO: Record<string, string> = {
  cita: 'Que se asigne la cita de forma inmediata y se informe la fecha, la hora y el lugar.',
  medicamento: 'Que se entregue completo el medicamento formulado, en un plazo máximo de 48 horas, en el lugar de residencia o de trabajo.',
  autorizacion: 'Que se autorice el servicio ordenado por el médico tratante y se informe la fecha y el lugar donde se va a prestar.',
  cirugia: 'Que se autorice y se programe la cirugía ordenada por el médico tratante y se informe la fecha.',
  trato: 'Que se revise lo ocurrido, se dé una explicación por escrito y se tomen medidas para que no se repita.',
  otro: '',
};

export const pasoHechos: Paso = {
  id: 'hechos',
  tipo: 'texto',
  pregunta: 'Cuente qué pasó, en orden y con sus palabras',
  ayuda: 'Incluya fechas si las recuerda. No es obligatorio escribir el diagnóstico: basta con describir el servicio que se necesita.',
  ejemplo: 'Por ejemplo: El 3 de noviembre el médico ordenó una resonancia. La pedí en la EPS y todavía no me la autorizan.',
};

export const pasoPide: Paso = {
  id: 'pide',
  tipo: 'texto',
  pregunta: '¿Qué le pide a la EPS?',
  ayuda: 'Le dejamos un texto para empezar. Puede cambiarlo.',
  sugerencia: (r) => PIDE_SUGERIDO[r.motivo] ?? '',
};

/** Campos de datos personales. Todos son opcionales: se pueden dejar en blanco y escribir a mano después de imprimir. */
export const camposPersona = (titularEsQuienFirma: (r: Respuestas) => boolean): Campo[] => [
  { id: 'nombre', etiqueta: (r) => (titularEsQuienFirma(r) && esOtro(r) ? 'Nombre completo de la persona' : 'Su nombre completo') },
  { id: 'cedula', etiqueta: 'Número de cédula' },
  { id: 'ciudad', etiqueta: 'Ciudad o municipio' },
  { id: 'direccion', etiqueta: 'Dirección para recibir respuesta' },
  { id: 'celular', etiqueta: 'Celular', tipo: 'tel' },
  { id: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
  { id: 'eps', etiqueta: 'Nombre de la EPS' },
];

export const camposPaciente: Campo[] = [
  { id: 'paciente_nombre', etiqueta: 'Nombre completo de la persona que necesita el servicio' },
  { id: 'paciente_cedula', etiqueta: 'Cédula de esa persona' },
];

export const AYUDA_DATOS =
  'Todo es opcional. Si prefiere, deje los espacios en blanco y escríbalos a mano después de imprimir. Estos datos solo se usan para armar el documento en su celular o computador: Tramitia no los recibe.';

/** Encabezado «Ciudad, fecha» del documento. */
export const lugarYFecha = (r: Respuestas, hoyIso: string) => `${blanco(r.ciudad, 20)}, ${fechaTexto(hoyIso)}`;
