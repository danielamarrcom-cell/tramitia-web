// Motor del asistente: una pregunta por pantalla, con «Atrás» siempre disponible.
// Privacidad:
// - Todo lo que la persona escribe se queda en este navegador (ver almacen.ts). No hay fetch con respuestas.
// - Nada del caso va en la dirección de la página.
// - Todo texto se inserta con textContent (nunca innerHTML), así nada de lo escrito se interpreta como código.

import type { Item, Paso, Plazo, Respuestas, Resultado, Flujo, Bloque } from '../tramites/tipos.ts';
import { flujoPorId } from '../tramites/salud/index.ts';
import { fechaLarga, hoyColombia } from '../lib/festivos.ts';
import { borrarCaso, dejarTraspaso, guardarCaso, leerCaso, tomarTraspaso } from './almacen.ts';
import { enviar } from './analitica.ts';

type Hijo = Node | string | null | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, atributos: Record<string, string | boolean | undefined> = {}, ...hijos: Hijo[]): HTMLElementTagNameMap[K] {
  const nodo = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === undefined || v === false) continue;
    if (k === 'texto') nodo.textContent = String(v);
    else nodo.setAttribute(k, v === true ? '' : v);
  }
  for (const h of hijos) if (h) nodo.append(h);
  return nodo;
}

const texto = (t: string | ((r: Respuestas) => string) | undefined, r: Respuestas) => (typeof t === 'function' ? t(r) : t ?? '');

