// Tamaño de letra elegido por la persona (A+ / A-). Se aplica antes de pintar la página para que no salte.
// Es una preferencia de pantalla: no contiene datos personales.
try {
  var t = localStorage.getItem('tramitia:tamano');
  if (t === '1' || t === '2') document.documentElement.setAttribute('data-tamano', t);
} catch (e) {}
