// PRUEBA DE PRIVACIDAD: recorre cada trámite escribiendo un texto testigo en TODOS los campos y revisa cada petición
// de red. Si el texto testigo aparece en alguna dirección o cuerpo enviado, o si la página se comunica con otro sitio,
// la prueba falla y la versión no se publica.
import { test, expect, type Page, type Request } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const TESTIGO = 'testigo7731';
const FLUJOS = ['cita-medica', 'medicamentos', 'autorizaciones-y-cirugias', 'reclamo-eps', 'queja-supersalud', 'tutela'];
const CAPTURAS = 'test-results/capturas';

function vigilar(page: Page) {
  const peticiones: { url: string; cuerpo: string }[] = [];
  const violacionesCsp: string[] = [];
  page.on('request', (r: Request) => peticiones.push({ url: r.url(), cuerpo: r.postData() ?? '' }));
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/i.test(m.text())) violacionesCsp.push(m.text());
  });
  const revisar = () => {
    const origen = new URL(page.url()).origin;
    for (const p of peticiones) {
      expect(p.url.toLowerCase(), `La dirección contiene el texto testigo: ${p.url}`).not.toContain(TESTIGO);
      expect(p.cuerpo.toLowerCase(), `Un envío contiene el texto testigo: ${p.url}`).not.toContain(TESTIGO);
      if (!p.url.startsWith('data:') && !p.url.startsWith('blob:')) {
        expect(new URL(p.url).origin, `Petición a otro sitio: ${p.url}`).toBe(origen);
      }
    }
    expect(violacionesCsp, 'Violaciones de la política de seguridad de contenido').toEqual([]);
    expect(page.url().toLowerCase()).not.toContain(TESTIGO);
  };
  return { peticiones, revisar };
}

async function responderTodo(page: Page, id: string) {
  for (let i = 0; i < 40; i++) {
    const zona = page.locator('.zona-asistente');
    if (await zona.locator('.resultado').count()) return;
    for (const campo of await zona.locator('textarea:visible, input[type="text"]:visible, input[type="tel"]:visible').all()) {
      await campo.fill(`${TESTIGO} ${id}`);
    }
    for (const campo of await zona.locator('input[type="email"]:visible').all()) await campo.fill(`${TESTIGO}@ejemplo.com`);
    for (const campo of await zona.locator('input[type="date"]:visible').all()) await campo.fill('2026-11-20');
    const radios = zona.locator('.opcion input[type="radio"]');
    if (await radios.count()) await zona.locator('.opcion label').first().click();
    await zona.locator('[data-accion="continuar"]').click();
  }
  throw new Error(`El trámite ${id} no llegó al resultado`);
}

test.beforeAll(async () => {
  await mkdir(CAPTURAS, { recursive: true });
});

for (const id of FLUJOS) {
  test(`${id}: nada de lo escrito sale del navegador`, async ({ page }) => {
    const { revisar } = vigilar(page);
    await page.goto(`/salud/${id}/`);
    await expect(page.locator('.zona-asistente h2')).toBeVisible();
    await responderTodo(page, id);
    const zona = page.locator('.zona-asistente');
    await expect(zona.locator('.resultado h2')).toBeVisible();

    for (const fecha of await zona.locator('.plazo input[type="date"]').all()) await fecha.fill('2026-11-20');
    if (await zona.locator('[data-accion="pdf"]').count()) {
      const descarga = page.waitForEvent('download');
      await zona.locator('[data-accion="pdf"]').click();
      const archivo = await descarga;
      expect(archivo.suggestedFilename()).toMatch(/^[a-z-]+-tramitia\.pdf$/);
      expect(archivo.suggestedFilename()).not.toContain(TESTIGO);
    }
    if (await zona.locator('[data-accion="copiar"]').count()) await zona.locator('[data-accion="copiar"]').click();
    await zona.locator('[data-accion="util-si"]').click();
    await page.waitForTimeout(400);

    // Por defecto el caso NO se guarda de forma persistente (solo en la pestaña).
    const enLocal = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('tramitia:caso:')));
    expect(enLocal).toEqual([]);
    revisar();
    await page.screenshot({ path: `${CAPTURAS}/${id}-resultado.png`, fullPage: true });
  });
}

test('inicio: lo que se escribe en el buscador no sale del navegador ni va en la dirección', async ({ page }) => {
  const { revisar } = vigilar(page);
  await page.goto('/');
  await page.locator('#que-necesita').fill(`la EPS no le entrega la insulina a mi mamá ${TESTIGO}`);
  await page.locator('#buscador').getByRole('button', { name: 'Empezar' }).click();
  await page.waitForURL('**/salud/medicamentos/');
  await expect(page.locator('.zona-asistente h2')).toBeVisible();
  revisar();
});

