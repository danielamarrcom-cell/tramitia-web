// Interacciones del blog. Todo pasa en el navegador:
// - Buscador y filtros de la portada: lo que la persona escribe NO se envía a ningún lado ni va en la dirección.
// - Calculadora de plazos: la fecha que escribe no se envía a ningún lado.
// - Barra de lectura, índice que marca la sección actual, compartir por WhatsApp, copiar enlace y «¿Le sirvió?».
// Los contadores anónimos solo mandan el nombre del evento y la página (ver analitica.ts).
import { hoyColombia, sumarDiasHabiles, sumarDiasCalendario, fechaLarga } from '../lib/festivos.ts';
import { enviar } from './analitica.ts';

const sinTildes = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// ── Portada: buscador, filtros por tema y «Nuevo» ──
const lista = document.querySelector<HTMLElement>('[data-guias]');
if (lista) {
  const tarjetas = [...lista.querySelectorAll<HTMLElement>('[data-guia]')];
  const buscador = document.querySelector<HTMLInputElement>('#buscar-guia');
  const botones = [...document.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
  const resultado = document.querySelector<HTMLElement>('[data-resultado]');
  const vacio = document.querySelector<HTMLElement>('[data-vacio]');
  const hoy = hoyColombia();
  const haceTresDias = sumarDiasCalendario(hoy, -3);
  let filtro = 'todas';

  // «Nuevo» en las guías de los últimos 3 días
  tarjetas.forEach((t) => {
    if ((t.dataset.fecha ?? '') > haceTresDias) t.querySelector<HTMLElement>('[data-nuevo]')?.removeAttribute('hidden');
  });

  // Cuántas guías hay por tema (las futuras ya las quitó el servidor). Los temas sin guías no se muestran.
  botones.forEach((b) => {
    const tema = b.dataset.filtro ?? 'todas';
    const n = tema === 'todas' ? tarjetas.length : tarjetas.filter((t) => t.dataset.categoria === tema).length;
    const cuenta = b.querySelector<HTMLElement>('[data-cuenta]');
    if (cuenta) cuenta.textContent = String(n);
    if (n === 0 && tema !== 'todas') b.hidden = true;
  });

  const aplicar = () => {
    const palabras = sinTildes(buscador?.value.trim() ?? '').split(/\s+/).filter(Boolean);
    let visibles = 0;
    tarjetas.forEach((t) => {
      const ok = (filtro === 'todas' || t.dataset.categoria === filtro) && palabras.every((p) => (t.dataset.buscar ?? '').includes(p));
      t.hidden = !ok;
      if (ok) visibles++;
    });
    if (resultado) resultado.textContent = visibles === 1 ? '1 guía' : `${visibles} guías`;
    if (vacio) vacio.hidden = visibles > 0;
  };

  const elegir = (tema: string) => {
    filtro = botones.some((b) => b.dataset.filtro === tema && !b.hidden) ? tema : 'todas';
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro)));
    aplicar();
  };
  botones.forEach((b) =>
    b.addEventListener('click', () => {
      elegir(b.dataset.filtro ?? 'todas');
      // El tema sí puede ir en la dirección (no es un dato de la persona); lo buscado, nunca.
      history.replaceState(null, '', filtro === 'todas' ? location.pathname : `#${filtro}`);
    }),
  );
  buscador?.addEventListener('input', aplicar);
  document.querySelector<HTMLButtonElement>('[data-limpiar]')?.addEventListener('click', () => {
    if (buscador) buscador.value = '';
    elegir('todas');
    buscador?.focus();
  });
  elegir(location.hash.slice(1) || 'todas');
}

