import type { Flujo, Item, Respuestas, Seccion, Siguiente } from '../tipos.ts';
import { NORMA, fechaTexto, pasoPara } from './comun.ts';

const QUE: Record<string, string> = {
  examen: 'un examen',
  procedimiento: 'un procedimiento o una terapia',
  cirugia: 'una cirugía',
  otro: 'un servicio de salud',
};

const SITUACION: Record<string, string> = {
  sin_respuesta: 'La EPS no ha respondido la solicitud de autorización.',
  negada: 'La EPS negó la autorización.',
  tramites: 'Se le exigió al usuario hacer personalmente trámites para obtener la autorización.',
  sin_fecha: 'La autorización fue aprobada, pero no se ha asignado fecha para prestar el servicio.',
};

const resumen = (r: Respuestas) => {
  const cuando = r.fecha ? `El ${fechaTexto(r.fecha)} se` : 'Se';
  const urgente = r.urgente === 'si' ? ' El médico tratante indicó que es urgente o prioritario.' : '';
  return `${cuando} solicitó la autorización de ${QUE[r.que] ?? 'un servicio de salud'} ordenado por el médico tratante. ${SITUACION[r.situacion] ?? ''}${urgente}`;
};

export const autorizaciones: Flujo = {
  id: 'autorizaciones-y-cirugias',
  titulo: 'No me autorizan un examen, procedimiento o cirugía',
  tituloCorto: 'Autorizaciones y cirugías',
  palabraClave: 'EPS no autoriza cirugía',
  h1: 'La EPS no me autoriza un examen, procedimiento o cirugía',
  tituloSeo: 'EPS no autoriza cirugía o examen: qué hacer',
  // Preguntas frecuentes: solo datos registrados en FUENTES.md
  preguntas: [
    { p: '¿Quién debe hacer el trámite de la autorización?', r: 'La IPS, es decir, la clínica o el hospital, lo hace directamente con la EPS. Ningún trámite de autorización se le puede trasladar a usted (Decreto-ley 019 de 2012, artículo 120).' },
    { p: '¿Qué hago si la EPS no autoriza mi cirugía?', r: 'Haga un reclamo formal a la EPS: Tramitia le ayuda a escribirlo. Si no le responden o no le resuelven, puede acudir a la Superintendencia Nacional de Salud y, si es urgente, presentar una tutela.' },
    { p: '¿Necesito autorización para que me atiendan en urgencias?', r: 'No. En una urgencia no le pueden exigir ninguna autorización administrativa para atenderle (Ley 1751 de 2015, artículo 14).' },
    { p: '¿Las personas mayores tienen prioridad?', r: 'Sí. Las personas de 60 años o más son sujetos de especial protección y su atención no puede limitarse por trámites administrativos o económicos (Ley 1751 de 2015, artículo 11, y Ley 1276 de 2009).' },
    { p: '¿La salud es un derecho?', r: 'Sí. La salud es un derecho fundamental e incluye el acceso oportuno a los servicios (Ley 1751 de 2015, artículo 2).' },
  ],
  descripcion:
    '¿La EPS no autoriza su cirugía, examen o procedimiento? El trámite de la autorización lo hace la clínica, no usted. Qué hacer y cómo reclamar, paso a paso.',
  resumen: 'No le responden, se la negaron o no le dan fecha.',
  escalon: 1,
  intro: 'Le decimos qué dice la norma y qué hacer para que no le pongan más trámites.',
  guia: [
    {
      titulo: 'Lo que dice la norma',
      items: [
        { texto: 'El trámite de autorización lo hace directamente la clínica u hospital (IPS) con la EPS. Ningún trámite para obtenerla se le puede pasar al usuario.', fuente: NORMA.autorizacionIps },
        { texto: 'En una urgencia no se necesita ninguna autorización para recibir atención.', fuente: NORMA.urgencias },
        { texto: 'La salud es un derecho fundamental e incluye el acceso oportuno a los servicios.', fuente: NORMA.derechoFundamental },
      ],
    },
  ],
  pasos: [
    pasoPara,
    {
      id: 'que',
      tipo: 'opciones',
      pregunta: '¿Qué necesita?',
      opciones: [
        { valor: 'examen', texto: 'Un examen', nota: 'Por ejemplo: resonancia, ecografía o laboratorio' },
        { valor: 'procedimiento', texto: 'Un procedimiento o una terapia' },
        { valor: 'cirugia', texto: 'Una cirugía' },
        { valor: 'otro', texto: 'Otro servicio' },
      ],
    },
    {
      id: 'situacion',
      tipo: 'opciones',
      pregunta: '¿Qué está pasando?',
      opciones: [
        { valor: 'sin_respuesta', texto: 'No me responden la solicitud' },
        { valor: 'negada', texto: 'Me la negaron' },
        { valor: 'tramites', texto: 'Me piden hacer trámites a mí' },
        { valor: 'sin_fecha', texto: 'Ya la autorizaron, pero no me dan fecha' },
      ],
    },
    {
      id: 'escrito',
      tipo: 'opciones',
      si: (r) => r.situacion === 'negada',
      pregunta: '¿Le dieron la negación por escrito?',
      opciones: [
        { valor: 'si', texto: 'Sí, tengo un papel o un correo' },
        { valor: 'no', texto: 'No, me lo dijeron de palabra' },
      ],
    },
    {
      id: 'fecha',
      tipo: 'fecha',
      opcional: true,
      pregunta: '¿Qué día se pidió la autorización?',
      ayuda: 'Si no lo recuerda, puede seguir sin escribirla.',
    },
    {
      id: 'urgente',
      tipo: 'opciones',
      pregunta: '¿El médico dijo que es urgente o prioritario?',
      opciones: [
        { valor: 'si', texto: 'Sí' },
        { valor: 'no', texto: 'No' },
        { valor: 'nose', texto: 'No lo sé' },
      ],
    },
  ],
  resultado: (r) => {
    const norma: Item[] = [
      { texto: 'El trámite de autorización lo hace directamente la clínica u hospital (IPS) con la EPS. Ningún trámite se lo pueden pasar a usted.', fuente: NORMA.autorizacionIps },
      { texto: 'En una urgencia no se necesita ninguna autorización para recibir atención.', fuente: NORMA.urgencias },
      { texto: 'La salud es un derecho fundamental e incluye el acceso oportuno a los servicios.', fuente: NORMA.derechoFundamental },
    ];

    const hacer: Item[] = ['Guarde la orden del médico y, si la tiene, la historia clínica o el concepto del médico. Son para usted: no tiene que enviárselos a Tramitia.'];
    if (r.situacion === 'negada' && r.escrito === 'no') hacer.push('Pida la negación por escrito, con la razón y el nombre de quien la firma. Le servirá para reclamar.');
    if (r.situacion === 'tramites') hacer.push({ texto: 'Diga en la clínica o en la EPS que, por norma, ese trámite lo hacen ellos y no usted.', fuente: NORMA.autorizacionIps });
    if (r.situacion === 'sin_fecha') hacer.push('Llame a la clínica u hospital con el número de la autorización y pida la fecha. Anote con quién habló.');
    if (r.situacion === 'sin_respuesta') hacer.push('Pregunte en la clínica u hospital si ya enviaron la solicitud a la EPS y pida el número.');
    hacer.push('Anote fechas, nombres y números de radicado de todo lo que haga.');

    const secciones: Seccion[] = [
      { titulo: 'Lo que dice la norma', items: norma },
      { titulo: 'Qué hacer ahora', items: hacer, numerada: true },
    ];
    if (r.urgente === 'si') {
      secciones.push({
        titulo: 'Si es urgente',
        tono: 'aviso',
        items: [
          { texto: 'Si el médico dijo que es urgente y la EPS lo negó o no responde, puede ir directamente a una tutela y pedirle al juez una medida provisional: que ordene el servicio mientras decide.', fuente: NORMA.medidaProvisional },
        ],
      });
    }
    secciones.push({ titulo: 'Si no le cumplen', items: ['Haga un reclamo formal a la EPS. Tramitia le ayuda a escribirlo y le dice hasta cuándo deben responder.'] });

    const motivo = r.que === 'cirugia' ? 'cirugia' : 'autorizacion';
    const siguientes: Siguiente[] = [
      { texto: 'Hacer un reclamo a la EPS', flujo: 'reclamo-eps', explicacion: 'Para pedir formalmente la autorización.', traspaso: (x) => ({ para: x.para, motivo, hechos: resumen(x) }) },
    ];
    if (r.urgente === 'si') {
      siguientes.push({ texto: 'Hacer una tutela', flujo: 'tutela', explicacion: 'Si es urgente y no le responden.', traspaso: (x) => ({ para: x.para, motivo, hechos: resumen(x), urgente: 'si' }) });
    }

    return { titulo: 'Esto es lo que puede hacer', secciones, siguientes };
  },
};