test('borrar mis datos elimina el caso del dispositivo', async ({ page }) => {
  await page.goto('/salud/reclamo-eps/');
  await page.locator('[data-guardar]').first().check();
  await page.locator('.opcion label').first().click();
  await page.locator('[data-accion="continuar"]').click();
  const antes = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('tramitia:')));
  expect(antes.length).toBeGreaterThan(0);
  await page.locator('[data-borrar]').first().click();
  await page.waitForLoadState('load');
  const despues = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => k.startsWith('tramitia:caso') || k === 'tramitia:guardar'));
  expect(despues).toEqual([]);
});

test('lista de espera: solo envía correo, celular, nombre, ciudad y la autorización', async ({ page }) => {
  const { peticiones, revisar } = vigilar(page);
  await page.goto('/familia/');
  await page.locator('#le-correo').fill(`prueba-${Date.now()}@ejemplo.com`);
  await page.locator('#le-celular').fill('300 123 4567');
  await page.locator('[name="autoriza"]').check();
  await page.getByRole('button', { name: 'Quiero que me avisen' }).click();
  await expect(page.locator('#le-mensaje')).toContainText(/Listo|abrirá muy pronto/);
  const envio = peticiones.find((p) => p.url.endsWith('/api/lista-espera') && p.cuerpo);
  expect(envio).toBeTruthy();
  expect(Object.keys(JSON.parse(envio!.cuerpo)).sort()).toEqual(['autoriza', 'celular', 'ciudad', 'correo', 'nombre', 'sitio_web', 'version']);
  revisar();
});

test('capturas en celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.screenshot({ path: `${CAPTURAS}/celular-inicio.png`, fullPage: true });
  await page.goto('/salud/medicamentos/');
  await page.screenshot({ path: `${CAPTURAS}/celular-paso.png` });
});

const LANDINGS = ['/', '/convocatorias/', '/salud/', '/pension/', '/subsidios/', '/documentos/', '/servicios-publicos/', '/bancos/', '/impuestos/', '/transito/'];

test('todas las landings cargan, tienen un solo H1 y no violan la política de seguridad', async ({ page }) => {
  const { revisar } = vigilar(page);
  for (const ruta of LANDINGS) {
    const respuesta = await page.goto(ruta);
    expect(respuesta?.status(), ruta).toBe(200);
    await expect(page.locator('h1'), ruta).toHaveCount(1);
    expect(await page.locator('script[type="application/ld+json"]').count(), `${ruta} sin datos estructurados`).toBeGreaterThan(0);
  }
  revisar();
});

test('inicio: un trámite de otra categoría lleva a su landing sin enviar lo escrito', async ({ page }) => {
  const { revisar } = vigilar(page);
  await page.goto('/');
  await page.locator('#que-necesita').fill(`quiero saber de mi pensión ${TESTIGO}`);
  await page.locator('#buscador').getByRole('button', { name: 'Empezar' }).click();
  await page.waitForURL('**/pension/');
  await expect(page.locator('h1')).toContainText('pensión');
  const guardado = await page.evaluate(() => JSON.stringify({ ...sessionStorage, ...localStorage }));
  expect(guardado.toLowerCase()).not.toContain('testigo7731');
  revisar();
});

