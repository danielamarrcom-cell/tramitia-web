// Plantilla de reels guiada por datos: lee planning.json, voz/NN.json (tramos) y tiempos/NN.json (dónde empieza cada tramo en el audio).
// Uso: video/index.html?n=7[&render][&safe][&t=12]
import { ICONOS } from '../scripts/iconos.mjs';

const params = new URLSearchParams(location.search);
const N = Number(params.get('n') || 2);
const LEAD = 0.4;                       // el audio empieza 0,4 s después de iniciar el video
const j = async (u) => { const r = await fetch(u); return r.ok ? r.json() : null; };
const plan = (await j('../datos/planning.json')).reels.find((r) => r.n === N);
const voz = await j(`../datos/voz/${String(N).padStart(2, '0')}.json`);
let tiempos = await j(`../datos/tiempos/${String(N).padStart(2, '0')}.json`);
const tr = voz.tramos;

/* ── Tiempos de cada tramo: reales si hay alineación, estimados por sílabas si no ── */
if (!tiempos) {
  const sil = (s) => (s.toLowerCase().match(/[aeiouáéíóúü]+/g) || []).length + 1;
  const tot = tr.reduce((a, t) => a + sil(t.voz), 0); let c = 0; const est = [];
  for (const t of tr) { const a = c / tot * 66; c += sil(t.voz); est.push([a, c / tot * 66 - 0.3]); }
  tiempos = { tramos: est, dur: 66 };
}
const ini = tiempos.tramos.map((t) => (t ? t[0] : 0) + LEAD), fin = tiempos.tramos.map((t) => (t ? t[1] : 0) + LEAD);
const TOTAL = Math.round(Math.max(62.5, fin[fin.length - 1] + 4.5) * 10) / 10;
const B = ini.map((s, i) => (i === 0 ? 0 : Math.max(0.5, s - 0.25)));   // inicio de cada escena
B.push(TOTAL);

/* ── Utilidades ── */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f2 = (x) => x.toFixed(2);
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const quitaPrefijo = (s) => mayus(s.replace(/^(Primero|Segundo|Tercero|Cuarto|Quinto|Y quinto|Y lo mejor|Paso (?:uno|dos|tres)|Regla (?:uno|dos|tres|cuatro)|Uno|Y ojo|Ojo)\s*:\s*/i, ''));
const NORMA = /(Resolución|Decreto-ley|Decreto|Ley) (\d+) de (\d{4})(?:, (?:en su )?artículo (\d+))?/;
const normaChip = (s) => { const m = s.match(NORMA); return m ? `§ ${m[1]} ${m[2]}/${m[3]}${m[4] ? ' · art. ' + m[4] : ''}` : null; };
const sinNorma = (s) => {
  const fr = s.split(/(?<=[.!?])\s+/); const resto = fr.filter((x) => !(NORMA.test(x) && /^(Lo dice|Así lo|Lo establece|Todo esto lo fija|Esto lo dice)/i.test(x)));
  let t = (resto.length ? resto : fr).join(' ');
  return t.replace(/\s*(Lo dice|Así lo establece) (?:la|el) [^.]*\.$/i, '').trim();
};
const PAL = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, diez: 10, veinte: 20 };
function stat(texto) {
  let t = texto.replace(NORMA, ' ').replace(/Circular Externa[^.,]*/gi, ' ').replace(/artículos? [\d, y]+/gi, ' ');
  let m = t.match(/(\d[\d.,]*)\s?(%|días hábiles|días|horas corridas|horas|meses|años|salarios mínimos)/i);
  if (m) return { v: m[1], u: m[2].replace(/^%$/, '%') };
  m = t.match(/\b(un|una|dos|tres|cuatro|cinco|seis|diez|veinte)\s+(días hábiles|días|horas|meses|años)/i);
  if (m) return { v: String(PAL[m[1].toLowerCase()]), u: m[2] };
  m = t.match(/\b(\d{1,3}(?:\.\d{3})+)\b/);
  if (m) return { v: m[1], u: '' };
  return null;
}
const resalta = (s) => s
  .replace(/(\d[\d.,]*(?: ?%| días hábiles| días| horas corridas| horas| meses| años)?)/g, '**$1**')
  .replace(/\b(no necesitas abogado|sin abogado|no te toca a ti|no es un trámite tuyo|máximo)\b/gi, '**$1**');

