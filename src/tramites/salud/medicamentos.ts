import type { Flujo, Item, Plazo, Respuestas } from '../tipos.ts';
import { NORMA, fechaTexto, pasoPara } from './comun.ts';
import { sumarDiasCalendario } from '../../lib/festivos.ts';

const incompleto = (r: Respuestas) => r.situacion === 'parcial' || r.situacion === 'pendiente';

const SITUACION: Record<string, string> = {
  parcial: 'La farmacia entregó solo una parte del medicamento formulado.',
  pendiente: 'La farmacia no entregó el medicamento formulado y quedó pendiente.',
  no_cubre: 'La farmacia o la EPS se negó a entregar el medicamento argumentando que no está cubierto o que requiere una autorización.',
  otro: 'No se entregó el medicamento formulado.',
};

const resumen = (r: Respuestas) => {
  const cuando = r.fecha_reclamo ? `El ${fechaTexto(r.fecha_reclamo)} se` : 'Se';
  const extra = incompleto(r) && r.fecha_reclamo ? ' Ya pasaron más de 48 horas sin que se complete la entrega.' : '';
  return `${cuando} reclamó en la farmacia un medicamento formulado por el médico tratante. ${SITUACION[r.situacion] ?? ''}${extra}`;
};

export const medicamentos: Flujo = {
  id: 'medicamentos',
  titulo: 'No me entregan un medicamento',
  tituloCorto: 'Medicamentos',
  palabraClave: 'EPS no entrega medicamentos',
  h1: 'La EPS no me entrega un medicamento',
  tituloSeo: 'EPS no entrega medicamentos: plazo de 48 horas',
  // Preguntas frecuentes: solo datos registrados en FUENTES.md
  preguntas: [
    { p: '¿Cuánto tiempo tiene la EPS para entregarme un medicamento pendiente?', r: 'Máximo 48 horas, contadas desde que usted fue a reclamarlo (Decreto-ley 019 de 2012, artículo 131, y Resolución 1604 de 2013, artículo 1).' },
    { p: '¿Me pueden llevar el medicamento a la casa?', r: 'Sí. Si usted lo autoriza, lo que quedó pendiente se lo deben entregar en su casa o en su trabajo (Decreto-ley 019 de 2012, artículo 131).' },
    { p: '¿Qué debe anotar la farmacia cuando no entrega todo?', r: 'La farmacia debe registrar la cantidad que le formularon y la que le entregaron (Resolución 1604 de 2013, artículo 8). Guarde la fórmula y cualquier papel que le den.' },
    { p: '¿Qué hago si pasaron las 48 horas y no me entregaron el medicamento?', r: 'Haga un reclamo formal a la EPS. Si no le responden o no le resuelven, puede acudir a la Superintendencia Nacional de Salud y, si es urgente, presentar una tutela.' },
    { p: '¿Puedo reclamar el medicamento de mi mamá o mi papá?', r: 'Sí. En Tramitia elija «Para otra persona» y la guía y los documentos se ajustan para que usted haga el trámite por su familiar.' },
  ],
  descripcion:
    '¿La EPS no le entrega un medicamento o se lo dio incompleto? Tiene máximo 48 horas para entregarle lo pendiente. Qué hacer y cómo reclamar, paso a paso.',
  resumen: 'Le entregaron solo una parte, quedó pendiente o le dicen que no está cubierto.',
  escalon: 1,
  intro: 'Le decimos qué dice la norma, hasta cuándo debe esperar y qué hacer si no le cumplen.',
  guia: [
    {
      titulo: 'Lo que dice la norma',
      items: [
        { texto: 'Si la farmacia no entrega completo un medicamento, la EPS tiene máximo 48 horas, contadas desde que la persona fue a reclamarlo, para entregar lo que falta.', fuente: NORMA.medicamentos48 },
        { texto: 'Si la persona lo autoriza, lo pendiente se entrega en su casa o en su trabajo.', fuente: NORMA.medicamentos48 },
        { texto: 'La farmacia debe registrar la cantidad formulada y la cantidad entregada.', fuente: NORMA.registroFarmacia },
      ],
    },
  ],
  pasos: [
    pasoPara,
    {
      id: 'situacion',
      tipo: 'opciones',
      pregunta: '¿Qué pasó en la farmacia?',
      opciones: [
        { valor: 'parcial', texto: 'Me entregaron solo una parte' },
        { valor: 'pendiente', texto: 'No me entregaron nada y quedó pendiente' },
        { valor: 'no_cubre', texto: 'Me dijeron que no está cubierto o que necesita autorización' },
        { valor: 'otro', texto: 'Otra situación' },
      ],
    },
    {
      id: 'fecha_reclamo',
      tipo: 'fecha',
      opcional: true,
      pregunta: '¿Qué día fue a reclamarlo a la farmacia?',
      ayuda: 'Con esta fecha calculamos hasta cuándo debe esperar. Si no la recuerda, puede seguir.',
    },
    {
      id: 'constancia',
      tipo: 'opciones',
      si: incompleto,
      pregunta: '¿Le dieron un papel o un número de lo que quedó pendiente?',
      opciones: [
        { valor: 'si', texto: 'Sí' },
        { valor: 'no', texto: 'No' },
      ],
    },
    {
      id: 'domicilio',
      tipo: 'opciones',
      si: incompleto,
      pregunta: '¿Quiere que se lo lleven a la casa o al trabajo?',
      opciones: [
        { valor: 'si', texto: 'Sí, que me lo lleven' },
        { valor: 'no', texto: 'No, prefiero recogerlo' },
      ],
    },
  ],
  resultado: (r) => {
    const norma: Item[] = [];
    if (incompleto(r)) {
      norma.push({ texto: 'La EPS tiene máximo 48 horas, contadas desde que usted fue a reclamarlo, para entregarle lo que falta.', fuente: NORMA.medicamentos48 });
      norma.push({ texto: 'Si usted lo autoriza, se lo deben entregar en su casa o en su trabajo.', fuente: NORMA.medicamentos48 });
      norma.push({ texto: 'La farmacia debe registrar la cantidad que le formularon y la que le entregaron.', fuente: NORMA.registroFarmacia });
    } else {
      norma.push({ texto: 'Los trámites de autorización los hacen la clínica, el hospital y la EPS entre ellos. No se los pueden pasar a usted.', fuente: NORMA.autorizacionIps });
      norma.push({ texto: 'La salud es un derecho fundamental e incluye recibir los servicios de forma oportuna.', fuente: NORMA.derechoFundamental });
    }

    const hacer: Item[] = ['Guarde la fórmula médica y cualquier papel que le hayan dado en la farmacia. Tómeles una foto con el celular.'];
    if (r.constancia === 'no') hacer.push('Vuelva a la farmacia o llame a la EPS y pida que le den por escrito qué quedó pendiente.');
    if (r.domicilio === 'si') hacer.push('Diga en la farmacia o en la línea de la EPS que autoriza la entrega en su casa o trabajo. Deje la dirección y un teléfono.');
    if (r.situacion === 'no_cubre') hacer.push('Pida que le den por escrito la razón por la que no se lo entregan.');
    hacer.push('Si es un medicamento que no se puede suspender, dígalo claramente cuando llame o reclame: eso hace el caso más urgente.');

    const plazos: Plazo[] = incompleto(r)
      ? [
          {
            titulo: 'Plazo para entregar lo pendiente',
            desde: 'fecha_reclamo',
            preguntaFecha: '¿Qué día fue a reclamarlo?',
            calcular: (f) => sumarDiasCalendario(f, 2),
            explicar: (limite) => `Le deben entregar lo pendiente a más tardar el ${limite}, a la misma hora en que fue a reclamarlo (48 horas).`,
            fuente: NORMA.medicamentos48,
          },
        ]
      : [];

    return {
      titulo: 'Esto es lo que puede hacer',
      secciones: [
        { titulo: 'Lo que dice la norma', items: norma },
        { titulo: 'Qué hacer ahora', items: hacer, numerada: true },
        { titulo: 'Si no le cumplen', items: ['Haga un reclamo formal a la EPS. Tramitia le ayuda a escribirlo.'] },
      ],
      plazos,
      siguientes: [
        {
          texto: 'Hacer un reclamo a la EPS',
          flujo: 'reclamo-eps',
          explicacion: 'Si pasaron las 48 horas o le negaron el medicamento.',
          traspaso: (x) => ({ para: x.para, motivo: 'medicamento', hechos: resumen(x) }),
        },
      ],
    };
  },
};
