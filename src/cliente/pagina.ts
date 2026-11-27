// Comportamiento común a todas las páginas: tamaño de letra, controles de privacidad y conteo anónimo de vistas.
import { activarGuardar, borrarTodo, guardarActivo, limpiarVencidos } from './almacen.ts';
import { registrarVista } from './analitica.ts';

limpiarVencidos();
registrarVista();

// Tamaño de letra (0 normal, 1 grande, 2 muy grande)
const raiz = document.documentElement;
const leerTamano = () => Number(raiz.getAttribute('data-tamano') ?? '0');
const fijarTamano = (n: number) => {
  const valor = Math.max(0, Math.min(2, n));
  if (valor === 0) raiz.removeAttribute('data-tamano');
  else raiz.setAttribute('data-tamano', String(valor));
  try {
    if (valor === 0) localStorage.removeItem('tramitia:tamano');
    else localStorage.setItem('tramitia:tamano', String(valor));
  } catch {
    /* sin almacenamiento: el cambio dura mientras la página esté abierta */
  }
  document.querySelectorAll<HTMLElement>('[data-tamano-estado]').forEach((e) => (e.textContent = ['Letra normal', 'Letra grande', 'Letra muy grande'][valor]));
};
document.querySelectorAll<HTMLButtonElement>('[data-letra]').forEach((b) =>
  b.addEventListener('click', () => fijarTamano(leerTamano() + (b.dataset.letra === 'mas' ? 1 : -1))),
);

// Guardar en este dispositivo / borrar mis datos
const MARCA_BORRADO = 'tramitia:borrado';
document.querySelectorAll<HTMLInputElement>('[data-guardar]').forEach((casilla) => {
  casilla.checked = guardarActivo();
  casilla.addEventListener('change', () => {
    activarGuardar(casilla.checked);
    document.querySelectorAll<HTMLInputElement>('[data-guardar]').forEach((c) => (c.checked = casilla.checked));
    document.querySelectorAll<HTMLElement>('[data-estado-privacidad]').forEach(
      (e) => (e.textContent = casilla.checked ? 'Listo: su caso se guardará en este dispositivo por 30 días.' : 'Listo: su caso ya no se guarda en este dispositivo. Se borrará al cerrar la pestaña.'),
    );
  });
});
document.querySelectorAll<HTMLButtonElement>('[data-borrar]').forEach((boton) =>
  boton.addEventListener('click', () => {
    borrarTodo();
    try {
      sessionStorage.setItem(MARCA_BORRADO, '1');
    } catch {
      /* nada */
    }
    location.reload();
  }),
);
try {
  if (sessionStorage.getItem(MARCA_BORRADO) === '1') {
    sessionStorage.removeItem(MARCA_BORRADO);
    document.querySelectorAll<HTMLElement>('[data-estado-privacidad]').forEach((e) => (e.textContent = 'Listo: se borraron sus datos de este dispositivo.'));
  }
} catch {
  /* nada */
}
