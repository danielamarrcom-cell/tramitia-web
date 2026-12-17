const $ = s => [...document.querySelectorAll(s)];
const RENDER = location.hash === '#render';
if (RENDER) document.body.classList.add('render');
const lienzo = document.getElementById('lienzo'), marco = document.getElementById('marco');
const escenas = $('.sc');
let total = 0;
escenas.forEach(e => { e.ini = total; e.dur = +e.dataset.dur; total += e.dur; });
window.TOTAL = total;

const curva = 'cubic-bezier(.2,.9,.3,1)', rebote = 'cubic-bezier(.2,1.5,.4,1)';
const FX = {
  up:     [[{opacity:0, transform:'translateY(60px)'}, {opacity:1, transform:'none'}], 650, curva],
  pop:    [[{opacity:0, transform:'scale(.5)'}, {opacity:1, transform:'scale(1)'}], 650, rebote],
  slam:   [[{opacity:0, transform:'scale(2.4) rotate(-7deg)'}, {opacity:1, transform:'none'}], 550, rebote],
  izq:    [[{opacity:0, transform:'translateX(-260px)'}, {opacity:1, transform:'none'}], 800, curva],
  der:    [[{opacity:0, transform:'translateX(260px)'}, {opacity:1, transform:'none'}], 800, curva],
  fuera:  [[{opacity:1}, {opacity:0, visibility:'hidden'}], 350, 'ease'],
  tiembla:[[{opacity:0}, {opacity:1, transform:'translateX(-30px) rotate(-3deg)', offset:.2}, {transform:'translateX(30px) rotate(3deg)', offset:.45}, {transform:'translateX(-18px)', offset:.7}, {opacity:1, transform:'none'}], 800, 'ease']
};
const LOOP = {
  flota:  [[{transform:'translate(0,0) scale(1)'}, {transform:'translate(30px,34px) scale(1.1)'}], 3600],
  respira:[[{transform:'translateY(0)'}, {transform:'translateY(-18px)'}], 1700],
  late:   [[{transform:'scale(1)'}, {transform:'scale(1.07)'}], 700]
};
const anims = [];
const nueva = (el, f, o) => { const a = el.animate(f, o); a.pause(); anims.push(a); return a; };
const inicioDe = el => (el.closest('.sc')?.ini ?? 0);

$('[data-fx]').forEach(el => {
  const [f, d, e] = FX[el.dataset.fx];
  nueva(el, f, {delay:(inicioDe(el) + +el.dataset.at) * 1000, duration:d, easing:e, fill: el.dataset.fx === 'fuera' ? 'forwards' : 'both'});
});
$('[data-loop]').forEach((el, i) => {
  const [f, d] = LOOP[el.dataset.loop];
  nueva(el, f, {duration:d, delay:-(i % 5) * 260, iterations:Infinity, direction:'alternate', easing:'ease-in-out'});
});

// Figuras
const forma = '<circle cx="20" cy="12" r="10"/><path d="M4 66V40c0-10 7-15 16-15s16 5 16 15v26h-9V48h-2v18H15V48h-2v18z"/>';
let gid = 0;
$('.gente').forEach(g => {
  g.innerHTML = Array.from({length:+(g.dataset.total || 10)}, () => { const id = 'g' + gid++;
    return `<svg viewBox="0 0 40 68"><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="0"><stop stop-color="${g.dataset.color}"/><stop stop-color="#d5dee8"/></linearGradient><g fill="url(#${id})">${forma}</g></svg>`; }).join('');
  [...g.children].forEach((s, n) => nueva(s, FX.pop[0], {delay:(inicioDe(g) + +g.dataset.at + n * .07) * 1000, duration:500, easing:rebote, fill:'both'}));
});

