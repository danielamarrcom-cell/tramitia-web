import type { Flujo, Item, Plazo, Respuestas } from '../tipos.ts';
import { NORMA, esOtro, fechaTexto, pasoPara } from './comun.ts';
import { sumarDiasHabiles } from '../../lib/festivos.ts';

const general = (r: Respuestas) => r.tipo === 'general' || r.tipo === 'nose';
const especialista = (r: Respuestas) => r.tipo === 'especialista' || r.tipo === 'nose';

const SITUACION: Record<string, string> = {
  no_agenda: 'La EPS respondió que no había agenda o no contestó.',
  lejos: 'La EPS asignó la cita para una fecha muy lejana.',
  autorizacion: 'La EPS exigió una autorización previa para la cita con el especialista.',
};

const resumen = (r: Respuestas) => {
  const tipo = r.tipo === 'especialista' ? 'con especialista' : r.tipo === 'general' ? 'de medicina general u odontología' : 'médica';
  const cuando = r.fecha_solicitud ? `El ${fechaTexto(r.fecha_solicitud)} se` : 'Se';
  return `${cuando} solicitó a la EPS una cita ${tipo}. ${SITUACION[r.situacion] ?? ''}`.trim();
};

export const citaMedica: Flujo = {
  id: 'cita-medica',
  titulo: 'Necesito una cita médica',
  tituloCorto: 'Cita médica',
  palabraClave: 'cita médica EPS',
  h1: 'Necesito una cita médica con la EPS',
  tituloSeo: 'Cita médica EPS: plazos y qué hacer',
  // Preguntas frecuentes: solo datos registrados en FUENTES.md
  preguntas: [
    { p: '¿Cuánto tiempo tiene la EPS para darme una cita de medicina general?', r: 'Máximo 3 días hábiles desde que la pide, salvo que usted pida una fecha posterior. Aplica también a odontología general (Resolución 1552 de 2013, artículo 1).' },
    { p: '¿La EPS puede decirme que no hay agenda para el especialista?', r: 'No. Las EPS deben tener agendas abiertas todos los días hábiles del año y no pueden negarse a recibir su solicitud ni a fijarle la fecha de la cita (Resolución 1552 de 2013, artículo 1).' },
    { p: '¿Cuánto tarda la autorización de una cita con especialista?', r: 'Si la cita con el especialista necesita autorización previa, la EPS debe responder en máximo 5 días hábiles (Resolución 1552 de 2013, artículo 1, parágrafo 1).' },
    { p: '¿Puedo pedir la cita médica sin ir a la EPS?', r: 'Sí. Las EPS deben tener canales no presenciales, como teléfono o página web, para pedir citas (Resolución 1552 de 2013, artículo 2).' },
    { p: '¿Qué hago si la EPS no me da la cita médica?', r: 'Haga un reclamo formal a la EPS: Tramitia le ayuda a escribirlo y le dice hasta cuándo deben responder. Si no le responden o no le resuelven, puede acudir a la Superintendencia Nacional de Salud.' },
  ],
  descripcion:
    'Cita médica con la EPS: qué hacer si no le dan cita con medicina general o con el especialista, los plazos que dice la norma y cómo reclamar. Gratis.',
  resumen: 'No hay agenda, no le contestan o le dieron la cita para muy lejos.',
  escalon: 1,
  intro: 'Le hacemos unas preguntas cortas y le decimos qué dice la norma, qué hacer y hasta cuándo debe esperar.',
  guia: [
    {
      titulo: 'Lo que dice la norma',
      items: [
        { texto: 'Las citas de medicina general y odontología se deben asignar en máximo 3 días hábiles desde que se piden, salvo que la persona pida otra fecha.', fuente: NORMA.citaGeneral },
        { texto: 'Las EPS deben tener agendas abiertas todos los días hábiles del año para las citas con especialistas, y no pueden negarse a recibir la solicitud ni a darle una fecha.', fuente: NORMA.agendas },
        { texto: 'Si la cita con el especialista necesita autorización previa, la EPS debe responder en máximo 5 días hábiles.', fuente: NORMA.autorizacionEspecialista },
        { texto: 'Las EPS deben tener canales para pedir citas sin ir en persona: teléfono, página web o aplicación.', fuente: NORMA.canalesNoPresenciales },
      ],
    },
  ],
  pasos: [
    pasoPara,
    {
      id: 'tipo',
      tipo: 'opciones',
      pregunta: '¿Qué tipo de cita necesita?',
      opciones: [
        { valor: 'general', texto: 'Medicina general u odontología' },
        { valor: 'especialista', texto: 'Con un especialista', nota: 'Por ejemplo: cardiología, ortopedia u oftalmología' },
        { valor: 'nose', texto: 'No lo sé' },
      ],
    },
    {
      id: 'situacion',
      tipo: 'opciones',
      pregunta: '¿Qué está pasando?',
      opciones: [
        { valor: 'no_agenda', texto: 'Me dicen que no hay agenda o no me contestan' },
        { valor: 'lejos', texto: 'Me dieron la cita para dentro de mucho tiempo' },
        { valor: 'autorizacion', texto: 'Me piden una autorización para el especialista' },
        { valor: 'no_pedida', texto: 'Todavía no la he pedido' },
      ],
    },
    {
      id: 'fecha_solicitud',
      tipo: 'fecha',
      opcional: true,
      si: (r) => r.situacion !== 'no_pedida',
      pregunta: '¿Qué día pidió la cita?',
      ayuda: 'Con esta fecha calculamos hasta cuándo debe esperar. Si no la recuerda, puede seguir sin escribirla.',
    },
  ],
  resultado: (r) => {
    const norma: Item[] = [];
    if (general(r)) norma.push({ texto: 'La cita de medicina general u odontología se debe asignar en máximo 3 días hábiles desde que se pide, salvo que usted pida otra fecha.', fuente: NORMA.citaGeneral });
    if (especialista(r)) norma.push({ texto: 'Las EPS deben tener agendas abiertas todos los días hábiles del año para citas con especialistas. No pueden negarse a recibir su solicitud ni a darle una fecha.', fuente: NORMA.agendas });
    if (r.situacion === 'autorizacion') {
      norma.push({ texto: 'Si la cita con el especialista necesita autorización previa, la EPS debe responder en máximo 5 días hábiles.', fuente: NORMA.autorizacionEspecialista });
      norma.push({ texto: 'Ese trámite lo hace la clínica u hospital (IPS) directamente con la EPS. No se lo pueden pasar a usted.', fuente: NORMA.autorizacionIps });
    }
    norma.push({ texto: 'La EPS debe tener canales para pedir citas sin ir en persona: teléfono, página web o aplicación.', fuente: NORMA.canalesNoPresenciales });

    const hacer: Item[] = [];
    if (r.situacion === 'no_pedida') {
      hacer.push(`Pida la cita por teléfono, en la página web o en la aplicación de la EPS. Tenga a mano el documento de identidad${esOtro(r) ? ' de la persona' : ''}${especialista(r) ? ' y la orden del médico' : ''}.`);
    }
    hacer.push('Anote siempre la fecha y la hora, el canal que usó, el nombre de quien lo atendió y el número de la solicitud o radicado. Esos datos le sirven si tiene que reclamar.');
    if (r.situacion === 'no_agenda') hacer.push('Si le dicen que no hay agenda, pida que de todas formas le registren la solicitud y le den una fecha: la norma no les permite negarse.');
    if (r.situacion === 'lejos') hacer.push('Si esperar hasta esa fecha afecta la salud, dígalo y pida una fecha más cercana. Si el médico escribió que es prioritario, menciónelo.');
    if (r.situacion === 'autorizacion') hacer.push('Pregunte en la clínica u hospital si ya enviaron la solicitud de autorización a la EPS y pida el número.');

    const plazos: Plazo[] = [];
    if (r.situacion !== 'no_pedida' && r.situacion === 'autorizacion') {
      plazos.push({
        titulo: 'Plazo para responder la autorización',
        desde: 'fecha_solicitud',
        preguntaFecha: '¿Qué día se pidió la autorización?',
        calcular: (f) => sumarDiasHabiles(f, 5),
        explicar: (limite) => `La EPS debe responder la autorización a más tardar el ${limite} (5 días hábiles).`,
        fuente: NORMA.autorizacionEspecialista,
      });
    } else if (r.situacion !== 'no_pedida' && r.tipo === 'general') {
      plazos.push({
        titulo: 'Plazo para asignar la cita',
        desde: 'fecha_solicitud',
        preguntaFecha: '¿Qué día pidió la cita?',
        calcular: (f) => sumarDiasHabiles(f, 3),
        explicar: (limite) => `La EPS debe asignarle la cita a más tardar el ${limite} (3 días hábiles), salvo que usted haya pedido otra fecha.`,
        fuente: NORMA.citaGeneral,
      });
    }

    return {
      titulo: 'Esto es lo que puede hacer',
      secciones: [
        { titulo: 'Lo que dice la norma', items: norma },
        { titulo: 'Qué hacer ahora', items: hacer, numerada: true },
        { titulo: 'Si no le cumplen', items: ['Haga un reclamo formal a la EPS. Tramitia le ayuda a escribirlo y le dice hasta cuándo deben responder.'] },
      ],
      plazos,
      siguientes: [
        {
          texto: 'Hacer un reclamo a la EPS',
          flujo: 'reclamo-eps',
          explicacion: 'Si ya pasó el plazo, le negaron la cita o no le contestan.',
          traspaso: (x) => ({ para: x.para, motivo: 'cita', hechos: resumen(x) }),
        },
      ],
    };
  },
};