// ── Calculadora de plazos ──
const calculadora = document.querySelector<HTMLElement>('[data-calculadora]');
if (calculadora) {
  const tipo = calculadora.dataset.calculadora;
  const fecha = calculadora.querySelector<HTMLInputElement>('[data-calc-fecha]');
  const hora = calculadora.querySelector<HTMLInputElement>('[data-calc-hora]');
  const riesgo = calculadora.querySelector<HTMLSelectElement>('[data-calc-riesgo]');
  const salida = calculadora.querySelector<HTMLElement>('[data-calc-resultado]');
  let usada = false;
  if (fecha) fecha.max = hoyColombia();
  const formatoHora = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
  const calcular = () => {
    if (!fecha?.value || !salida) return;
    let texto = '';
    if (tipo === 'cita' || tipo === 'autorizacion') {
      const limite = sumarDiasHabiles(fecha.value, tipo === 'cita' ? 3 : 5);
      texto = `La EPS tiene plazo hasta el ${fechaLarga(limite)}.`;
    } else {
      const horas = tipo === 'medicamento' ? 48 : Number(riesgo?.value ?? 72);
      const inicio = new Date(`${fecha.value}T${hora?.value || '08:00'}:00-05:00`);
      const limite = new Date(inicio.getTime() + horas * 3_600_000);
      texto = `La EPS tiene plazo hasta el ${formatoHora.format(limite)} (${horas} horas corridas).`;
    }
    salida.textContent = texto;
    salida.classList.add('calculadora__resultado--listo');
    if (!usada) {
      usada = true;
      enviar('calculadora', { p: location.pathname });
    }
  };
  [fecha, hora, riesgo].forEach((c) => c?.addEventListener('change', calcular));
  fecha?.addEventListener('input', calcular);
}

// ── Barra de lectura ──
const barra = document.querySelector<HTMLElement>('[data-progreso-lectura]');
const articulo = document.querySelector<HTMLElement>('.articulo');
if (barra && articulo) {
  let pendiente = false;
  const actualizar = () => {
    pendiente = false;
    const caja = articulo.getBoundingClientRect();
    const recorrido = caja.height - innerHeight * 0.6;
    const avance = Math.min(1, Math.max(0, -caja.top / (recorrido > 0 ? recorrido : 1)));
    barra.style.setProperty('--avance', avance.toFixed(3));
  };
  addEventListener('scroll', () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(actualizar);
    }
  }, { passive: true });
  actualizar();
}

// ── Índice: marca la sección que se está leyendo ──
const enlacesIndice = [...document.querySelectorAll<HTMLAnchorElement>('.articulo-lado .indice a')];
if (enlacesIndice.length && 'IntersectionObserver' in window) {
  const porId = new Map(enlacesIndice.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const titulos = [...porId.keys()].map((id) => document.getElementById(id)).filter((e): e is HTMLElement => Boolean(e));
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        enlacesIndice.forEach((a) => a.removeAttribute('aria-current'));
        porId.get(e.target.id)?.setAttribute('aria-current', 'true');
      });
    },
    { rootMargin: '-20% 0px -70% 0px' },
  );
  titulos.forEach((t) => observador.observe(t));
}

// ── Compartir y copiar enlace ──
document.querySelectorAll<HTMLAnchorElement>('[data-compartir]').forEach((a) => a.addEventListener('click', () => enviar('compartir', { p: location.pathname })));
document.querySelectorAll<HTMLButtonElement>('[data-copiar-enlace]').forEach((b) =>
  b.addEventListener('click', async () => {
    const url = b.dataset.url ?? location.href;
    try {
      await navigator.clipboard.writeText(url);
      b.textContent = '¡Enlace copiado!';
    } catch {
      b.textContent = url;
    }
    enviar('compartir', { p: location.pathname });
  }),
);

// ── ¿Le sirvió esta guía? ──
const util = document.querySelector<HTMLElement>('[data-util-guia]');
util?.querySelectorAll<HTMLButtonElement>('[data-util]').forEach((b) =>
  b.addEventListener('click', () => {
    const si = b.dataset.util === 'si';
    enviar(si ? 'guia_util_si' : 'guia_util_no', { p: location.pathname });
    util.querySelector('.botones')?.remove();
    const gracias = util.querySelector<HTMLElement>('[data-util-gracias]');
    if (gracias) gracias.textContent = si ? '¡Gracias! Nos alegra que le haya servido. Compártala con alguien que la necesite.' : 'Gracias por decirnos. Vamos a mejorar esta guía. Si quiere, cuéntenos qué le faltó en info@tramitia.org.';
  }),
);

