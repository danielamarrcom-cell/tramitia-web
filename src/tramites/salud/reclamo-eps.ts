import type { Bloque, Flujo, Respuestas } from '../tipos.ts';
import {
  AYUDA_DATOS, MOTIVO_DOC, NORMA, blanco, camposPaciente, camposPersona, esOtro, lugarYFecha,
  pasoEdad, pasoHechos, pasoMotivo, pasoParentesco, pasoPara, pasoPide,
} from './comun.ts';
import { sumarDiasCalendario } from '../../lib/festivos.ts';

const RIESGO: Record<string, { clase: string; horas: number }> = {
  vida: { clase: 'riesgo vital', horas: 24 },
  salud: { clase: 'riesgo priorizado', horas: 48 },
  no: { clase: 'riesgo simple', horas: 72 },
};

const documento = (r: Respuestas): Bloque[] => {
  const otro = esOtro(r);
  const riesgo = RIESGO[r.riesgo] ?? RIESGO.no;
  const paciente = otro ? blanco(r.paciente_nombre) : 'mí';
  const bloques: Bloque[] = [
    { t: 'linea', texto: lugarYFecha(r, r._hoy) },
    { t: 'espacio' },
    { t: 'linea', texto: 'Señores' },
    { t: 'linea', texto: blanco(r.eps) + ' (EPS)' },
    { t: 'linea', texto: 'Oficina de Atención al Usuario' },
    { t: 'espacio' },
    { t: 'p', texto: `Asunto: Reclamo por ${MOTIVO_DOC[r.motivo] ?? MOTIVO_DOC.otro}` },
    {
      t: 'p',
      texto: otro
        ? `Yo, ${blanco(r.nombre)}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.cedula, 16)}, actuando en nombre de ${blanco(r.paciente_nombre)}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.paciente_cedula, 16)}${r.parentesco ? `, de quien soy ${r.parentesco.trim()}` : ''}, presento el siguiente reclamo:`
        : `Yo, ${blanco(r.nombre)}, identificado(a) con cédula de ciudadanía n.° ${blanco(r.cedula, 16)}, afiliado(a) a esta EPS, presento el siguiente reclamo:`,
    },
    { t: 'titulo', texto: 'Hechos' },
    { t: 'lista', items: [r.hechos?.trim() || '_'.repeat(60), ...(r.antes === 'si' ? [`Esta situación ya se había informado a la EPS. ${r.antes_detalle?.trim() ?? ''}`.trim()] : [])] },
    { t: 'titulo', texto: 'Solicitud' },
    { t: 'p', texto: r.pide?.trim() || '_'.repeat(60) },
  ];
  if (r.riesgo === 'vida' || r.riesgo === 'salud') {
    bloques.push({
      t: 'p',
      texto: `Esta situación pone en riesgo ${r.riesgo === 'vida' ? 'la vida' : 'la salud'} de ${paciente}. Por eso solicito que este reclamo se trate como de ${riesgo.clase} y se responda dentro de las ${riesgo.horas} horas establecidas por la Superintendencia Nacional de Salud (Circular Externa 2023151000000010-5 de 2023).`,
    });
  } else {
    bloques.push({ t: 'p', texto: 'Solicito respuesta dentro de los plazos establecidos por la Superintendencia Nacional de Salud (Circular Externa 2023151000000010-5 de 2023).' });
  }
  bloques.push({ t: 'titulo', texto: 'Fundamentos' });
  const fundamentos = ['La salud es un derecho fundamental que comprende el acceso oportuno a los servicios (Ley 1751 de 2015, artículo 2).'];
  if (r.edad === 'si') fundamentos.push(`${otro ? 'La persona afectada es' : 'Soy'} una persona adulta mayor, sujeto de especial protección; su atención en salud no puede limitarse por restricciones administrativas o económicas (Ley 1751 de 2015, artículo 11).`);
  if (r.motivo === 'medicamento') fundamentos.push('Cuando la entrega de un medicamento no se hace completa, la EPS debe entregar lo pendiente en un plazo máximo de 48 horas (Decreto-ley 019 de 2012, artículo 131, y Resolución 1604 de 2013).');
  if (r.motivo === 'autorizacion' || r.motivo === 'cirugia') fundamentos.push('El trámite de autorización lo debe hacer la institución prestadora directamente ante la EPS; ningún trámite puede trasladarse al usuario (Decreto-ley 019 de 2012, artículo 120).');
  if (r.motivo === 'cita') fundamentos.push('Las EPS deben mantener agendas abiertas y no pueden negarse a recibir la solicitud ni a fijar la fecha de la cita (Resolución 1552 de 2013, artículo 1).');
  bloques.push({ t: 'lista', items: fundamentos });
  bloques.push({ t: 'titulo', texto: 'Anexos' });
  bloques.push({
    t: 'lista',
    items: [
      'Copia de la orden o fórmula médica.',
      ...(otro ? [`Autorización firmada por ${blanco(r.paciente_nombre)} y copia de su cédula.`] : []),
      'Otros soportes (respuestas anteriores, números de radicado, fotos de documentos).',
    ],
  });
  bloques.push({ t: 'titulo', texto: 'Datos para recibir respuesta' });
  bloques.push({ t: 'linea', texto: `Dirección: ${blanco(r.direccion)}` });
  bloques.push({ t: 'linea', texto: `Celular: ${blanco(r.celular, 16)}` });
  bloques.push({ t: 'linea', texto: `Correo electrónico: ${blanco(r.correo)}` });
  bloques.push({ t: 'espacio' });
  bloques.push({ t: 'firma', lineas: ['Atentamente,', '', '', '______________________________', blanco(r.nombre), `C.C. ${blanco(r.cedula, 16)}`] });
  return bloques;
};

