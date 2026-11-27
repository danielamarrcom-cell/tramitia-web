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

// La burbuja de la conversación muestra ejemplos que van cambiando (se queda quieta si se pidió reducir el movimiento).
const burbuja = document.querySelector<HTMLElement>('[data-rotar]');
if (burbuja && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let lista: string[] = [];
  try {
    lista = JSON.parse(burbuja.dataset.rotar ?? '[]');
  } catch {
    lista = [];
  }
  let i = 0;
  if (lista.length > 1) {
    setInterval(() => {
      if (document.hidden) return;
      burbuja.classList.add('cambiando');
      setTimeout(() => {
        i = (i + 1) % lista.length;
        burbuja.textContent = `«${lista[i]}»`;
        burbuja.classList.remove('cambiando');
      }, 350);
    }, 4500);
  }
}