test('convocatorias: la portada lleva a la necesidad, responde a los toques y muestra el video sin violar la política de seguridad', async ({ page }) => {
  const { revisar } = vigilar(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/convocatorias/');
  await expect(page.locator('h1')).toContainText('sí pueden usar');
  await page.locator('.hero__cta a').click();
  await expect(page.locator('#need')).toBeInViewport();
  await page.locator('[data-q4="2"]').click();
  await expect(page.locator('#answer')).toContainText('no usan internet');
  await page.locator('[data-cat="pension"]').click();
  await expect(page.locator('#detalle')).toContainText('Pronto');
  const video = page.frameLocator('iframe[title^="Video"]');
  await page.locator('#story').scrollIntoViewIfNeeded();
  await video.locator('#portada').click();
  await expect(video.locator('#portada')).toBeHidden();
  await expect(video.locator('#tiempo')).not.toHaveText(/^0:00 \//, { timeout: 8000 });
  revisar();
});

test('página en inglés: misma portada en inglés, con su video y sin violar la política de seguridad', async ({ page }) => {
  const { revisar } = vigilar(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toContainText('can actually use');
  await page.locator('.hero__cta a').click();
  await expect(page.locator('#need')).toBeInViewport();
  await page.locator('[data-q4="2"]').click();
  await expect(page.locator('#answer')).toContainText('do not use the internet');
  await page.locator('[data-cat="pension"]').click();
  await expect(page.locator('#detalle')).toContainText('Soon');
  await page.locator('[data-answer="no"]').first().click();
  await expect(page.locator('.route li.failed')).toHaveCount(1);
  const video = page.frameLocator('iframe[title^="Video"]');
  await page.locator('#story').scrollIntoViewIfNeeded();
  await video.locator('#portada').click();
  await expect(video.locator('#portada')).toBeHidden();
  await expect(video.locator('#tiempo')).not.toHaveText(/^0:00 \//, { timeout: 8000 });
  expect(await page.locator('.landing').innerText()).not.toMatch(/¿|¡|Ver la necesidad|Empezar|Siguiente/);
  revisar();
});

test('menú «Trámites» se abre y lleva a cada categoría', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('[aria-controls="panel-tramites"]').click();
  await expect(page.locator('#panel-tramites')).toBeVisible();
  await page.locator('#panel-tramites a[href="/bancos/"]').click();
  await page.waitForURL('**/bancos/');
  await page.keyboard.press('Escape');
});

test('«Aa» cambia el tamaño de la letra y lo recuerda en este dispositivo', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  // Con el panel de la letra abierto, el menú «Trámites» se sigue abriendo con un solo clic.
  await page.locator('[aria-controls="panel-letra"]').click();
  await expect(page.locator('#panel-letra')).toBeVisible();
  await page.locator('[aria-controls="panel-tramites"]').click();
  await expect(page.locator('#panel-tramites')).toBeVisible();
  await expect(page.locator('#panel-letra')).toBeHidden();
  await page.locator('[aria-controls="panel-letra"]').click();
  await page.getByRole('button', { name: 'Grande', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tamano', '1');
  await expect(page.getByRole('button', { name: 'Grande', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tamano', '1');
  await page.locator('[aria-controls="panel-letra"]').click();
  await page.getByRole('button', { name: 'Normal', exact: true }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-tamano', /.*/);
  expect(await page.evaluate(() => localStorage.getItem('tramitia:tamano'))).toBeNull();
});

test('blog: solo muestra guías publicadas, con sus datos estructurados', async ({ page, request }) => {
  const hoy = new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);
  const indice: { slug: string; publicado: string }[] = (await import('../worker/blog-indice.json', { with: { type: 'json' } })).default;
  const publicadas = indice.filter((g) => g.publicado <= hoy);
  const futuras = indice.filter((g) => g.publicado > hoy);
  expect(publicadas.length).toBeGreaterThan(0);
  // Las futuras responden 404 y no aparecen en la lista, el sitemap ni el RSS
  for (const g of futuras.slice(0, 3)) expect((await request.get(`/blog/${g.slug}/`)).status()).toBe(404);
  const sitemap = await (await request.get('/sitemap-blog.xml')).text();
  const rss = await (await request.get('/blog/rss.xml')).text();
  for (const g of futuras) {
    expect(sitemap).not.toContain(`/blog/${g.slug}/`);
    expect(rss).not.toContain(`/blog/${g.slug}/`);
  }
  for (const g of publicadas) expect(sitemap).toContain(`/blog/${g.slug}/`);
  await page.goto('/blog/');
  const fechas = await page.locator('[data-publica]').evaluateAll((els) => els.map((e) => e.getAttribute('data-publica') ?? ''));
  expect(fechas.every((f) => f <= hoy)).toBe(true);
  // Una guía publicada: un H1 y los datos estructurados del artículo, la miga y las preguntas
  await page.goto(`/blog/${publicadas[0].slug}/`);
  await expect(page.locator('h1')).toHaveCount(1);
  const tipos = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? '{}')['@type']));
  expect(tipos).toEqual(expect.arrayContaining(['BlogPosting', 'BreadcrumbList', 'FAQPage', 'WebPage']));
});

test('blog: el buscador y la calculadora funcionan sin enviar lo escrito', async ({ page }) => {
  const { revisar } = vigilar(page);
  await page.goto('/blog/');
  await page.locator('#buscar-guia').fill(`tutela ${TESTIGO}`);
  await expect(page.locator('[data-vacio]')).toBeVisible();
  await page.locator('#buscar-guia').fill('tutela');
  await expect(page.locator('[data-guia]:visible').first()).toBeVisible();
  await page.locator('[data-filtro="comparativas"]').click();
  await expect(page.locator('[data-filtro="comparativas"]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/blog/cuanto-tiempo-tiene-la-eps-para-dar-una-cita/');
  await page.locator('[data-calc-fecha]').fill('2026-11-23');
  await expect(page.locator('[data-calc-resultado]')).toContainText('jueves 26 de noviembre de 2026');
  revisar();
});
