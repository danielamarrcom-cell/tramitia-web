// Renderiza prueba-01 a fotogramas JPEG (determinista: cada cuadro se calcula buscando el instante exacto).
// Uso: node reels/scripts/render.mjs <carpeta_de_cuadros> [fps=30] [trabajadores=4]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [carpeta, fpsArg, nArg] = process.argv.slice(2);
const FPS = Number(fpsArg || 30), N = Number(nArg || 4);
mkdirSync(carpeta, { recursive: true });
const nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const url = process.env.REEL_URL || 'http://127.0.0.1:8791/reels/prueba-01/index.html?render';
const probe = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
await probe.goto(url); await probe.waitForFunction('window.LISTO === true');
const TOTAL = await probe.evaluate('window.TOTAL'); await probe.close();
const cuadros = Math.round(TOTAL * FPS);
console.log(`Renderizando ${cuadros} cuadros (${TOTAL}s a ${FPS} fps) con ${N} trabajadores…`);
let hecho = 0;
async function trabajador(k) {
  const pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
  await pag.goto(url); await pag.waitForFunction('window.LISTO === true');
  for (let i = k; i < cuadros; i += N) {
    await pag.evaluate((s) => window.ir(s), i / FPS);
    await pag.screenshot({ path: `${carpeta}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 });
    if (++hecho % 250 === 0) console.log(`${hecho}/${cuadros}`);
  }
  await pag.close();
}
await Promise.all(Array.from({ length: N }, (_, k) => trabajador(k)));
await nav.close();
console.log('LISTO ' + cuadros);