function iniciar(contenedor: HTMLElement) {
  const id = contenedor.dataset.flujo ?? '';
  const flujo = flujoPorId(id);
  if (!flujo) return;

  let r: Respuestas = {};
  let pasoActual: string | null = null;
  let inicioEnviado = false;
  let aviso: string | null = null;

  const traspaso = tomarTraspaso(flujo.id);
  const guardado = leerCaso(flujo.id);
  if (traspaso) {
    r = { ...traspaso };
    aviso = 'Trajimos lo que ya había escrito en el paso anterior. Revíselo y cámbielo si hace falta.';
  } else if (guardado) {
    r = guardado.r;
    pasoActual = guardado.paso;
    aviso = 'Seguimos donde iba. Si prefiere, puede empezar de nuevo.';
  }

  const visibles = () => flujo.pasos.filter((p) => !p.si || p.si(r));
  // No se guarda nada hasta que la persona haya respondido algo.
  const persistir = () => (Object.keys(r).length ? guardarCaso(flujo.id, { r, paso: pasoActual }) : borrarCaso(flujo.id));

  const enfocar = (nodo: HTMLElement | null) => {
    if (!nodo) return;
    nodo.focus({ preventScroll: true });
    contenedor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  function pintar(nodo: HTMLElement) {
    contenedor.replaceChildren(nodo);
    // Al abrir la página no se mueve nada: la persona ve primero el título. Solo al avanzar se lleva la vista a la pregunta.
    if (yaPintado) enfocar(nodo.querySelector<HTMLElement>('[data-foco]'));
    yaPintado = true;
  }
  let yaPintado = false;

  function barraAviso(): HTMLElement | null {
    if (!aviso) return null;
    const caja = el('div', { class: 'caja caja--info aviso-asistente' }, el('p', { texto: aviso }));
    const reiniciar = el('button', { type: 'button', class: 'boton boton--texto', texto: 'Empezar de nuevo' });
    reiniciar.addEventListener('click', empezarDeNuevo);
    caja.append(reiniciar);
    aviso = null;
    return caja;
  }

  function empezarDeNuevo() {
    borrarCaso(flujo!.id);
    r = {};
    pasoActual = null;
    mostrarPaso(visibles()[0]);
  }

  // ── Pasos ──
  function mostrarPaso(paso: Paso) {
    pasoActual = paso.id;
    persistir();
    const lista = visibles();
    const indice = lista.findIndex((p) => p.id === paso.id);
    const total = lista.length;
    const idPregunta = `pregunta-${paso.id}`;
    const idAyuda = `ayuda-${paso.id}`;
    const ayuda = texto(paso.ayuda, r);
    const error = el('p', { class: 'error-campo', role: 'alert', hidden: true });

    const cuerpo = el('form', { class: 'paso', novalidate: true, 'aria-labelledby': idPregunta });
    const progreso = el('div', { class: 'progreso' },
      el('p', { class: 'progreso__texto', texto: `Paso ${indice + 1} de ${total}` }),
      el('div', { class: 'progreso__barra', 'aria-hidden': 'true' }, el('span', { style: undefined })),
    );
    (progreso.querySelector('.progreso__barra span') as HTMLElement).style.width = `${Math.round(((indice + 1) / total) * 100)}%`;
    cuerpo.append(progreso);
    // La pregunta se muestra como un mensaje de Tramitia (avatar + globo).
    const globo = el('div', { class: 'bot__globo' }, el('h2', { id: idPregunta, tabindex: '-1', 'data-foco': true, texto: texto(paso.pregunta, r) }));
    if (ayuda) globo.append(el('p', { id: idAyuda, class: 'ayuda', texto: ayuda }));
    const avatar = el('span', { class: 'avatar', 'aria-hidden': 'true' }, el('img', { src: '/marca/icono-192.png', width: '52', height: '52', alt: '' }));
    cuerpo.append(el('div', { class: 'bot' }, avatar, globo));

    let leer: () => string | Record<string, string> | null = () => null;

    if (paso.tipo === 'opciones') {
      const grupo = el('div', { class: 'opciones', role: 'radiogroup', 'aria-labelledby': idPregunta });
      paso.opciones.forEach((o, i) => {
        const idOpcion = `${paso.id}-${i}`;
        const input = el('input', { type: 'radio', name: paso.id, id: idOpcion, value: o.valor });
        if (r[paso.id] === o.valor) input.checked = true;
        const etiqueta = el('label', { for: idOpcion }, el('span', {}, texto(o.texto, r), o.nota ? el('span', { class: 'opcion__nota', texto: o.nota }) : null));
        grupo.append(el('div', { class: 'opcion' }, input, etiqueta));
      });
      cuerpo.append(grupo);
      leer = () => (cuerpo.querySelector<HTMLInputElement>(`input[name="${paso.id}"]:checked`)?.value ?? null);
    }

    if (paso.tipo === 'texto') {
      const campoId = `campo-${paso.id}`;
      const valor = r[paso.id] ?? paso.sugerencia?.(r) ?? '';
      const control = paso.corto
        ? el('input', { type: 'text', id: campoId, autocomplete: 'off', maxlength: '300', 'aria-labelledby': idPregunta, 'aria-describedby': ayuda ? idAyuda : undefined })
        : el('textarea', { id: campoId, autocomplete: 'off', maxlength: '3000', rows: '6', 'aria-labelledby': idPregunta, 'aria-describedby': ayuda ? idAyuda : undefined });
      control.value = valor;
      if (paso.ejemplo) cuerpo.append(el('p', { class: 'ejemplo', texto: paso.ejemplo }));
      cuerpo.append(control);
      if (paso.opcional) cuerpo.append(el('p', { class: 'ayuda', texto: 'Este dato es opcional.' }));
      leer = () => control.value.trim();
    }

    if (paso.tipo === 'fecha') {
      const control = el('input', { type: 'date', id: `campo-${paso.id}`, max: hoyColombia(), autocomplete: 'off', 'aria-labelledby': idPregunta });
      control.value = r[paso.id] ?? '';
      cuerpo.append(control);
      leer = () => control.value;
    }

    if (paso.tipo === 'datos') {
      const grupo = el('div', { class: 'datos' });
      for (const campo of paso.campos) {
        if (campo.si && !campo.si(r)) continue;
        const campoId = `campo-${campo.id}`;
        const input = el('input', { type: campo.tipo ?? 'text', id: campoId, name: campo.id, autocomplete: 'off', maxlength: '200' });
        input.value = r[campo.id] ?? '';
        grupo.append(el('div', { class: 'campo' }, el('label', { for: campoId, texto: texto(campo.etiqueta, r) }), input));
      }
      cuerpo.append(grupo);
      leer = () => {
        const valores: Record<string, string> = {};
        grupo.querySelectorAll<HTMLInputElement>('input').forEach((i) => (valores[i.name] = i.value.trim()));
        return valores;
      };
    }

    cuerpo.append(error);
    const botones = el('div', { class: 'botones' });
    const siguiente = el('button', { type: 'submit', class: 'boton', 'data-accion': 'continuar', texto: indice === total - 1 ? 'Ver resultado' : 'Continuar' });
    botones.append(siguiente);
    if (paso.tipo === 'fecha' && paso.opcional) {
      const omitir = el('button', { type: 'button', class: 'boton boton--secundario', 'data-accion': 'omitir', texto: 'No la recuerdo' });
      omitir.addEventListener('click', () => avanzar(paso, ''));
      botones.append(omitir);
    }
    if (indice > 0) {
      const atras = el('button', { type: 'button', class: 'boton boton--texto', 'data-accion': 'atras', texto: '← Atrás' });
      atras.addEventListener('click', () => mostrarPaso(lista[indice - 1]));
      botones.append(atras);
    }
    cuerpo.append(botones);

    cuerpo.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const valor = leer();
      const requerido = paso.tipo === 'opciones' || (paso.tipo === 'texto' && !paso.opcional) || (paso.tipo === 'fecha' && !paso.opcional);
      if (requerido && (valor === null || valor === '')) {
        error.textContent = paso.tipo === 'opciones' ? 'Elija una opción para seguir.' : 'Escriba una respuesta para seguir.';
        error.hidden = false;
        cuerpo.querySelector<HTMLElement>('input, textarea')?.focus();
        return;
      }
      avanzar(paso, valor);
    });

    const contenedorPaso = el('div', {});
    const barra = barraAviso();
    if (barra) contenedorPaso.append(barra);
    contenedorPaso.append(cuerpo);
    pintar(contenedorPaso);
  }

  function avanzar(paso: Paso, valor: string | Record<string, string> | null) {
    if (valor !== null && typeof valor === 'object') Object.assign(r, valor);
    else r[paso.id] = valor ?? '';
    if (!inicioEnviado) {
      inicioEnviado = true;
      enviar('flujo_inicio', { f: flujo!.id });
    }
    const lista = visibles();
    const indice = lista.findIndex((p) => p.id === paso.id);
    const proximo = lista[indice + 1];
    if (proximo) mostrarPaso(proximo);
    else mostrarResultado();
  }

  // ── Resultado ──
  function lista(items: Item[], numerada = false) {
    const ul = el(numerada ? 'ol' : 'ul', { class: 'lista-resultado' });
    for (const item of items) {
      if (typeof item === 'string') {
        ul.append(el('li', { texto: item }));
        continue;
      }
      const li = el('li', {}, el('span', { texto: item.texto }));
      if (item.enlace) {
        li.append(' ', el('a', { href: item.enlace.href, target: '_blank', rel: 'noopener noreferrer', class: 'enlace-externo' }, item.enlace.texto, el('span', { class: 'sr', texto: ' (se abre en otra pestaña)' })));
      }
      if (item.fuente) li.append(el('span', { class: 'fuente', texto: `Norma: ${item.fuente}` }));
      ul.append(li);
    }
    return ul;
  }

  function hoja(bloques: Bloque[]) {
    const contenedorHoja = el('div', { class: 'hoja', role: 'document', 'aria-label': 'Vista previa del documento' });
    for (const b of bloques) {
      if (b.t === 'linea') contenedorHoja.append(el('p', { class: 'hoja__linea', texto: b.texto }));
      else if (b.t === 'p') contenedorHoja.append(el('p', { texto: b.texto }));
      else if (b.t === 'titulo') contenedorHoja.append(el('h4', { texto: b.texto }));
      else if (b.t === 'lista') {
        const ol = el('ol');
        for (const it of b.items) ol.append(el('li', { texto: it }));
        contenedorHoja.append(ol);
      } else if (b.t === 'espacio') contenedorHoja.append(el('div', { class: 'hoja__espacio' }));
      else if (b.t === 'firma') for (const l of b.lineas) contenedorHoja.append(el('p', { class: 'hoja__linea', texto: l || ' ' }));
    }
    return contenedorHoja;
  }

  function plazo(p: Plazo) {
    const caja = el('div', { class: 'caja caja--aviso plazo' }, el('h3', { class: 'caja__titulo', texto: p.titulo }));
    const salida = el('p', { class: 'plazo__resultado', 'aria-live': 'polite' });
    const calcular = (iso: string) => {
      salida.textContent = iso ? p.explicar(fechaLarga(p.calcular(iso))) : '';
    };
    const fecha = p.desde ? r[p.desde] : '';
    if (fecha) {
      calcular(fecha);
      caja.append(salida);
    } else {
      const idCampo = `plazo-${Math.random().toString(36).slice(2, 8)}`;
      const input = el('input', { type: 'date', id: idCampo, autocomplete: 'off' });
      input.addEventListener('change', () => calcular(input.value));
      caja.append(el('div', { class: 'campo' }, el('label', { for: idCampo, texto: p.preguntaFecha }), input), salida);
    }
    caja.append(el('p', { class: 'fuente', texto: `Norma: ${p.fuente}` }));
    return caja;
  }

  function mostrarResultado() {
    r._hoy = hoyColombia();
    pasoActual = null;
    persistir();
    enviar('flujo_fin', { f: flujo!.id });
    const res: Resultado = flujo!.resultado(r);
    const nodo = el('div', { class: 'resultado' });
    nodo.append(el('h2', { tabindex: '-1', 'data-foco': true, texto: res.titulo }));
    if (res.intro) nodo.append(el('p', { class: 'resultado__intro', texto: res.intro }));

    if (res.documento) {
      const doc = res.documento;
      const acciones = el('div', { class: 'botones no-imprimir' });
      const pdf = el('button', { type: 'button', class: 'boton', 'data-accion': 'pdf', texto: 'Descargar PDF' });
      pdf.addEventListener('click', async () => {
        pdf.disabled = true;
        pdf.textContent = 'Preparando el PDF…';
        try {
          const { descargarPdf } = await import('./pdf.ts');
          await descargarPdf(doc);
          enviar('pdf', { f: flujo!.id });
        } finally {
          pdf.disabled = false;
          pdf.textContent = 'Descargar PDF';
        }
      });
      const imprimir = el('button', { type: 'button', class: 'boton boton--secundario', 'data-accion': 'imprimir', texto: 'Imprimir' });
      imprimir.addEventListener('click', () => {
        document.body.classList.add('imprimir-documento');
        enviar('imprimir', { f: flujo!.id });
        window.print();
      });
      const editar = el('button', { type: 'button', class: 'boton boton--texto', texto: 'Cambiar mis respuestas' });
      editar.addEventListener('click', () => mostrarPaso(visibles()[0]));
      acciones.append(pdf, imprimir, editar);
      nodo.append(el('h3', { class: 'no-imprimir', texto: doc.titulo }), hoja(doc.bloques), acciones);
      nodo.append(el('p', { class: 'caja caja--info no-imprimir', texto: 'Revise el documento antes de presentarlo. Tramitia no es un abogado ni presta asesoría jurídica: le ayuda a organizar su información.' }));
    }

    if (res.copiar) {
      const idCopia = 'texto-para-copiar';
      const area = el('textarea', { id: idCopia, class: 'copiar', readonly: true, rows: '10' });
      area.value = res.copiar.texto;
      const boton = el('button', { type: 'button', class: 'boton', 'data-accion': 'copiar', texto: 'Copiar el texto' });
      const estado = el('p', { class: 'ayuda', role: 'status' });
      boton.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(area.value);
        } catch {
          area.select();
          document.execCommand('copy');
        }
        estado.textContent = 'Texto copiado. Ahora péguelo en el formulario.';
        enviar('copiar', { f: flujo!.id });
      });
      nodo.append(el('h3', { texto: res.copiar.titulo }), el('p', { class: 'ayuda', texto: res.copiar.ayuda }), el('label', { for: idCopia, class: 'sr', texto: res.copiar.titulo }), area, el('div', { class: 'botones' }, boton), estado);
    }

    for (const p of res.plazos ?? []) nodo.append(plazo(p));

    for (const s of res.secciones) {
      const seccion = el('section', { class: s.tono ? `caja caja--${s.tono}` : 'seccion-resultado' });
      seccion.append(el('h3', { texto: s.titulo }), lista(s.items, s.numerada));
      nodo.append(seccion);
    }

    if (res.siguientes?.length) {
      const sig = el('section', { class: 'siguientes no-imprimir' }, el('h3', { texto: '¿Qué sigue?' }));
      for (const s of res.siguientes) {
        const boton = el('button', { type: 'button', class: 'boton', 'data-accion': 'siguiente', texto: s.texto });
        boton.addEventListener('click', () => {
          if (s.traspaso) dejarTraspaso(s.flujo, s.traspaso(r));
          enviar('siguiente', { f: s.flujo });
          location.href = `/salud/${s.flujo}/`;
        });
        sig.append(el('div', { class: 'siguiente' }, el('p', { texto: s.explicacion }), boton));
      }
      nodo.append(sig);
    }

    const util = el('section', { class: 'util no-imprimir', 'aria-labelledby': 'util-titulo' }, el('h3', { id: 'util-titulo', texto: '¿Le sirvió esta guía?' }));
    const gracias = el('p', { role: 'status', class: 'ayuda' });
    const fila = el('div', { class: 'botones' });
    for (const [valor, etiqueta] of [['si', 'Sí'], ['no', 'No']] as const) {
      const b = el('button', { type: 'button', class: 'boton boton--secundario', 'data-accion': `util-${valor}`, texto: etiqueta });
      b.addEventListener('click', () => {
        enviar(valor === 'si' ? 'util_si' : 'util_no', { f: flujo!.id });
        fila.remove();
        gracias.textContent = valor === 'si' ? '¡Gracias! Nos alegra haberle ayudado.' : 'Gracias por decirnos. Vamos a mejorar esta guía.';
      });
      fila.append(b);
    }
    util.append(fila, gracias);
    nodo.append(util);

    const otra = el('div', { class: 'botones no-imprimir' });
    const nuevo = el('button', { type: 'button', class: 'boton boton--texto', texto: 'Empezar de nuevo (borra este caso)' });
    nuevo.addEventListener('click', empezarDeNuevo);
    otra.append(nuevo);
    nodo.append(otra);

    pintar(nodo);
  }

  window.addEventListener('afterprint', () => document.body.classList.remove('imprimir-documento'));

  // Arranque
  const lista0 = visibles();
  if (pasoActual === null && guardado && !traspaso && guardado.paso === null && Object.keys(r).length) {
    mostrarResultado();
    return;
  }
  const inicial = lista0.find((p) => p.id === pasoActual) ?? lista0[0];
  mostrarPaso(inicial);
}

document.querySelectorAll<HTMLElement>('[data-flujo]').forEach((c) => {
  c.querySelector('.sin-js')?.remove();
  iniciar(c);
});

export type { Flujo };
