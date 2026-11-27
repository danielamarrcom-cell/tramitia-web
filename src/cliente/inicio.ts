// Buscador del inicio. Lo que la persona escribe se clasifica AQUÍ, en el navegador, y nunca se envía a ningún lado
// ni se pone en la dirección de la página. Si coincide con un trámite, se lleva como borrador al paso «Cuente qué pasó».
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
    mensaje.textContent = 'Escriba qué le está pasando o elija una de las opciones de abajo.';
    campo.focus();
    return;
  }
  const { flujo, otroTema } = clasificar(texto);
  if (flujo) {
    enviar('clasificar_ok', { f: flujo });
    dejarTraspaso(flujo, { hechos: texto });
    location.href = `/salud/${flujo}/`;
    return;
  }
  enviar('clasificar_no');
  mensaje.textContent = otroTema
    ? `Por ahora Tramitia ayuda con trámites de salud. Pronto incluiremos ${otroTema}. Si su caso es de salud, elija una de las opciones de abajo.`
    : 'No logramos entenderlo bien. Elija la opción que más se parezca a su caso, aquí abajo.';
  document.querySelector<HTMLElement>('#titulo-elegir')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
