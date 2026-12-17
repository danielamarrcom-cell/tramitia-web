// Lista de espera de Tramitia Familia: correo (obligatorio) y celular, nombre y ciudad (opcionales), con autorización.
import { enviar } from './analitica.ts';

const form = document.querySelector<HTMLFormElement>('#lista-espera');
const mensaje = document.querySelector<HTMLElement>('#le-mensaje');
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Mientras las inscripciones estén cerradas, se muestra el aviso «Próximamente» en vez del formulario.
const mostrarCerrada = () => {
  form?.querySelector<HTMLElement>('[data-campos]')?.setAttribute('hidden', '');
  form?.querySelector<HTMLElement>('[data-cerrada]')?.removeAttribute('hidden');
  const bajada = form?.querySelector<HTMLElement>('.familia-form__bajada');
  if (bajada) bajada.textContent = 'La lista de espera todavía no está abierta.';
};
fetch('/api/lista-espera', { credentials: 'same-origin', cache: 'no-store' })
  .then((r) => (r.ok ? r.json() : null))
  .then((estado: { abierta?: boolean } | null) => {
    if (estado && estado.abierta === false) mostrarCerrada();
  })
  .catch(() => {
    /* sin conexión: se deja el formulario; al enviarlo se explica qué pasó */
  });

form?.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  if (!form || !mensaje) return;
  const datos = new FormData(form);
  const correo = String(datos.get('correo') ?? '').trim();
  if (!CORREO.test(correo)) {
    mensaje.textContent = 'Escriba un correo electrónico válido.';
    form.querySelector<HTMLInputElement>('[name="correo"]')?.focus();
    return;
  }
  // Celular opcional: 10 dígitos que empiezan por 3 (se aceptan espacios, guiones y +57)
  const digitos = String(datos.get('celular') ?? '').replace(/\D/g, '');
  const celular = digitos.length === 12 && digitos.startsWith('57') ? digitos.slice(2) : digitos;
  if (celular && !/^3\d{9}$/.test(celular)) {
    mensaje.textContent = 'Escriba un celular de 10 dígitos, por ejemplo 300 123 4567, o deje el campo vacío.';
    form.querySelector<HTMLInputElement>('[name="celular"]')?.focus();
    return;
  }
  if (!datos.get('autoriza')) {
    mensaje.textContent = 'Para inscribirse, marque la casilla de autorización.';
    form.querySelector<HTMLInputElement>('[name="autoriza"]')?.focus();
    return;
  }
  const boton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (boton) boton.disabled = true;
  mensaje.classList.remove('familia-form__mensaje--ok');
  mensaje.textContent = 'Enviando…';
  try {
    const respuesta = await fetch('/api/lista-espera', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        correo,
        celular,
        nombre: String(datos.get('nombre') ?? '').trim(),
        ciudad: String(datos.get('ciudad') ?? '').trim(),
        sitio_web: String(datos.get('sitio_web') ?? ''),
        autoriza: true,
        version: form.dataset.version,
      }),
    });
    if (respuesta.ok) {
      form.reset();
      mensaje.classList.add('familia-form__mensaje--ok');
      mensaje.textContent = '¡Listo! Quedó inscrito. Le avisaremos cuando Tramitia Familia esté lista.';
      enviar('lista_espera');
    } else if (respuesta.status === 503) {
      mensaje.textContent = 'La lista de espera abrirá muy pronto. Vuelva en unos días.';
      mostrarCerrada();
    } else if (respuesta.status === 429) {
      mensaje.textContent = 'Hubo muchos intentos seguidos. Espere un minuto e inténtelo de nuevo.';
    } else {
      mensaje.textContent = 'No pudimos inscribirle. Revise el correo e inténtelo de nuevo.';
    }
  } catch {
    mensaje.textContent = 'No hay conexión. Inténtelo de nuevo en un momento.';
  } finally {
    if (boton) boton.disabled = false;
  }
});