/* ── Armado de escenas ── */
const ESC = [];       // html de cada escena
const ic = (k, cls = '') => `<div class="circulo ${cls}"><div class="bob"><svg viewBox="0 0 200 200" style="width:230px;height:230px">${ICONOS[k].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></div></div>`;
const sc = (i, cuerpo, gap = 24) => `<section class="sc" style="--a:${f2(B[i])};--b:${f2(B[i + 1])};gap:${gap}px">${cuerpo}</section>`;
const T = (i, d) => f2(B[i] + d);

// 0 · gancho
{
  const lineas = plan.titulo.split('\n'); const mx = Math.max(...lineas.map((l) => l.length));
  const tam = Math.max(92, Math.min(178, Math.floor(880 / (mx * 0.62))));
  const gancho = plan.hook;
  ESC.push(sc(0, `
    <div class="h u" style="font-size:50px;line-height:1.12;--t:.05">${esc(gancho)}</div>
    <div class="h tiembla" style="--t:1.05;font-size:${tam}px;line-height:.98;white-space:nowrap">${lineas.map((l, k) => `<span class="slam grad" style="display:block;--t:${0.45 + k * 0.35}">${esc(l)}</span>`).join('')}</div>
    <div class="onda" style="--t:.95"></div><div class="onda" style="--t:1.2;border-color:#4fcbb4"></div>
    <div style="position:relative;align-self:center;width:340px;height:340px;margin-top:6px">${ic(plan.icono, 'p latido').replace('class="circulo', 'style="--t:1.6;width:340px;height:340px" class="circulo')}</div>
    <div class="etiqueta p" style="--t:2.6;font-size:34px;padding:14px 38px;text-transform:none;letter-spacing:.02em">${esc(plan.sub)}</div>`, 18));
}
// 1 · situación
{
  const mostrarNota = !/DATO OFICIAL|GUÁRDALO|TRAMITIA/.test(plan.serie);
  ESC.push(sc(1, `
    <div class="etiqueta u" style="--t:.3">${/SITUACI/.test(plan.serie) ? 'Imagina esto' : 'El contexto'}</div>
    <div class="p" style="--t:.5;display:flex;justify-content:center">${ic(plan.icono, '')}</div>
    <div class="tarjeta u" style="--t:.9"><div class="cita">${esc(tr[1].pantalla)}</div></div>
    ${mostrarNota ? `<div class="f" style="--t:2.4;text-align:center;font-size:30px;font-weight:600;color:var(--suave)">Situación ilustrativa · caso frecuente</div>` : ''}`, 26));
}
// 2.. · puntos
const nP = tr.filter((t) => /^punto/.test(t.id)).length;
for (let k = 0; k < nP; k++) {
  const i = 2 + k; const bruto = quitaPrefijo(tr[i].pantalla); const chip = normaChip(bruto); const txt = sinNorma(bruto);
  const s = stat(txt); const L = txt.length; const fs = L < 70 ? 60 : L < 110 ? 52 : L < 150 ? 46 : 41;
  const entero = s && /^\d{1,2}$/.test(s.v);
  const cabeza = `<div class="etiqueta u" style="--t:.25">${plan.serie === 'PASO A PASO' ? `Paso ${k + 1} de ${nP}` : `Punto ${k + 1} de ${nP}`}</div>`;
  const grande = s
    ? `<div class="stat grad ${entero ? 'cuenta2 cu' : 'p'}" style="--t:.5;--v:${entero ? s.v : 0};font-size:${s.v.length > 5 ? 190 : s.v.length > 3 ? 220 : 250}px">${entero ? '' : esc(s.v)}${s.u === '%' ? '<small>%</small>' : ''}</div>${s.u && s.u !== '%' ? `<div class="h h2 u grad" style="--t:1.3;margin-top:-8px;font-size:60px">${esc(s.u)}</div>` : ''}`
    : `<div class="insignia p" style="--t:.5">${k + 1}</div>`;
  ESC.push(sc(i, `${cabeza}${grande}
    <div class="tarjeta u" style="--t:1.6"><div class="cita" style="font-size:${fs}px">${esc(txt)}</div></div>
    ${chip ? `<div class="norma f" style="--t:3">${esc(chip)}</div>` : ''}`, 18));
}
// resumen
{
  const i = 2 + nP; const txt = mayus(tr[i].pantalla.replace(/^En resumen:\s*/i, ''));
  ESC.push(sc(i, `
    <div class="etiqueta u" style="--t:.3">En resumen</div>
    <div class="p" style="--t:.5;display:flex;justify-content:center">${ic(plan.icono, '').replace('width:230px;height:230px', 'width:180px;height:180px')}</div>
    <div class="tarjeta u" style="--t:1"><div class="resumen">${esc(txt)}</div></div>`, 30));
}
// fuentes + aviso
{
  const i = 3 + nP;
  const limpias = plan.fuentes.map((f) => f.replace(/\s*\([^)]*\)/g, '').replace(/FUENTES\.md.*$/, 'FUENTES.md').trim());
  ESC.push(sc(i, `
    <div class="etiqueta u" style="--t:.3">Fuentes oficiales</div>
    <div class="lista">${limpias.slice(0, 4).map((f, k) => `<div class="fuente-fila u" style="--t:${f2(0.7 + k * 0.45)}"><b>§</b><span>${esc(f)}</span></div>`).join('')}</div>
    <div class="aviso f" style="--t:${f2(2.6 + limpias.length * 0.2)};font-size:30px;margin-top:10px">Información general basada en fuentes oficiales. No reemplaza asesoría jurídica ni médica.<br>Tramitia no es una entidad del Estado ni una EPS.</div>`, 24));
}
// cierre
{
  const i = 4 + nP;
  ESC.push(sc(i, `
    <div class="p" style="--t:.3;display:flex;justify-content:center;position:relative"><div class="salta" style="width:300px;height:300px">${ic('corazon', '').replace('width:230px;height:230px', 'width:150px;height:150px').replace('class="circulo', 'style="width:300px;height:300px" class="circulo')}</div><div id="conf"></div></div>
    <div class="h h2" data-pw style="--t:.7">Guárdalo y <span class="grad">compártelo</span></div>
    <div class="boton p latido" style="--t:1.7">tramitia.org</div>
    <div class="sub u" style="--t:2.6;font-size:40px">Guía paso a paso, gratis, para tu trámite de salud</div>
    <div class="fuentes f" style="--t:3.4"><span class="norma">✓ Fuentes oficiales</span><span class="norma">✓ Sin pedir datos de salud</span></div>`, 22));
}
document.getElementById('escenas').innerHTML = ESC.join('');
document.getElementById('serie').textContent = plan.serie;
document.title = `Tramitia · Reel ${N} · ${plan.titulo.replace(/\n/g, ' ')}`;