export const reclamoEps: Flujo = {
  id: 'reclamo-eps',
  titulo: 'Hacer un reclamo a la EPS',
  tituloCorto: 'Reclamo a la EPS',
  palabraClave: 'reclamo a la EPS',
  h1: 'Cómo hacer un reclamo a la EPS',
  tituloSeo: 'Reclamo a la EPS: modelo en PDF y plazos',
  // Preguntas frecuentes: solo datos registrados en FUENTES.md
  preguntas: [
    { p: '¿Dónde presento un reclamo a la EPS?', r: 'En la oficina de atención al usuario de la EPS, en su página web (sección PQR o PQRD) o por su línea de atención. Pida siempre el número de radicado.' },
    { p: '¿Cuánto tiempo tiene la EPS para responder un reclamo?', r: 'Depende del riesgo: máximo 24 horas si hay riesgo vital, 48 horas si el riesgo es priorizado y 72 horas si es simple. Son horas corridas: cuentan fines de semana y festivos (Supersalud, Circular Externa 2023151000000010-5 de 2023).' },
    { p: '¿Necesito abogado para hacer un reclamo a la EPS?', r: 'No. Usted mismo lo puede presentar. Tramitia le ayuda a escribirlo y se lo deja listo en PDF para imprimir o enviar.' },
    { p: '¿Puedo hacer el reclamo por mi mamá o mi papá?', r: 'Sí. En Tramitia elija «Para otra persona» y el documento se ajusta para que usted lo presente por su familiar.' },
    { p: '¿Qué hago si la EPS no responde mi reclamo?', r: 'Si la EPS no le responde a tiempo, puede informar la situación a la Superintendencia Nacional de Salud. Tramitia le prepara el texto de la queja.' },
  ],
  descripcion:
    'Cómo hacer un reclamo a la EPS (PQR) paso a paso: escríbalo con Tramitia, descárguelo en PDF y sepa dónde presentarlo y en cuántas horas deben responder.',
  resumen: 'Le ayudamos a escribirlo, listo para imprimir, y le decimos el plazo de respuesta.',
  escalon: 2,
  intro: 'Le hacemos unas preguntas y armamos el reclamo en PDF, listo para imprimir o enviar.',
  guia: [
    {
      titulo: 'Lo que dice la norma',
      items: [
        { texto: 'La Supersalud clasifica los reclamos en tres grupos según el riesgo: riesgo vital (la EPS debe responder en máximo 24 horas), riesgo priorizado (48 horas) y riesgo simple (72 horas). Son horas corridas: cuentan fines de semana y festivos.', fuente: NORMA.plazosReclamo },
        { texto: 'Si la EPS no responde a tiempo, puede informar la situación a la Superintendencia Nacional de Salud.', fuente: 'Superintendencia Nacional de Salud, preguntas frecuentes' },
      ],
    },
    {
      titulo: 'Dónde se presenta',
      items: ['En la oficina de atención al usuario de la EPS, en su página web (sección PQR o PQRD) o por su línea de atención. Pida siempre el número de radicado.'],
    },
  ],
  pasos: [
    pasoPara,
    pasoEdad,
    pasoParentesco,
    pasoMotivo,
    pasoHechos,
    {
      id: 'antes',
      tipo: 'opciones',
      pregunta: '¿Ya lo había pedido antes a la EPS?',
      opciones: [
        { valor: 'si', texto: 'Sí' },
        { valor: 'no', texto: 'No' },
      ],
    },
    {
      id: 'antes_detalle',
      tipo: 'texto',
      opcional: true,
      si: (r) => r.antes === 'si',
      pregunta: '¿Cuándo y cómo lo pidió?',
      ayuda: 'Si tiene número de radicado, escríbalo. Es opcional.',
      ejemplo: 'Por ejemplo: Lo pedí por la línea el 10 de noviembre, radicado 123456.',
    },
    pasoPide,
    {
      id: 'riesgo',
      tipo: 'opciones',
      pregunta: '¿Esperar más pone en riesgo la salud o la vida?',
      ayuda: 'Esto ayuda a que la EPS responda más rápido.',
      opciones: [
        { valor: 'vida', texto: 'Sí, puede poner en riesgo la vida' },
        { valor: 'salud', texto: 'Sí, afecta la salud' },
        { valor: 'no', texto: 'No hay un riesgo inmediato' },
      ],
    },
    {
      id: 'datos',
      tipo: 'datos',
      pregunta: 'Datos para el reclamo',
      ayuda: AYUDA_DATOS,
      campos: [...camposPersona(() => false), ...camposPaciente.map((c) => ({ ...c, si: esOtro }))],
    },
  ],
  resultado: (r) => {
    const riesgo = RIESGO[r.riesgo] ?? RIESGO.no;
    return {
      titulo: 'Su reclamo está listo',
      intro: 'Revíselo, descárguelo o imprímalo y preséntelo a la EPS.',
      documento: { titulo: 'Reclamo ante la EPS', archivo: 'reclamo-eps-tramitia.pdf', bloques: documento(r) },
      secciones: [
        {
          titulo: 'Cómo presentarlo',
          numerada: true,
          items: [
            'Preséntelo en la oficina de atención al usuario de la EPS, en su página web (sección PQR o PQRD) o por su línea de atención.',
            'Pida siempre el número de radicado y guárdelo.',
            'Si lo entrega en papel, lleve dos copias: una para la EPS y otra para usted con el sello de recibido.',
            ...(esOtro(r) ? ['Como lo presenta en nombre de otra persona, lleve una autorización firmada por ella y copia de su cédula.'] : []),
          ],
        },
        {
          titulo: 'Plazo de respuesta',
          items: [
            { texto: `Según el riesgo, la EPS debe responder en máximo 24 horas (riesgo vital), 48 horas (riesgo priorizado) o 72 horas (riesgo simple). Son horas corridas: cuentan fines de semana y festivos. En su reclamo usted pide que se trate como de ${riesgo.clase}.`, fuente: NORMA.plazosReclamo },
          ],
        },
      ],
      plazos: [
        {
          titulo: 'Calcule hasta cuándo deben responder',
          preguntaFecha: '¿Qué día lo radicó?',
          calcular: (f) => sumarDiasCalendario(f, riesgo.horas / 24),
          explicar: (limite) => `Si la EPS lo clasifica como de ${riesgo.clase}, debe responder a más tardar el ${limite}, a la misma hora en que lo radicó (${riesgo.horas} horas).`,
          fuente: NORMA.plazosReclamo,
        },
      ],
      siguientes: [
        {
          texto: 'Quejarse ante la Supersalud',
          flujo: 'queja-supersalud',
          explicacion: 'Si la EPS no responde a tiempo o no resuelve.',
          traspaso: (x) => ({ para: x.para, motivo: x.motivo, hechos: x.hechos, pide: x.pide, eps: x.eps }),
        },
        {
          texto: 'Hacer una tutela',
          flujo: 'tutela',
          explicacion: 'Si es urgente o ya agotó los reclamos.',
          traspaso: (x) => ({ para: x.para, edad: x.edad, parentesco: x.parentesco, motivo: x.motivo, hechos: x.hechos, pide: x.pide, nombre: x.nombre, cedula: x.cedula, ciudad: x.ciudad, direccion: x.direccion, celular: x.celular, correo: x.correo, eps: x.eps, paciente_nombre: x.paciente_nombre, paciente_cedula: x.paciente_cedula }),
        },
      ],
    };
  },
};
