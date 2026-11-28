// Árbol de trámites de Tramitia (arquitectura SEO):
//
//   /                         Tramitia: todos los trámites, a un clic
//   /salud/                   Landing del nicho salud (activo)
//   /salud/cita-medica/ …     Un trámite de salud (asistente paso a paso)
//   /pension/                 Landing «Próximamente»
//   /subsidios/ …             Landing «Próximamente»
//
// Cuando una categoría se lance: cambiar `estado` a 'activo', crear sus trámites en src/tramites/<categoria>/
// y sus páginas en src/pages/<categoria>/. Ningún dato normativo se publica sin registrarlo antes en FUENTES.md.

export type IdCategoria =
  | 'salud'
  | 'pension'
  | 'subsidios'
  | 'documentos'
  | 'servicios-publicos'
  | 'bancos'
  | 'impuestos'
  | 'transito';

export interface Categoria {
  id: IdCategoria;
  nombre: string;
  /** Título de la landing (H1). */
  titulo: string;
  /** Descripción para Google. */
  descripcion: string;
  /** Texto corto de la tarjeta. */
  resumen: string;
  estado: 'activo' | 'proximamente';
  icono: 'salud' | 'pension' | 'subsidios' | 'documentos' | 'servicios' | 'bancos' | 'impuestos' | 'transito';
  /** Párrafo de presentación de la landing. */
  intro: string;
  /** Trámites que incluirá (en las categorías próximas) o que incluye. */
  temas: string[];
  /** SEO: palabra clave principal, H1 y título para Google. */
  palabraClave: string;
  h1: string;
  tituloSeo: string;
  /** Cómo se nombra el tema dentro de una frase («la guía de …»). */
  tema: string;
  /** Respuesta a «Mientras tanto, ¿a dónde acudo?» (solo entidades competentes, sin plazos ni requisitos: ver FUENTES.md). */
  mientrasTanto?: string;
}