/* swooshes entre escenas */
document.getElementById('swooshes').innerHTML = B.slice(1, -1).map((b) => `<div class="swoosh" style="--t:${f2(b - 0.375)}"></div>`).join('');

/* ── Subtítulos: frases de ≤ 7 palabras, tiempo proporcional al largo, dentro de cada tramo ── */
(() => {
  let html = '';
  tr.forEach((t, k) => {
    const a = ini[k], b = fin[k];
    const palabras = resalta(t.pantalla).split(/\s+/); const frases = []; let actual = [];
    for (const p of palabras) {
      actual.push(p); const cierra = /[.:?!…»]\*{0,2}$/.test(p) || /,\*{0,2}$/.test(p);
      if ((cierra && actual.length >= 3) || actual.length >= 7) { frases.push(actual.join(' ')); actual = []; }
    }
    if (actual.length) { if (actual.length < 3 && frases.length) frases[frases.length - 1] += ' ' + actual.join(' '); else frases.push(actual.join(' ')); }
    const pesos = frases.map((f) => f.replace(/\*/g, '').length + 8), suma = pesos.reduce((x, y) => x + y, 0);
    let c = a;
    frases.forEach((f, q) => {
      const dur = (b - a) * pesos[q] / suma;
      const limpio = esc(f).replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\*\*/g, '');
      html += `<div class="cap" style="--a:${f2(c)};--b:${f2(c + dur - 0.05)}">${limpio}</div>`; c += dur;
    });
  });
  document.getElementById('subs').innerHTML = html;
})();

