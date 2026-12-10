// Captura fotogramas sueltos para revisar: node reels/scripts/captura.mjs 2 12 25 ...  (segundos)
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const tiempos = process.argv.slice(2).map(Number);
const nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
pag.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
pag.on('pageerror', (e) => console.log('pageerror:', e.message));
await pag.goto('http://127.0.0.1:8791/reels/prueba-01/index.html?render');
await pag.waitForFunction('window.LISTO === true');
const SALIDA = process.env.REV_DIR || new URL('../prueba-01/_rev/', import.meta.url).pathname;
mkdirSync(SALIDA, { recursive: true });
for (const s of tiempos) {
  await pag.evaluate((x) => window.ir(x), s);
  await pag.screenshot({ path: `${SALIDA}/t${String(s).padStart(5, '0')}.png` });
}
await nav.close();
