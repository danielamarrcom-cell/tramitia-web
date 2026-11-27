import type { Bloque, Flujo, Respuestas, Seccion } from '../tipos.ts';
import { CANAL, MOTIVO_DOC, NORMA, fechaTexto, pasoHechos, pasoMotivo, pasoPara, pasoPide } from './comun.ts';

const RESPUESTA: Record<string, string> = {
  no_responde: 'la EPS no respondió dentro del plazo',
  mal: 'la EPS respondió, pero no resolvió el problema',
  negaron: 'la EPS negó lo solicitado',
};

const textoQueja = (r: Respuestas) => {
  const partes = [
    `Presento queja contra la EPS ${r.eps?.trim() || '(nombre de la EPS)'} por ${MOTIVO_DOC[r.motivo] ?? MOTIVO_DOC.otro}.`,
    `Hechos: ${r.hechos?.trim() || '(describa lo ocurrido)'}`,
  ];
  if (r.reclamo_previo && r.reclamo_previo !== 'no') {
    const cuando = r.fecha_reclamo ? ` el ${fechaTexto(r.fecha_reclamo)}` : '';
    const numero = r.radicado?.trim() ? ` con el radicado n.° ${r.radicado.trim()}` : '';
    partes.push(`Presenté un reclamo ante la EPS${cuando}${numero}, pero ${RESPUESTA[r.respuesta] ?? 'no obtuve solución'}.`);
  }
  partes.push(`Solicito: ${r.pide?.trim() || '(escriba lo que pide)'}`);
  if (r.para === 'otro') partes.push('Presento esta queja en nombre de un familiar.');
  return partes.join('\n\n');
};

const documento = (r: Respuestas): Bloque[] => [
  { t: 'p', texto: 'Resumen para presentar la queja ante la Superintendencia Nacional de Salud' },
  ...textoQueja(r).split('\n\n').map((texto): Bloque => ({ t: 'p', texto })),
];