/* ── Azar con semilla ── */
const azar = (() => { let a = 20261209 + N; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
(() => {
  const colores = ['#5cc2ec', '#4fcbb4', '#ffffff', '#0f86c8'];
  let h = '';
  for (let i = 0; i < 22; i++) {
    const w = 10 + Math.round(azar() * 22), x = Math.round(azar() * 1040), l = -(azar() * 14).toFixed(2), d = (9 + azar() * 8).toFixed(2);
    h += `<i class="part" style="left:${x}px;top:${1960 + Math.round(azar() * 200)}px;width:${w}px;height:${w}px;background:${colores[i % 4]};--d:${d}s;--l:${l}s;--dx:${Math.round((azar() - .5) * 220)}px"></i>`;
  }
  document.getElementById('fx').innerHTML = h;
  const col = ['#0a75b6', '#4fcbb4', '#5cc2ec', '#f5b83d', '#0a7d69', '#ef6f6c'];
  const t0s = [B[B.length - 2] + 0.5, B[B.length - 2] + 1.9]; let c = '';
  for (const t0 of t0s) for (let i = 0; i < 28; i++) {
    const ang = azar() * Math.PI * 2, dist = 260 + azar() * 380, w = 16 + Math.round(azar() * 14);
    c += `<i class="conf" style="--t:${f2(t0)};--w:${w}px;--c:${col[Math.floor(azar() * col.length)]};--dx:${Math.round(Math.cos(ang) * dist)}px;--dy:${Math.round(Math.sin(ang) * dist * .8 + 120)}px;--rot:${Math.round((azar() - .5) * 1100)}deg"></i>`;
  }
  const dest = document.getElementById('conf'); dest.style.cssText = 'position:absolute;left:50%;top:0'; dest.innerHTML = c;
})();
/* Titulares palabra por palabra */
document.querySelectorAll('[data-pw]').forEach((el) => {
  let k = 0; const base = parseFloat(el.style.getPropertyValue('--t')) + parseFloat(el.closest('section').style.getPropertyValue('--a'));
  const recorre = (nodo, grad) => {
    for (const n of [...nodo.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const parte of n.textContent.split(/(\s+)/)) {
          if (!parte) continue;
          if (/^\s+$/.test(parte)) { frag.append(' '); continue; }
          const sp = document.createElement('span'); sp.className = 'pw' + (grad ? ' grad' : ''); sp.style.setProperty('--t', (base + (k++) * 0.11).toFixed(2)); sp.textContent = parte; frag.append(sp);
        }
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') { const g = n.classList.contains('grad'); recorre(n, g); if (g) n.replaceWith(...n.childNodes); }
    }
  };
  recorre(el, false);
});

/* Los tiempos de entrada (--t) de cada escena son relativos a su inicio: se pasan a absolutos */
document.querySelectorAll('#escenas section').forEach((s) => {
  const a = parseFloat(s.style.getPropertyValue('--a'));
  s.querySelectorAll('[style*="--t:"]').forEach((e) => {
    if (e.dataset.pw !== undefined || e.classList.contains('pw')) return;
    const v = parseFloat(e.style.getPropertyValue('--t')); if (!isNaN(v)) e.style.setProperty('--t', (a + v).toFixed(2));
  });
});

/* ── Reloj determinista ── */
const lienzo = document.getElementById('lienzo');
const modoRender = params.has('render');
if (modoRender) document.body.classList.add('render');
if (params.has('safe')) document.body.classList.add('safe');
function escalar() {
  if (modoRender) { lienzo.style.transform = 'none'; return; }
  const alto = innerHeight - 64, s = Math.min(innerWidth / 1080, alto / 1920);
  lienzo.style.transform = `translate(${(innerWidth - 1080 * s) / 2}px,0) scale(${s})`;
}
addEventListener('resize', escalar); escalar();
let t = 0, corriendo = !modoRender, ultimo = performance.now();
const rango = document.getElementById('rango'), tiempo = document.getElementById('tiempo'); rango.max = TOTAL;
function ir(seg) {
  t = Math.max(0, Math.min(TOTAL, seg));
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }
  rango.value = t; tiempo.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} / ${Math.floor(TOTAL / 60)}:${String(Math.floor(TOTAL % 60)).padStart(2, '0')}`;
}
window.ir = ir; window.TOTAL = TOTAL; window.REEL = { N, B, ini, fin, TOTAL };
function bucle(ahora) { if (corriendo) { t += (ahora - ultimo) / 1000; if (t >= TOTAL) t = 0; ir(t); } ultimo = ahora; requestAnimationFrame(bucle); }
document.fonts.ready.then(() => { ir(0); window.LISTO = true; if (!modoRender) requestAnimationFrame(bucle); });
document.getElementById('bPlay').onclick = (e) => { corriendo = !corriendo; e.target.textContent = corriendo ? '⏸ Pausa' : '▶ Reproducir'; };
document.getElementById('bIni').onclick = () => ir(0);
rango.oninput = () => ir(Number(rango.value));
document.getElementById('bSubs').onclick = (e) => { document.body.classList.toggle('sin-subs'); e.target.textContent = 'Subtítulos: ' + (document.body.classList.contains('sin-subs') ? 'no' : 'sí'); };
if (params.has('t')) ir(Number(params.get('t')));