export const CATEGORIAS: Categoria[] = [
  {
    id: 'salud',
    palabraClave: 'problemas con la EPS',
    h1: 'Problemas con la EPS: qué hacer, paso a paso',
    tituloSeo: 'Problemas con la EPS: qué hacer, paso a paso',
    tema: 'salud',
    nombre: 'Salud',
    titulo: 'Trámites de salud con la EPS',
    descripcion:
      '¿Problemas con la EPS? Qué hacer con citas, medicamentos, autorizaciones y cirugías, reclamos a la EPS, quejas ante la Supersalud y tutelas, paso a paso.',
    resumen: 'Citas, medicamentos, autorizaciones, reclamos a la EPS, Supersalud y tutelas.',
    estado: 'activo',
    icono: 'salud',
    intro: 'Le decimos qué dice la norma, hasta cuándo debe esperar y le preparamos el reclamo o la tutela.',
    temas: ['Cita médica', 'Medicamentos', 'Autorizaciones y cirugías', 'Reclamo a la EPS', 'Queja ante la Supersalud', 'Tutela de salud'],
  },
  {
    id: 'pension',
    palabraClave: 'trámites de pensión en Colombia',
    h1: 'Trámites de pensión en Colombia',
    tituloSeo: 'Trámites de pensión en Colombia: guía (pronto)',
    tema: 'pensión',
    mientrasTanto: 'Si está en el régimen público, a Colpensiones; si está en un fondo privado, a su fondo de pensiones. Use siempre sus canales oficiales.',
    nombre: 'Pensión',
    titulo: 'Trámites de pensión',
    descripcion: 'Muy pronto en Tramitia: historia laboral, solicitud de pensión y reclamos a su fondo, explicados paso a paso para usted y su familia.',
    resumen: 'Historia laboral, solicitud de pensión y reclamos a su fondo.',
    estado: 'proximamente',
    icono: 'pension',
    intro:
      'Estamos preparando guías paso a paso para los trámites de pensión que más dudas generan: desde revisar la historia laboral hasta reclamar cuando el fondo no responde.',
    temas: ['Consultar y corregir la historia laboral', 'Solicitar la pensión de vejez', 'Pensión de sobrevivientes', 'Reclamos a Colpensiones o a un fondo privado', 'Certificados para personas pensionadas'],
  },
  {
    id: 'subsidios',
    palabraClave: 'subsidios para el adulto mayor',
    h1: 'Subsidios y ayudas para el adulto mayor',
    tituloSeo: 'Subsidios para el adulto mayor y Sisbén (pronto)',
    tema: 'subsidios y ayudas',
    mientrasTanto: 'A la oficina del Sisbén o a la alcaldía de su municipio, que le informan qué programas hay y cómo inscribirse.',
    nombre: 'Subsidios y ayudas',
    titulo: 'Subsidios y ayudas para personas mayores',
    descripcion: 'Muy pronto en Tramitia: subsidios para personas mayores, Sisbén y reclamos sobre pagos, explicados paso a paso.',
    resumen: 'Subsidios para personas mayores, Sisbén y pagos.',
    estado: 'proximamente',
    icono: 'subsidios',
    intro: 'Estamos preparando guías para entender a qué ayudas puede acceder, cómo inscribirse y qué hacer si un pago no llega.',
    temas: ['Subsidios para personas mayores: requisitos e inscripción', 'Consultar y actualizar el Sisbén', 'Consultar si es beneficiario', 'Reclamos sobre pagos de subsidios'],
  },
  {
    id: 'documentos',
    palabraClave: 'duplicado de la cédula',
    h1: 'Duplicado de la cédula, pasaporte y registro civil',
    tituloSeo: 'Duplicado de la cédula y pasaporte: guía (pronto)',
    tema: 'documentos de identidad',
    mientrasTanto: 'La cédula y el registro civil los expide la Registraduría Nacional del Estado Civil, y el pasaporte, la Cancillería. Use siempre sus canales oficiales.',
    nombre: 'Documentos de identidad',
    titulo: 'Cédula, pasaporte y registro civil',
    descripcion: 'Muy pronto en Tramitia: duplicado de la cédula, pasaporte y registro civil, explicados paso a paso.',
    resumen: 'Cédula, pasaporte y registro civil.',
    estado: 'proximamente',
    icono: 'documentos',
    intro: 'Estamos preparando guías para sacar, renovar o pedir copias de sus documentos sin perder tiempo ni pagar de más.',
    temas: ['Duplicado de la cédula', 'Cédula digital', 'Pasaporte por primera vez o renovación', 'Copia del registro civil'],
  },
  {
    id: 'servicios-publicos',
    palabraClave: 'reclamo de servicios públicos',
    h1: 'Reclamos de servicios públicos: agua, luz y gas',
    tituloSeo: 'Reclamo de servicios públicos: guía (pronto)',
    tema: 'servicios públicos',
    mientrasTanto: 'Primero, a la empresa que le presta el servicio. Si no le resuelve, puede acudir a la Superintendencia de Servicios Públicos Domiciliarios.',
    nombre: 'Servicios públicos',
    titulo: 'Reclamos de servicios públicos',
    descripcion: 'Muy pronto en Tramitia: reclamos por facturas de agua, luz y gas, recursos ante la empresa y quejas ante la Superintendencia.',
    resumen: 'Reclamos por facturas de agua, luz y gas.',
    estado: 'proximamente',
    icono: 'servicios',
    intro: 'Estamos preparando guías para reclamar cuando la factura llega con un cobro que no corresponde y para saber qué hacer si la empresa no responde.',
    temas: ['Reclamar un cobro que no corresponde', 'Recursos ante la empresa de servicios', 'Queja ante la Superintendencia de Servicios Públicos', 'Cambio de estrato o de titular'],
  },
  {
    id: 'bancos',
    palabraClave: 'reclamo a un banco',
    h1: 'Cómo hacer un reclamo a un banco',
    tituloSeo: 'Reclamo a un banco: guía paso a paso (pronto)',
    tema: 'bancos y créditos',
    mientrasTanto: 'Primero, a la entidad o a su defensor del consumidor financiero. También puede acudir a la Superintendencia Financiera de Colombia.',
    nombre: 'Bancos y créditos',
    titulo: 'Reclamos a bancos y entidades financieras',
    descripcion: 'Muy pronto en Tramitia: cobros no reconocidos, defensor del consumidor financiero y quejas ante la Superintendencia Financiera.',
    resumen: 'Cobros no reconocidos, tarjetas y créditos.',
    estado: 'proximamente',
    icono: 'bancos',
    intro: 'Estamos preparando guías para reclamar a un banco y para saber a quién acudir si no le resuelven.',
    temas: ['Reclamar un cobro no reconocido', 'Defensor del consumidor financiero', 'Queja ante la Superintendencia Financiera', 'Reportes en centrales de riesgo'],
  },
  {
    id: 'impuestos',
    palabraClave: 'RUT y declaración de renta',
    h1: 'RUT y declaración de renta con la DIAN',
    tituloSeo: 'RUT y declaración de renta: guía (pronto)',
    tema: 'impuestos y DIAN',
    mientrasTanto: 'A la DIAN, por sus canales oficiales.',
    nombre: 'Impuestos y DIAN',
    titulo: 'RUT y trámites con la DIAN',
    descripcion: 'Muy pronto en Tramitia: RUT y declaración de renta explicados sin enredos, para personas naturales y pensionadas.',
    resumen: 'RUT y declaración de renta, sin enredos.',
    estado: 'proximamente',
    icono: 'impuestos',
    intro: 'Estamos preparando guías para los trámites con la DIAN que más dudas generan a las personas naturales.',
    temas: ['Sacar o actualizar el RUT', '¿Tengo que declarar renta?', 'Pagos y acuerdos de pago'],
  },
  {
    id: 'transito',
    palabraClave: 'renovar la licencia de conducción',
    h1: 'Renovar la licencia de conducción y consultar comparendos',
    tituloSeo: 'Renovar la licencia de conducción (pronto)',
    tema: 'tránsito y licencia',
    mientrasTanto: 'Al organismo de tránsito de su ciudad. Use siempre sus canales oficiales.',
    nombre: 'Tránsito y licencia',
    titulo: 'Licencia de conducción y comparendos',
    descripcion: 'Muy pronto en Tramitia: renovación de la licencia de conducción, consulta de comparendos y certificados, paso a paso.',
    resumen: 'Licencia de conducción y comparendos.',
    estado: 'proximamente',
    icono: 'transito',
    intro: 'Estamos preparando guías para renovar la licencia y consultar comparendos sin intermediarios.',
    temas: ['Renovar la licencia de conducción', 'Consultar comparendos', 'Certificado de aptitud física para conducir'],
  },
];

export const categoriaPorId = (id: string) => CATEGORIAS.find((c) => c.id === id);
export const CATEGORIAS_PROXIMAS = CATEGORIAS.filter((c) => c.estado === 'proximamente');
