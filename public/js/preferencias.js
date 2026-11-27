// Se carga en <head> antes de pintar la página:
// - Marca que hay JavaScript (para las animaciones de aparición).
// - Aplica el tamaño de letra elegido por la persona (A+ / A-). Es una preferencia de pantalla, sin datos personales.
document.documentElement.classList.add('js');
try {
  var t = localStorage.getItem('tramitia:tamano');
  if (t === '1' || t === '2') document.documentElement.setAttribute('data-tamano', t);
} catch (e) {}
