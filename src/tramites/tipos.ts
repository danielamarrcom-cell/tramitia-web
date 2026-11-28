// Tipos de los trámites. Cada trámite es un archivo de datos con sus preguntas, su resultado y su documento.
// Agregar un trámite nuevo = agregar un archivo, sin tocar el motor.

export type Respuestas = Record<string, string>;
type Texto = string | ((r: Respuestas) => string);

export interface Opcion {
  valor: string;
  texto: Texto;
  nota?: string;
}

interface PasoBase {
  id: string;
  pregunta: Texto;
  ayuda?: Texto;
  /** El paso solo se muestra si esta función devuelve true. */
  si?: (r: Respuestas) => boolean;
}

export interface PasoOpciones extends PasoBase {
  tipo: 'opciones';
  opciones: Opcion[];
}

export interface PasoTexto extends PasoBase {
  tipo: 'texto';
  ejemplo?: string;
  opcional?: boolean;
  /** Una sola línea en vez de un cuadro grande. */
  corto?: boolean;
  /** Texto sugerido para empezar (la persona lo puede cambiar). */
  sugerencia?: (r: Respuestas) => string;
}

export interface PasoFecha extends PasoBase {
  tipo: 'fecha';
  opcional?: boolean;
}

export interface Campo {
  id: string;
  etiqueta: Texto;
  tipo?: 'text' | 'tel' | 'email';
  ayuda?: string;
  si?: (r: Respuestas) => boolean;
}

export interface PasoDatos extends PasoBase {
  tipo: 'datos';
  campos: Campo[];
}

export type Paso = PasoOpciones | PasoTexto | PasoFecha | PasoDatos;

/** Un punto de una lista. Si tiene fuente, se muestra la norma debajo. */
export type Item = string | { texto: string; fuente?: string; enlace?: { texto: string; href: string } };

export interface Seccion {
  titulo: string;
  items: Item[];
  tono?: 'info' | 'urgente' | 'aviso';
  numerada?: boolean;
}

export interface Plazo {
  titulo: string;
  /** Id del paso de fecha con el que se calcula. Si la persona no lo respondió, se le pide la fecha en el resultado. */
  desde?: string;
  preguntaFecha: string;
  calcular: (fechaIso: string) => string;
  explicar: (limiteLargo: string) => string;
  fuente: string;
}

export type Bloque =
  | { t: 'linea'; texto: string }
  | { t: 'p'; texto: string }
  | { t: 'titulo'; texto: string }
  | { t: 'lista'; items: string[] }
  | { t: 'espacio' }
  | { t: 'firma'; lineas: string[] };

export interface Documento {
  titulo: string;
  /** Nombre genérico del archivo: nunca lleva el nombre de la persona ni datos de salud. */
  archivo: string;
  bloques: Bloque[];
}

export interface Siguiente {
  texto: string;
  flujo: string;
  explicacion: string;
  /** Respuestas que pasan al siguiente trámite (se guardan solo en el dispositivo). */
  traspaso?: (r: Respuestas) => Respuestas;
}

export interface Resultado {
  titulo: string;
  intro?: string;
  secciones: Seccion[];
  plazos?: Plazo[];
  documento?: Documento;
  copiar?: { titulo: string; ayuda: string; texto: string };
  siguientes?: Siguiente[];
}

/** Pregunta frecuente: se muestra en la página y va en los datos estructurados FAQPage (texto idéntico). */
export interface Pregunta {
  p: string;
  r: string;
}

export interface Flujo {
  id: string;
  titulo: string;
  tituloCorto: string;
  /** Palabra clave principal de la página (va en el título, la descripción, el H1 y las preguntas). */
  palabraClave: string;
  /** H1 de la página (incluye la palabra clave). */
  h1: string;
  /** Título para Google (etiqueta <title>), con la palabra clave al inicio. */
  tituloSeo: string;
  /** Preguntas frecuentes (solo con datos registrados en FUENTES.md). */
  preguntas: Pregunta[];
  /** Descripción para Google. */
  descripcion: string;
  /** Texto de la tarjeta en el inicio. */
  resumen: string;
  /** Escalón en la ruta: 1 pedir a la EPS, 2 reclamo, 3 Supersalud, 4 tutela. */
  escalon: 1 | 2 | 3 | 4;
  intro: string;
  /** Guía general que se ve siempre en la página (también sin JavaScript). */
  guia: Seccion[];
  pasos: Paso[];
  resultado: (r: Respuestas) => Resultado;
}