// Portales que vuelan al centro
$('#junta .juntar span').forEach((s, i, todos) => {
  const vertical = () => document.body.classList.contains('v');
  const ang = i / todos.length * Math.PI * 2;
  s.pos = () => [Math.cos(ang) * (vertical() ? 340 : 680), Math.sin(ang) * (vertical() ? 300 : 190)];
});
let vuelos = [];
function armarVuelos(){
  vuelos.forEach(a => { a.cancel(); anims.splice(anims.indexOf(a), 1); });
  const ini = document.getElementById('junta').ini;
  vuelos = $('#junta .juntar span').map((s, i) => {
    const [x, y] = s.pos();
    const t = (px, py, k, r) => `translate(-50%,-50%) translate(${px}px,${py}px) scale(${k}) rotate(${r}deg)`;
    nuevaV = nueva(s, [{opacity:0, transform:t(x, y, .4, 0)}, {opacity:1, transform:t(x, y, 1, i % 2 ? 5 : -5), offset:.2}, {opacity:1, transform:t(x * 1.06, y * 1.06, 1, i % 2 ? -5 : 5), offset:.68}, {opacity:0, transform:t(0, 0, .2, 0)}],
      {delay:(ini + .5 + i * .04) * 1000, duration:3900 - i * 40, easing:'ease-in-out', fill:'both'});
    return nuevaV;
  });
}
var nuevaV;

// Barrido de color entre escenas
const barrido = document.getElementById('barrido');
escenas.slice(1).forEach(e => nueva(barrido, [{transform:'translateX(-140%) skewX(-14deg)'}, {transform:'translateX(140%) skewX(-14deg)'}], {delay:(e.ini - .4) * 1000, duration:800, easing:'cubic-bezier(.65,0,.35,1)'}));

function ajustar(){
  const w = marco.clientWidth, h = marco.clientHeight;
  const v = !RENDER && w / h < 1.15;
  document.body.classList.toggle('v', v);
  const [cw, ch] = v ? [1080, 1350] : [1920, 1080];
  const k = Math.min(w / cw, h / ch);
  lienzo.style.transform = `translate(${(w - cw * k) / 2}px,${(h - ch * k) / 2}px) scale(${k})`;
  armarVuelos();
}

const coma = (n, d) => n.toFixed(d).replace('.', ',');
function pintar(t){
  anims.forEach(a => a.currentTime = t * 1000);
  escenas.forEach(e => {
    const l = t - e.ini, fin = e.hasAttribute('data-final');
    const dentro = l >= 0 && (l < e.dur || (fin && t >= total - .001));
    e.style.visibility = dentro ? 'visible' : 'hidden';
  });
  $('[data-cuenta]').forEach(c => {
    const p = Math.min(1, Math.max(0, (t - inicioDe(c) - +c.dataset.at) / 1.3));
    c.textContent = coma(+c.dataset.cuenta * (1 - Math.pow(1 - p, 3)), +(c.dataset.dec || 0));
  });
  $('.gente').forEach(g => {
    const l = t - inicioDe(g) - +g.dataset.at;
    let n = +g.dataset.llena * Math.min(1, Math.max(0, (l - .6) / 1.2));
    g.querySelectorAll('linearGradient').forEach((gr, i) => { const f = Math.min(1, Math.max(0, n - i)); gr.children[0].setAttribute('offset', f); gr.children[1].setAttribute('offset', f); });
  });
  const ad = document.getElementById('adivina'), revelado = t - ad.ini >= 4.2;
  const buena = ad.querySelector('[data-buena]');
  buena.style.cssText = revelado ? 'background:linear-gradient(135deg,#23a3d8,#0a7d69);color:#fff;border-color:transparent;transform:scale(1.12)' : '';
  if (RENDER) document.getElementById('pista').textContent = 'Piense su respuesta';
  document.getElementById('avance').style.width = (t / total * 100) + '%';
  const actual = [...escenas].filter(e => t >= e.ini).length - 1;
  const caps = $('[data-cap]');
  const activo = caps.filter(b => +b.dataset.cap <= actual).pop();
  caps.forEach(b => b.setAttribute('aria-current', String(b === activo)));
}

