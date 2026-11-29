// Contadores anónimos de uso. Solo se envía el NOMBRE del evento (de una lista cerrada) y, a veces, qué trámite es
// o qué página se vio. Nunca texto escrito por la persona, nunca respuestas, nunca identificadores, nunca cookies.
// Si el navegador pide no ser rastreado (Global Privacy Control o Do Not Track), no se envía nada.

export type Evento =
  | 'vista'
  | 'llegada'
  | 'flujo_inicio'
  | 'flujo_fin'
  | 'pdf'
  | 'imprimir'
  | 'copiar'
  | 'util_si'
  | 'util_no'
  | 'siguiente'
  | 'clasificar_ok'
  | 'clasificar_no'
  | 'lista_espera'
  | 'guia_util_si'
  | 'guia_util_no'
  | 'compartir'
  | 'calculadora'
  | 'video';

interface Datos {
  /** Id del trámite (de la lista de trámites). */
  f?: string;
  /** Ruta de la página (sin parámetros). */
  p?: string;
  /** De dónde llegó la persona: google, whatsapp, directo... */
  o?: string;
}

const noRastrear = (): boolean => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string };
  return n.globalPrivacyControl === true || n.doNotTrack === '1';
};

export function enviar(e: Evento, datos: Datos = {}): void {
  try {
    if (noRastrear()) return;
    const cuerpo = JSON.stringify({ e, ...datos });
    if (!navigator.sendBeacon?.('/api/evento', cuerpo)) {
      void fetch('/api/evento', { method: 'POST', body: cuerpo, keepalive: true, credentials: 'same-origin' }).catch(() => {});
    }
  } catch {
    /* la analítica nunca debe romper la página */
  }
}

const ORIGENES: [RegExp, string][] = [
  [/(^|\.)google\./, 'google'],
  [/(^|\.)bing\.com$/, 'bing'],
  [/whatsapp|wa\.me/, 'whatsapp'],
  [/facebook|fb\.com|messenger/, 'facebook'],
  [/instagram/, 'instagram'],
  [/(^|\.)t\.co$|twitter|x\.com/, 'x'],
];

function origen(): string {
  try {
    if (!document.referrer) return 'directo';
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return 'interno';
    return ORIGENES.find(([re]) => re.test(host))?.[1] ?? 'otro';
  } catch {
    return 'otro';
  }
}

/** Una vista por página y una «llegada» por visita (marcada en sessionStorage, sin identificador). */
export function registrarVista(): void {
  enviar('vista', { p: location.pathname });
  try {
    if (sessionStorage.getItem('tramitia:visita') !== '1') {
      sessionStorage.setItem('tramitia:visita', '1');
      enviar('llegada', { o: origen() });
    }
  } catch {
    /* sin almacenamiento: no se cuenta la llegada */
  }
}