export const quejaSupersalud: Flujo = {
  id: 'queja-supersalud',
  titulo: 'Quejarse ante la Supersalud',
  tituloCorto: 'Queja ante la Supersalud',
  descripcion:
    'Cómo poner una queja contra la EPS ante la Superintendencia Nacional de Salud: canales oficiales y un texto listo para copiar en el formulario.',
  resumen: 'Si la EPS no le responde o no le resuelve. Le dejamos el texto listo para copiar.',
  escalon: 3,
  intro: 'Le preparamos el texto de su queja para copiarlo en el formulario oficial de la Supersalud, y le decimos por dónde presentarla.',
  guia: [
    {
      titulo: 'Cuándo acudir a la Supersalud',
      items: [
        { texto: 'Si la EPS no responde su reclamo a tiempo o no le resuelve, puede informar la situación a la Superintendencia Nacional de Salud.', fuente: 'Superintendencia Nacional de Salud, preguntas frecuentes' },
        { texto: 'La Supersalud clasifica los reclamos: riesgo vital (respuesta en máximo 24 horas), riesgo priorizado (48 horas) y riesgo simple (72 horas).', fuente: NORMA.plazosReclamo },
      ],
    },
    {
      titulo: 'Canales oficiales de la Supersalud',
      items: [
        { texto: 'Formulario en internet', enlace: { texto: 'Abrir el formulario oficial', href: CANAL.supersaludFormulario } },
        `Línea gratuita nacional: ${CANAL.supersaludLinea}`,
        `En Bogotá: ${CANAL.supersaludBogota}`,
        `En persona: ${CANAL.supersaludPresencial}`,
      ],
    },
  ],
  pasos: [
    pasoPara,
    {
      id: 'reclamo_previo',
      tipo: 'opciones',
      pregunta: '¿Ya le hizo el reclamo a la EPS?',
      opciones: [
        { valor: 'si_radicado', texto: 'Sí, y tengo el número de radicado' },
        { valor: 'si', texto: 'Sí, pero no tengo el número' },
        { valor: 'no', texto: 'No, todavía no' },
      ],
    },
    {
      id: 'respuesta',
      tipo: 'opciones',
      si: (r) => r.reclamo_previo !== 'no',
      pregunta: '¿Qué pasó con ese reclamo?',
      opciones: [
        { valor: 'no_responde', texto: 'No me respondieron a tiempo' },
        { valor: 'mal', texto: 'Me respondieron, pero no me resolvieron' },
        { valor: 'negaron', texto: 'Me negaron lo que pedí' },
      ],
    },
    {
      id: 'radicado',
      tipo: 'texto',
      corto: true,
      opcional: true,
      si: (r) => r.reclamo_previo === 'si_radicado',
      pregunta: 'Número de radicado del reclamo ante la EPS',
      ejemplo: 'Por ejemplo: 2026-123456',
    },
    {
      id: 'fecha_reclamo',
      tipo: 'fecha',
      opcional: true,
      si: (r) => r.reclamo_previo !== 'no',
      pregunta: '¿Qué día hizo el reclamo a la EPS?',
      ayuda: 'Si no lo recuerda, puede seguir.',
    },
    {
      id: 'eps',
      tipo: 'texto',
      corto: true,
      opcional: true,
      pregunta: '¿Cuál es la EPS?',
      ejemplo: 'Por ejemplo: Nueva EPS, Sura, Sanitas',
    },
    pasoMotivo,
    pasoHechos,
    pasoPide,
  ],
  resultado: (r) => {
    const secciones: Seccion[] = [];
    if (r.reclamo_previo === 'no') {
      secciones.push({
        titulo: 'Antes de ir a la Supersalud',
        tono: 'aviso',
        items: ['Le recomendamos presentar primero un reclamo a la EPS y guardar el número de radicado. Así la Supersalud puede revisar qué respondió la EPS. Tramitia le ayuda a escribirlo.'],
      });
    }
    secciones.push(
      {
        titulo: 'Cómo presentar la queja',
        numerada: true,
        items: [
          { texto: 'Abra el formulario oficial de la Supersalud.', enlace: { texto: 'Abrir el formulario oficial', href: CANAL.supersaludFormulario } },
          'Escriba sus datos en el formulario.',
          'Copie el texto de su queja (está más abajo) y péguelo donde le piden describir el caso.',
          'Si el formulario lo permite, adjunte fotos o archivos de la orden médica y de la respuesta de la EPS.',
          'Guarde el número que le den al terminar.',
        ],
      },
      {
        titulo: 'Otros canales oficiales',
        items: [
          `Línea gratuita nacional: ${CANAL.supersaludLinea}`,
          `En Bogotá: ${CANAL.supersaludBogota}`,
          `En persona: ${CANAL.supersaludPresencial}`,
          { texto: 'A veces la Supersalud suspende sus canales digitales por mantenimiento. Si el formulario no funciona, use la línea gratuita y confirme los canales en su página.', enlace: { texto: 'Ver canales en la página de la Supersalud', href: CANAL.supersaludContacto } },
        ],
      },
    );
    return {
      titulo: 'Su queja está lista para copiar',
      copiar: {
        titulo: 'Texto de su queja',
        ayuda: 'Revíselo y cópielo en el formulario de la Supersalud. También puede descargarlo en PDF para llevarlo impreso.',
        texto: textoQueja(r),
      },
      documento: { titulo: 'Queja ante la Superintendencia Nacional de Salud', archivo: 'queja-supersalud-tramitia.pdf', bloques: documento(r) },
      secciones,
      siguientes: [
        ...(r.reclamo_previo === 'no'
          ? [{ texto: 'Hacer primero el reclamo a la EPS', flujo: 'reclamo-eps', explicacion: 'Recomendado antes de la queja.', traspaso: (x: Respuestas) => ({ para: x.para, motivo: x.motivo, hechos: x.hechos, pide: x.pide, eps: x.eps }) }]
          : []),
        {
          texto: 'Hacer una tutela',
          flujo: 'tutela',
          explicacion: 'Si es urgente o la Supersalud no resuelve.',
          traspaso: (x: Respuestas) => ({ para: x.para, motivo: x.motivo, hechos: x.hechos, pide: x.pide, eps: x.eps }),
        },
      ],
    };
  },
};