let t = 0, andando = false, antes = 0, espera = 0, cuadro = 0;
const hechas = new Set();
const play = document.getElementById('play'), portada = document.getElementById('portada');
const centro = document.getElementById('centro'), linea = document.getElementById('linea'), reloj = document.getElementById('tiempo');
linea.max = total;
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function marcar(){
  linea.value = t; linea.style.setProperty('--hecho', (t / total * 100) + '%');
  linea.setAttribute('aria-valuetext', mmss(t) + ' de ' + mmss(total));
  reloj.textContent = mmss(t) + ' / ' + mmss(total);
}
function estado(si){ andando = si; cancelAnimationFrame(cuadro);
  play.textContent = si ? '❚❚' : t >= total ? '↻' : '▶';
  play.setAttribute('aria-label', si ? 'Pausar' : t >= total ? 'Ver de nuevo' : 'Reproducir');
  centro.hidden = si || portada.style.display !== 'none';
  centro.textContent = t >= total ? '↻' : '▶'; if (si) { antes = 0; cuadro = requestAnimationFrame(paso); } }
function paso(ahora){
  if (!andando) return;
  const dt = antes ? Math.min(.1, (ahora - antes) / 1000) : 0; antes = ahora;
  // En las dos preguntas el video espera un toque; si nadie toca, sigue solo.
  const p = escenas.find(e => e.dataset.pausa && !hechas.has(e) && t >= e.ini + +e.dataset.pausa && t < e.ini + +e.dataset.pausa + .5);
  if (p) { espera += dt; if (espera > 6) { hechas.add(p); espera = 0; } }
  else t = Math.min(total, t + dt);
  pintar(t); marcar();
  if (t >= total) return estado(false);
  cuadro = requestAnimationFrame(paso);
}
function irA(s){ portada.style.display = 'none'; t = s; espera = 0; escenas.forEach(e => { if (e.ini + +(e.dataset.pausa || 0) >= s) hechas.delete(e); }); if (s <= document.getElementById('adivina').ini) $('[data-res]').forEach(b => b.classList.remove('mio')); pintar(t); marcar(); if (!andando) estado(false); }
function empezar(){ const desdeCero = t >= total || portada.style.display !== 'none'; portada.style.display = 'none'; if (desdeCero) irA(0); estado(true); }
portada.addEventListener('click', empezar);
play.addEventListener('click', () => andando ? estado(false) : empezar());
$('[data-cap]').forEach(b => b.addEventListener('click', () => { irA(escenas[+b.dataset.cap].ini + .01); if (!andando) estado(true); }));
centro.addEventListener('click', empezar);
document.getElementById('reinicio').addEventListener('click', () => { irA(0); if (!andando) estado(true); });
let seguia = null;
linea.addEventListener('input', () => { if (seguia === null) { seguia = andando; if (andando) estado(false); } irA(+linea.value); });
linea.addEventListener('change', () => { if (seguia) estado(true); seguia = null; });
const grande = document.getElementById('grande');
if (!document.fullscreenEnabled) grande.hidden = true;
grande.addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && e.key === ' ') return;
  if (e.key === ' ' || e.key === 'k') { e.preventDefault(); andando ? estado(false) : empezar(); }
  else if (e.target !== linea && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); irA(Math.min(total, Math.max(0, t + (e.key === 'ArrowRight' ? 5 : -5)))); }
});
// Si el video sale de la pantalla, se pausa.
new IntersectionObserver(es => { if (es[0].intersectionRatio < .25 && andando) estado(false); }, {threshold:[0, .25]}).observe(marco);
function seguir(escena){
  const e = document.getElementById(escena);
  hechas.add(e); espera = 0;
  t = Math.max(t, e.ini + +e.dataset.sigue);
  if (!andando) estado(true); else pintar(t);
}
$('[data-res]').forEach(b => b.addEventListener('click', () => {
  $('[data-res]').forEach(x => x.classList.toggle('mio', x === b));
  document.getElementById('pista').textContent = b.hasAttribute('data-buena') ? '¡Muy bien!' : 'Son más de los que parece';
  seguir('adivina');
}));
document.getElementById('boton').addEventListener('click', () => seguir('junta'));
lienzo.addEventListener('click', ev => { if (!ev.target.closest('button')) andando ? estado(false) : empezar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && andando) estado(false); });

const POSTER = 6;
window.ir = s => { t = s; pintar(s); };
addEventListener('resize', () => { ajustar(); pintar(t); });
document.fonts.ready.then(() => { ajustar(); t = RENDER ? 0 : POSTER; pintar(t); if (!RENDER) { t = 0; marcar(); t = POSTER; } window.LISTO = true; });
