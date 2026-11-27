// Lista de espera de Tramitia Familia: solo correo, nombre y ciudad (opcionales los dos últimos), con autorización.
import { enviar } from './analitica.ts';

const form = document.querySelector<HTMLFormElement>('#lista-espera');
const mensaje = document.querySelector<HTMLElement>('#le-mensaje');
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  if (!datos.get('autoriza')) {
    mensaje.textContent = 'Para inscribirse, marque la casilla de autorización.';
    form.querySelector<HTMLInputElement>('[name="autoriza"]')?.focus();
    return;
  }
  const boton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (boton) boton.disabled = true;
  mensaje.textContent = 'Enviando…';
  try {
    const respuesta = await fetch('/api/lista-espera', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        correo,
        nombre: String(datos.get('nombre') ?? '').trim(),
        ciudad: String(datos.get('ciudad') ?? '').trim(),
        sitio_web: String(datos.get('sitio_web') ?? ''),
        autoriza: true,
        version: form.dataset.version,
      }),
    });
    if (respuesta.ok) {
      form.reset();
      mensaje.textContent = '¡Listo! Quedó inscrito. Le avisaremos cuando Tramitia Familia esté lista.';
      enviar('lista_espera');
    } else if (respuesta.status === 503) {
      mensaje.textContent = 'La lista de espera abrirá muy pronto. Vuelva en unos días.';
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
