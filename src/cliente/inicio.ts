// Buscador de los hero. Lo que la persona escribe se clasifica AQUÍ, en el navegador, y nunca se envía a ningún lado
// ni se pone en la dirección de la página.
// - Si es de salud: va al trámite y lleva el texto como borrador del paso «Cuente qué pasó» (solo en este dispositivo).
// - Si es de otra categoría: va a la landing de esa categoría («Próximamente»). El texto NO se lleva.
import { clasificar } from '../lib/clasificador.ts';
import { dejarTraspaso } from './almacen.ts';
import { enviar } from './analitica.ts';

const form = document.querySelector<HTMLFormElement>('#buscador');
const campo = document.querySelector<HTMLTextAreaElement>('#que-necesita');
const mensaje = document.querySelector<HTMLElement>('#buscador-mensaje');

form?.addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (!campo || !mensaje) return;
  const texto = campo.value.trim();
  if (!texto) {
    mensaje.textContent = 'Escriba qué le está pasando o toque uno de los ejemplos.';
    campo.focus();
    return;
  }
  const { flujo, categoria } = clasificar(texto);
  if (flujo) {
    enviar('clasificar_ok', { f: flujo });
    dejarTraspaso(flujo, { hechos: texto });
    location.href = `/salud/${flujo}/`;
    return;
  }
  if (categoria) {
    enviar('clasificar_ok', { f: categoria });
    location.href = `/${categoria}/`;
    return;
  }
  enviar('clasificar_no');
  mensaje.textContent = 'No logramos entenderlo bien. Pruebe con otras palabras o elija el trámite en la lista de abajo.';
});

// Ejemplos: al tocar uno, se escribe en el cuadro y se busca el camino.
document.querySelectorAll<HTMLButtonElement>('[data-ejemplo]').forEach((boton) =>
  boton.addEventListener('click', () => {
    if (!campo || !form) return;
    campo.value = boton.dataset.ejemplo ?? '';
    form.requestSubmit();
  }),
);

// «Hablar con Tramitia» (encabezado y botones) lleva a #hablar: el cursor queda listo en el cuadro para escribir.
const enfocarCuadro = () => {
  if (location.hash === '#hablar') campo?.focus({ preventScroll: true });
};
// Al llegar desde otra página, el navegador termina de ubicar #hablar después de cargar: se enfoca al final.
if (document.readyState === 'complete') setTimeout(enfocarCuadro, 60);
else window.addEventListener('load', () => setTimeout(enfocarCuadro, 60), { once: true });
window.addEventListener('hashchange', enfocarCuadro);
document.querySelectorAll<HTMLAnchorElement>('a[href$="#hablar"]').forEach((a) =>
  a.addEventListener('click', () => {
    if (a.pathname === location.pathname) setTimeout(() => campo?.focus({ preventScroll: true }), 0);
  }),
);

