// «Vea esta guía en video»: la guía narrada paso a paso dentro de la página del blog.
// Privacidad: todo pasa en el navegador. La voz es la del propio dispositivo (solo voces locales, para que el texto
// no salga hacia servicios de voz en internet). Si no hay voz en español, se muestran los subtítulos sin sonido.
// Lo único que se envía es el contador anónimo «video» con la página, como el resto de la analítica.
import { enviar } from './analitica.ts';

type Voz = string | string[];
interface Escena {
  t: string; voz: Voz[];
  titulo?: string; numero?: string; unidad?: string; texto?: string; norma?: string; nota?: string; tono?: string;
  filas?: string[][]; items?: (string | string[])[]; numerado?: boolean; inicio?: number;
  pregunta?: string; opciones?: string[]; correcta?: number; explica?: string; respuesta?: string;
  dias?: number; barras?: [string, number, string][];
  columnas?: { n: string; nombre: string; ante: string; cuando: string; plazo: string }[];
}
interface Guion { tema: string; icono: string; titulo: string; resalta: string; escenas: Escena[] }

const ICONOS: Record<string, string> = {
  escudo: '<svg viewBox="0 0 200 200"><path d="M100 16 168 42v54c0 44-30 74-68 88-38-14-68-44-68-88V42z" fill="#0A75B6"/><path d="M100 32 154 52v44c0 34-23 58-54 70z" fill="#23A3D8"/><path d="M66 100l24 24 46-48" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  calendario: '<svg viewBox="0 0 200 200"><rect x="22" y="36" width="156" height="144" rx="20" fill="#fff" stroke="#0A75B6" stroke-width="9"/><path d="M22 56a20 20 0 0 1 20-20h116a20 20 0 0 1 20 20v24H22z" fill="#0A75B6"/><rect x="56" y="18" width="14" height="36" rx="7" fill="#0E1F2E"/><rect x="130" y="18" width="14" height="36" rx="7" fill="#0E1F2E"/><text x="100" y="160" text-anchor="middle" font-family="Inter Variable,Inter,sans-serif" font-weight="900" font-size="84" fill="#0A7D69">3</text></svg>',
  pastillas: '<svg viewBox="0 0 200 200"><rect x="52" y="18" width="84" height="26" rx="8" fill="#0E1F2E"/><rect x="42" y="42" width="104" height="138" rx="22" fill="#4FCBB4"/><rect x="56" y="80" width="76" height="62" rx="12" fill="#fff"/><path d="M76 111h36M94 93v36" stroke="#B42318" stroke-width="12" stroke-linecap="round"/><g transform="rotate(-32 160 160)"><rect x="132" y="148" width="58" height="26" rx="13" fill="#fff" stroke="#0A75B6" stroke-width="6"/><path d="M161 148v26" stroke="#0A75B6" stroke-width="6"/></g></svg>',
  documento: '<svg viewBox="0 0 200 200"><path d="M46 18h76l36 36v124a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z" fill="#fff" stroke="#0A75B6" stroke-width="9" stroke-linejoin="round"/><path d="M122 18v36h36" fill="#D6ECFA" stroke="#0A75B6" stroke-width="9" stroke-linejoin="round"/><path d="M62 84h72M62 108h72M62 132h44" stroke="#7A8B9B" stroke-width="10" stroke-linecap="round"/><circle cx="148" cy="152" r="36" fill="#0A7D69"/><path d="M131 152l12 12 22-24" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  edificio: '<svg viewBox="0 0 200 200"><path d="M100 18 180 62H20z" fill="#0A75B6"/><rect x="28" y="62" width="144" height="14" fill="#08669F"/><g fill="#fff" stroke="#0A75B6" stroke-width="7"><rect x="40" y="86" width="22" height="70" rx="3"/><rect x="74" y="86" width="22" height="70" rx="3"/><rect x="108" y="86" width="22" height="70" rx="3"/><rect x="142" y="86" width="22" height="70" rx="3"/></g><rect x="20" y="160" width="160" height="22" rx="5" fill="#0A7D69"/><circle cx="100" cy="44" r="8" fill="#fff"/></svg>',
  letrero: '<svg viewBox="0 0 200 200"><rect x="92" y="24" width="16" height="164" rx="7" fill="#0E1F2E"/><path d="M36 34h110l22 20-22 20H36z" fill="#0A75B6"/><path d="M164 84H54l-22 20 22 20h110z" fill="#0A7D69"/><path d="M42 134h104l22 20-22 20H42z" fill="#B42318"/></svg>',
  mazo: '<svg viewBox="0 0 200 200"><g transform="rotate(-38 100 96)"><rect x="54" y="40" width="96" height="44" rx="12" fill="#0A75B6"/><rect x="38" y="32" width="24" height="60" rx="8" fill="#08669F"/><rect x="142" y="32" width="24" height="60" rx="8" fill="#08669F"/><rect x="92" y="84" width="20" height="100" rx="10" fill="#0E1F2E"/></g><rect x="100" y="158" width="88" height="24" rx="7" fill="#0A7D69"/></svg>',
  familia: '<svg viewBox="0 0 200 200"><circle cx="68" cy="72" r="30" fill="#23A3D8"/><path d="M18 182c0-52 22-76 50-76s50 24 50 76z" fill="#0A75B6"/><circle cx="138" cy="86" r="26" fill="#4FCBB4"/><path d="M94 182c0-46 18-66 44-66s44 20 44 66z" fill="#0A7D69"/><path d="M104 34c-7-12-26-7-21 7 4 10 21 19 21 19s17-9 21-19c5-14-14-19-21-7z" fill="#B42318"/></svg>',
  podio: '<svg viewBox="0 0 200 200"><rect x="73" y="58" width="54" height="124" rx="8" fill="#0A75B6"/><rect x="16" y="100" width="55" height="82" rx="8" fill="#23A3D8"/><rect x="129" y="124" width="55" height="58" rx="8" fill="#4FCBB4"/></svg>',
  hospital: '<svg viewBox="0 0 200 200"><rect x="30" y="50" width="140" height="132" rx="12" fill="#fff" stroke="#0A75B6" stroke-width="9"/><rect x="74" y="20" width="52" height="52" rx="10" fill="#B42318"/><path d="M100 30v32M84 46h32" stroke="#fff" stroke-width="10" stroke-linecap="round"/><rect x="86" y="132" width="28" height="50" rx="4" fill="#0A7D69"/></svg>',
  lupa: '<svg viewBox="0 0 200 200"><circle cx="86" cy="86" r="56" fill="#fff" stroke="#0A75B6" stroke-width="16"/><path d="M128 128l44 44" stroke="#0E1F2E" stroke-width="22" stroke-linecap="round"/></svg>',
  telefono: '<svg viewBox="0 0 200 200"><rect x="52" y="14" width="96" height="172" rx="20" fill="#0E1F2E"/><rect x="62" y="34" width="76" height="126" rx="8" fill="#fff"/><rect x="72" y="122" width="56" height="26" rx="13" fill="#0A7D69"/></svg>',
  pantalla: '<svg viewBox="0 0 200 200"><rect x="16" y="34" width="168" height="112" rx="12" fill="#0E1F2E"/><rect x="28" y="46" width="144" height="88" rx="4" fill="#fff"/><rect x="50" y="160" width="100" height="12" rx="6" fill="#0A75B6"/></svg>',
  grafica: '<svg viewBox="0 0 200 200"><path d="M26 22v152h152" fill="none" stroke="#0E1F2E" stroke-width="10" stroke-linecap="round"/><rect x="46" y="112" width="28" height="56" rx="5" fill="#23A3D8"/><rect x="88" y="80" width="28" height="88" rx="5" fill="#0A75B6"/><rect x="130" y="46" width="28" height="122" rx="5" fill="#0A7D69"/></svg>',
};
const icono = (n: string): string => {
  const [nombre, txt] = n.split(':');
  if (nombre === 'calendario' && txt) return ICONOS.calendario.replace('>3</text>', `>${esc(txt)}</text>`);
  if (nombre === 'reloj') return `<svg viewBox="0 0 200 200"><rect x="84" y="10" width="32" height="20" rx="6" fill="#0E1F2E"/><circle cx="100" cy="112" r="76" fill="#fff" stroke="#0A75B6" stroke-width="13"/><path d="M100 112V58" stroke="#B42318" stroke-width="9" stroke-linecap="round"/><text x="100" y="164" text-anchor="middle" font-family="Inter Variable,Inter,sans-serif" font-weight="900" font-size="38" fill="#0A7D69">${esc(txt ?? '')}</text></svg>`;
  return ICONOS[nombre] ?? ICONOS.documento;
};
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#0a7d69" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const EQUIS = '<svg viewBox="0 0 24 24" fill="none" stroke="#b42318" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const TONO: Record<string, string> = {
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="#08669f" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.1"/></svg>',
  aviso: '<svg viewBox="0 0 24 24" fill="none" stroke="#8a5a00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.1"/></svg>',
  alerta: '<svg viewBox="0 0 24 24" fill="none" stroke="#b42318" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v6M12 16.5v.1"/></svg>',
};
function esc(s: unknown): string { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
const sub = (v: string) => v.split('|')[0];
const habla = (v: string) => v.split('|')[1] ?? v.split('|')[0];
const frases = (v: Voz): string[] => (Array.isArray(v) ? v : [v]);
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function resalte(titulo: string, r: string): string {
  const i = titulo.lastIndexOf(r);
  return i < 0 ? esc(titulo) : `${esc(titulo.slice(0, i))}<span class="gv-grad">${esc(r)}</span>${esc(titulo.slice(i + r.length))}`;
}
const item = (it: string | string[]): [string, string] => (Array.isArray(it) ? [it[0], it[1] ?? ''] : [it, '']);

function htmlEscena(g: Guion, e: Escena): string {
  const ant = `<div class="gv-ante" data-paso="0">${esc(g.tema)}</div>`;
  const filas = (lista: string) => lista;
  switch (e.t) {
    case 'portada': return `<div class="gv-esc gv-e-portada"><div class="gv-texto"><span class="gv-insignia" data-paso="0">${esc(g.tema)}</span><h3 data-paso="0">${resalte(g.titulo, g.resalta)}</h3></div><div class="gv-icono" data-paso="0">${icono(g.icono)}</div></div>`;
    case 'cifra': return `<div class="gv-esc">${ant}<div class="gv-cifra" data-paso="0"><span class="gv-num gv-grad">${esc(e.numero)}</span><span class="gv-unidad">${esc(e.unidad)}</span></div><p class="gv-cifra-texto" data-paso="0">${esc(e.texto)}</p><span class="gv-norma" data-paso="${e.voz.length > 1 ? 1 : 0}">${esc(e.norma)}</span></div>`;
    case 'tabla': {
      const fs = e.filas ?? [];
      return `<div class="gv-esc">${ant}<h3 class="gv-h" data-paso="0">${esc(e.titulo)}</h3><div class="gv-lista${fs.length > 3 ? ' gv-denso' : ''}">${filas(fs.map((f, i) => `<div class="gv-fila" data-paso="${i + 1}"><div class="gv-txt"><b>${esc(f[0])}</b>${f[2] ? `<small>${esc(f[2])}</small>` : ''}</div>${f[1] ? `<span class="gv-valor">${esc(f[1])}</span>` : ''}</div>`).join(''))}</div>${e.nota ? `<div class="gv-pie" data-paso="${Math.min(fs.length + 1, e.voz.length - 1)}">${esc(e.nota)}</div>` : ''}</div>`;
    }
    case 'pasos': {
      const its = (e.items ?? []).map(item);
      return `<div class="gv-esc">${ant}<h3 class="gv-h" data-paso="0">${esc(e.titulo)}</h3><div class="gv-lista${its.length > 3 ? ' gv-denso' : ''}">${its.map((it, i) => `<div class="gv-fila" data-paso="${i + 1}">${e.numerado ? `<span class="gv-n">${(e.inicio ?? 0) + i + 1}</span>` : `<span class="gv-check">${CHECK}</span>`}<div class="gv-txt"><b>${esc(it[0])}</b>${it[1] ? `<small>${esc(it[1])}</small>` : ''}</div></div>`).join('')}</div>${e.nota ? `<div class="gv-pie" data-paso="${Math.min(its.length + 1, e.voz.length - 1)}">${esc(e.nota)}</div>` : ''}</div>`;
    }
    case 'errores': {
      const its = (e.items ?? []).map((x) => item(x)[0]);
      return `<div class="gv-esc gv-errores"><div class="gv-ante" data-paso="0">Evite esto</div><h3 class="gv-h" data-paso="0">${esc(e.titulo)}</h3><div class="gv-lista${its.length > 3 ? ' gv-denso' : ''}">${its.map((it, i) => `<div class="gv-fila" data-paso="${i + 1}"><span class="gv-x">${EQUIS}</span><div class="gv-txt"><b>${esc(it)}</b></div></div>`).join('')}</div></div>`;
    }
    case 'nota': return `<div class="gv-esc">${ant}<div class="gv-caja gv-${e.tono ?? 'info'}" data-paso="0"><span class="gv-circ">${TONO[e.tono ?? 'info']}</span><div><h3>${esc(e.titulo)}</h3><p>${esc(e.texto)}</p>${e.norma ? `<span class="gv-norma">${esc(e.norma)}</span>` : ''}</div></div></div>`;
    case 'quiz': return `<div class="gv-esc gv-quiz"><div class="gv-ante" data-paso="0">Póngalo a prueba</div><h3 class="gv-h" data-paso="0">${esc(e.pregunta)}</h3><div class="gv-opciones" data-paso="0">${(e.opciones ?? []).map((o, i) => `<button type="button" class="gv-opcion" data-i="${i}"><span class="gv-letra">${'ABC'[i]}</span>${esc(o)}</button>`).join('')}</div><div class="gv-quiz-pie"><span class="gv-reloj"><b data-reloj>6</b>Elija una respuesta</span><span class="gv-explica">${esc(e.explica)}</span></div></div>`;
    case 'faq': return `<div class="gv-esc gv-quiz gv-faq"><div class="gv-ante" data-paso="0">Pregunta frecuente</div><h3 class="gv-h" data-paso="0">${esc(e.pregunta)}</h3><div class="gv-quiz-pie"><span class="gv-reloj"><b data-reloj>5</b>Piénselo un momento</span></div><div class="gv-caja gv-info gv-resp" data-paso="1"><span class="gv-circ">${TONO.info}</span><div><p>${esc(e.respuesta)}</p></div></div></div>`;
    case 'calendario': return `<div class="gv-esc">${ant}<h3 class="gv-h" data-paso="0">${esc(e.titulo)}</h3><div class="gv-semanas" data-paso="0" data-semanas></div><div class="gv-leyenda" data-paso="1"><span><i class="gv-l-pidio"></i>Pidió la cita</span><span><i class="gv-l-cuenta"></i>Día hábil que cuenta</span><span><i class="gv-l-vence"></i>Vence el plazo</span></div></div>`;
    case 'barras': {
      const bs = e.barras ?? []; const max = Math.max(...bs.map((b) => b[1]));
      return `<div class="gv-esc">${ant}<h3 class="gv-h" data-paso="0">${esc(e.titulo)}</h3><div class="gv-barras">${bs.map((b, i) => { const pct = Math.max(2, (b[1] / max) * 100); return `<div class="gv-barra" data-paso="${i + 1}"><span class="gv-et">${esc(b[0])}</span><div class="gv-pista"><div class="gv-relleno${pct < 22 ? ' gv-afuera' : ''}" data-ancho="${pct}">${pct < 22 ? '' : esc(b[2])}</div></div></div>`; }).join('')}</div><div class="gv-pie" data-paso="0">Fuente: ${esc(e.nota)}</div></div>`;
    }
    case 'tres': return `<div class="gv-esc"><div class="gv-ante" data-paso="0">La comparativa</div><h3 class="gv-h" data-paso="0">Reclamo, queja o tutela</h3><div class="gv-tres">${(e.columnas ?? []).map((c, i) => `<div class="gv-col" data-paso="${i + 1}"><span class="gv-n">${esc(c.n)}</span><h4>${esc(c.nombre)}</h4><p><b>${esc(c.ante)}</b></p><p>${esc(c.cuando)}</p><span class="gv-valor">${esc(c.plazo)}</span></div>`).join('')}</div></div>`;
    case 'cierre': return `<div class="gv-esc gv-cierre"><div class="gv-ante" data-paso="0">Resuélvalo con Tramitia</div><div class="gv-url gv-grad" data-paso="0">tramitia.org</div><div class="gv-sellos" data-paso="0"><span>Gratis</span><span>Sin cuenta</span><span>Lo que escribe se queda en su celular</span></div></div>`;
  }
  return '<div class="gv-esc"></div>';
}

function iniciar(raiz: HTMLElement): void {
  const g = JSON.parse(raiz.dataset.guion ?? '{}') as Guion;
  if (!g.escenas?.length) return;
  const $ = <T extends Element = HTMLElement>(s: string) => raiz.querySelector(s) as T;
  const lienzo = $('[data-lienzo]'), escenaEl = $('[data-escena]'), subtitulo = $('[data-subtitulo]');
  const barra = $('[data-barra]'), btn = $<HTMLButtonElement>('[data-play]'), estado = $('[data-estado]');
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const st = { e: 0, seg: 0, sonando: false, sonido: true, velocidad: 1, respuesta: null as number | null, voz: null as SpeechSynthesisVoice | null, empezado: false };
  let corrida = 0; let finReloj: (() => void) | null = null;

  const escena = () => g.escenas[st.e];
  function cargarVoces() {
    if (!synth) return;
    const voces = synth.getVoices().filter((v) => /^es/i.test(v.lang) && v.localService);
    const orden = (v: SpeechSynthesisVoice) => (/es[-_]CO/i.test(v.lang) ? 0 : /es[-_](419|MX|US)/i.test(v.lang) ? 1 : 2) + (/Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley/i.test(v.name) ? 3 : 0);
    voces.sort((a, b) => orden(a) - orden(b));
    st.voz = voces[0] ?? null;
  }
  const hayVoz = () => Boolean(synth && st.voz);

  function pintarCalendario(inicio: number) {
    const cont = $('[data-semanas]'); if (!cont) return;
    let d = inicio, n = 0; const cuenta: number[] = [];
    while (n < (escena().dias ?? 3)) { d++; if (d % 7 < 5) { n++; cuenta.push(d); } }
    const total = d > 6 ? 14 : 7;
    cont.innerHTML = Array.from({ length: total }, (_, i) => {
      const finde = i % 7 >= 5; let cls = 'gv-dia'; let pie = '';
      if (finde) cls += ' gv-finde';
      if (i === inicio) { cls += ' gv-pedido'; pie = 'Pidió'; } else if (i === d) { cls += ' gv-vence'; pie = 'Vence'; } else if (cuenta.includes(i)) { cls += ' gv-cuenta'; pie = 'Cuenta'; }
      return finde ? `<div class="${cls}"><b>${DIAS[i % 7]}</b><small>${pie || '&nbsp;'}</small></div>` : `<button type="button" class="${cls}" data-dia="${i}"><b>${DIAS[i % 7]}</b><small>${pie || '&nbsp;'}</small></button>`;
    }).join('');
  }

  function render(todo: boolean) {
    escenaEl.innerHTML = htmlEscena(g, escena());
    lienzo.classList.toggle('gv-oculto', !todo);
    st.respuesta = null;
    if (escena().t === 'calendario') pintarCalendario(0);
    revelar(todo ? 99 : -1);
    if (todo) subtitulo.textContent = '';
    barra.style.width = `${((st.e + (todo ? 1 : 0)) / g.escenas.length) * 100}%`;
    estado.textContent = `Parte ${st.e + 1} de ${g.escenas.length}`;
  }
  function revelar(k: number) {
    const e = escena();
    raiz.querySelectorAll<HTMLElement>('[data-escena] [data-paso]').forEach((el) => {
      const p = Number(el.dataset.paso);
      el.classList.toggle('gv-visto', p <= k);
      el.classList.toggle('gv-actual', p === k && k > 0);
    });
    if (e.t === 'barras') raiz.querySelectorAll<HTMLElement>('.gv-barra').forEach((b) => {
      const r = b.querySelector<HTMLElement>('.gv-relleno'); if (r) r.style.width = b.classList.contains('gv-visto') ? `${r.dataset.ancho}%` : '0';
    });
    if ((e.t === 'quiz' || e.t === 'faq') && k >= 1 && k < 99) resolver();
  }
  function resolver() {
    const e = escena(); const caja = $('.gv-quiz'); if (!caja) return;
    caja.classList.remove('gv-esperando'); caja.classList.add('gv-resuelto');
    caja.querySelectorAll<HTMLElement>('.gv-opcion').forEach((o) => {
      const i = Number(o.dataset.i);
      o.classList.toggle('gv-bien', i === e.correcta);
      o.classList.toggle('gv-mal', st.respuesta === i && i !== e.correcta);
    });
  }
  const pausa = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  function decir(texto: string): Promise<void> {
    return new Promise((res) => {
      const estimado = (texto.split(/\s+/).length / (2.55 * st.velocidad)) * 1000 + 600;
      let hecho = false; let seguro = 0;
      const fin = () => { if (!hecho) { hecho = true; clearTimeout(seguro); res(); } };
      if (!st.sonido || !hayVoz() || !synth) { seguro = window.setTimeout(fin, estimado); return; }
      const u = new SpeechSynthesisUtterance(texto);
      u.voice = st.voz; u.lang = st.voz?.lang ?? 'es-CO'; u.rate = st.velocidad;
      u.onend = fin; u.onerror = fin;
      seguro = window.setTimeout(fin, estimado * 1.8 + 4000);
      synth.speak(u);
    });
  }
  function esperar(t: number, segundos: number): Promise<void> {
    return new Promise((res) => {
      if (st.respuesta !== null) return res();
      $('.gv-quiz')?.classList.add('gv-esperando');
      let n = segundos; const r = $('[data-reloj]'); if (r) r.textContent = String(n);
      const iv = window.setInterval(() => {
        if (t !== corrida) { clearInterval(iv); return res(); }
        n--; const rr = $('[data-reloj]'); if (rr) rr.textContent = String(Math.max(n, 0));
        if (n <= 0) { clearInterval(iv); finReloj = null; res(); }
      }, 1000);
      finReloj = () => { clearInterval(iv); finReloj = null; res(); };
    });
  }
  async function correr() {
    const t = ++corrida; st.sonando = true; pintar();
    for (;;) {
      const e = escena();
      for (; st.seg < e.voz.length; st.seg++) {
        if (t !== corrida) return;
        if ((e.t === 'quiz' || e.t === 'faq') && st.seg === 1) { await esperar(t, e.t === 'faq' ? 5 : 6); if (t !== corrida) return; }
        revelar(st.seg);
        barra.style.width = `${((st.e + (st.seg + 1) / e.voz.length) / g.escenas.length) * 100}%`;
        for (const f of frases(e.voz[st.seg])) {
          if (t !== corrida) return;
          subtitulo.textContent = sub(f);
          await decir(habla(f));
        }
        if (t !== corrida) return;
        await pausa(380);
      }
      if (st.e >= g.escenas.length - 1) break;
      await pausa(700); if (t !== corrida) return;
      st.e++; st.seg = 0; render(false);
    }
    st.sonando = false; pintar();
  }
  function detener() { corrida++; synth?.cancel(); finReloj?.(); st.sonando = false; pintar(); }
  function irA(e: number) { const seguia = st.sonando; detener(); st.e = e; st.seg = 0; render(!seguia); if (seguia) void correr(); }
  function play() {
    raiz.classList.add('gv-activo');
    if (!st.empezado) { st.empezado = true; enviar('video', { p: location.pathname }); if (!hayVoz()) subtitulo.dataset.sinVoz = '1'; }
    if (st.sonando) { detener(); revelar(99); return; }
    if (st.e === g.escenas.length - 1 && st.seg >= escena().voz.length) st.e = 0;
    st.seg = 0; render(false); void correr();
  }
  function pintar() {
    btn.querySelector('span')!.textContent = st.sonando ? 'Pausar' : st.empezado ? 'Seguir' : 'Ver el video';
    btn.setAttribute('aria-pressed', String(st.sonando));
    const svg = btn.querySelector('svg'); if (svg) svg.innerHTML = st.sonando ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>';
  }

  // Escala del lienzo de 1280 × 720 al ancho disponible
  const pantalla = $('[data-pantalla]');
  new ResizeObserver(() => {
    const r = pantalla.getBoundingClientRect(); const s = Math.min(r.width / 1280, r.height / 720);
    lienzo.style.setProperty('--s', String(s));
    lienzo.style.setProperty('--dx', `${(r.width - 1280 * s) / 2}px`);
    lienzo.style.setProperty('--dy', `${(r.height - 720 * s) / 2}px`);
  }).observe(pantalla);

  raiz.addEventListener('click', (ev) => {
    const el = ev.target as HTMLElement;
    if (el.closest('[data-play]') || el.closest('[data-portada]')) return play();
    if (el.closest('[data-anterior]')) return irA(Math.max(0, st.e - 1));
    if (el.closest('[data-siguiente]')) return irA(Math.min(g.escenas.length - 1, st.e + 1));
    const son = el.closest<HTMLButtonElement>('[data-sonido]');
    if (son) { st.sonido = !st.sonido; son.setAttribute('aria-pressed', String(st.sonido)); if (!st.sonido) synth?.cancel(); return; }
    const vel = el.closest<HTMLButtonElement>('[data-velocidad]');
    if (vel) { st.velocidad = st.velocidad === 1 ? 0.85 : 1; vel.setAttribute('aria-pressed', String(st.velocidad < 1)); return; }
    if (el.closest('[data-completa]')) { void (document.fullscreenElement ? document.exitFullscreen() : pantalla.requestFullscreen()).catch(() => {}); return; }
    const o = el.closest<HTMLElement>('.gv-opcion');
    if (o && !o.closest('.gv-resuelto')) {
      st.respuesta = Number(o.dataset.i); o.classList.add('gv-elegida');
      if (finReloj) finReloj(); else { revelar(1); if (!st.sonando) subtitulo.textContent = sub(frases(escena().voz[1])[0]); }
      return;
    }
    const d = el.closest<HTMLElement>('button.gv-dia');
    if (d) { pintarCalendario(Number(d.dataset.dia)); revelar(99); }
  });

  if (synth) { cargarVoces(); synth.addEventListener('voiceschanged', cargarVoces); }
  render(true);
  pintar();
}

document.querySelectorAll<HTMLElement>('[data-guia-video]').forEach(iniciar);
