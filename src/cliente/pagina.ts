// Comportamiento común a todas las páginas: tamaño de letra («Aa»), controles de privacidad y conteo anónimo de vistas.
import { activarGuardar, borrarTodo, guardarActivo, limpiarVencidos } from './almacen.ts';
import { registrarVista } from './analitica.ts';

limpiarVencidos();
registrarVista();

// Tamaño de letra (0 normal, 1 grande, 2 muy grande), elegido en el panel «Aa» del encabezado.
const raiz = document.documentElement;
const leerTamano = () => Number(raiz.getAttribute('data-tamano') ?? '0');
const marcarTamano = (valor: number) =>
  document.querySelectorAll<HTMLButtonElement>('[data-tamano-opcion]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.tamanoOpcion) === valor)));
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
  marcarTamano(valor);
  document.querySelectorAll<HTMLElement>('[data-tamano-estado]').forEach((e) => (e.textContent = ['Letra normal', 'Letra grande', 'Letra muy grande'][valor]));
};
marcarTamano(leerTamano());
document.querySelectorAll<HTMLButtonElement>('[data-tamano-opcion]').forEach((b) =>
  b.addEventListener('click', () => fijarTamano(Number(b.dataset.tamanoOpcion))),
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

// Encabezado: transparente arriba, blanco con sombra al bajar.
const encabezado = document.querySelector<HTMLElement>('[data-encabezado]');
if (encabezado) {
  const actualizar = () => encabezado.classList.toggle('encabezado--desplazado', window.scrollY > 8);
  actualizar();
  window.addEventListener('scroll', actualizar, { passive: true });
}

// Menú en celular: botón «Menú» que abre y cierra la navegación.
const botonMenu = document.querySelector<HTMLButtonElement>('[data-menu-boton]');
const cerrarMenu = () => {
  botonMenu?.setAttribute('aria-expanded', 'false');
  encabezado?.classList.remove('encabezado--abierto');
};
botonMenu?.addEventListener('click', () => {
  const abrir = botonMenu.getAttribute('aria-expanded') !== 'true';
  botonMenu.setAttribute('aria-expanded', String(abrir));
  encabezado?.classList.toggle('encabezado--abierto', abrir);
  if (abrir) document.querySelector<HTMLAnchorElement>('[data-menu] a')?.focus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && botonMenu?.getAttribute('aria-expanded') === 'true') {
    cerrarMenu();
    botonMenu.focus();
  }
});
document.querySelectorAll<HTMLAnchorElement>('[data-menu] a').forEach((a) => a.addEventListener('click', cerrarMenu));

// Aparición suave de las secciones al llegar a ellas (solo si no se pidió reducir el movimiento).
const aparecer = document.querySelectorAll<HTMLElement>('[data-aparecer]');
if (aparecer.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observador = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observador.unobserve(e.target);
      }
    }),
    { rootMargin: '0px 0px -8% 0px' },
  );
  aparecer.forEach((el) => observador.observe(el));
} else {
  aparecer.forEach((el) => el.classList.add('visible'));
}

// Menú desplegable «Trámites»: se abre con clic o teclado y se cierra con Escape o al hacer clic afuera.
document.querySelectorAll<HTMLButtonElement>('[data-desplegable]').forEach((boton) => {
  const contenedor = boton.parentElement;
  const cerrar = () => boton.setAttribute('aria-expanded', 'false');
  boton.addEventListener('click', () => boton.setAttribute('aria-expanded', String(boton.getAttribute('aria-expanded') !== 'true')));
  document.addEventListener('click', (e) => {
    if (contenedor && !contenedor.contains(e.target as Node)) cerrar();
  });
  contenedor?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && boton.getAttribute('aria-expanded') === 'true') {
      cerrar();
      boton.focus();
      e.stopPropagation();
    }
  });
});

// Luces que siguen al cursor (hero y pie de página). La zona [data-luz-zona] recibe --x y --y; la capa [data-luz]
// se mueve sola despacio cuando no hay cursor. Solo con mouse y si no se pidió reducir el movimiento.
// Es solo decoración: no se guarda ni se envía nada.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLElement>('[data-luz-zona]').forEach((zona) => {
    const capa = zona.querySelector<HTMLElement>('[data-luz]');
    if (!capa) return;
    let x = 50;
    let y = 30;
    let destinoX = 50;
    let destinoY = 30;
    let cuadro = 0;
    const fijar = () => {
      zona.style.setProperty('--x', `${x.toFixed(2)}%`);
      zona.style.setProperty('--y', `${y.toFixed(2)}%`);
    };
    const pintar = () => {
      x += (destinoX - x) * 0.1;
      y += (destinoY - y) * 0.1;
      fijar();
      cuadro = Math.abs(destinoX - x) + Math.abs(destinoY - y) > 0.1 ? requestAnimationFrame(pintar) : 0;
    };
    zona.addEventListener('pointermove', (e) => {
      const r = zona.getBoundingClientRect();
      destinoX = ((e.clientX - r.left) / r.width) * 100;
      destinoY = ((e.clientY - r.top) / r.height) * 100;
      if (!zona.classList.contains('luz-activa')) {
        // Arranca desde donde iba la luz que se movía sola, sin saltos
        const actual = getComputedStyle(capa);
        x = parseFloat(actual.getPropertyValue('--x')) || 50;
        y = parseFloat(actual.getPropertyValue('--y')) || 30;
        fijar();
        zona.classList.add('luz-activa');
      }
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    });
    zona.addEventListener('pointerleave', () => {
      cancelAnimationFrame(cuadro);
      cuadro = 0;
      zona.classList.remove('luz-activa');
      zona.style.removeProperty('--x');
      zona.style.removeProperty('--y');
    });
  });
}
