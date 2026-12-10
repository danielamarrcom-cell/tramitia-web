// Captura fotogramas de un reel en tiempos dados. Uso: node reels/scripts/muestra.mjs <n> <carpeta> t1,t2,...
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const [n, dir, ts] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const nav = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
await p.goto(`http://127.0.0.1:8791/reels/video/index.html?n=${n}&render`);
await p.waitForFunction('window.LISTO === true', null, { timeout: 20000 });
console.log(JSON.stringify(await p.evaluate('({B:REEL.B,TOTAL:REEL.TOTAL})')));
for (const t of ts.split(',').map(Number)) { await p.evaluate((s) => window.ir(s), t); await p.screenshot({ path: `${dir}/n${n}-${String(t).replace('.', '_')}.jpg`, type: 'jpeg', quality: 80 }); }
await nav.close();
