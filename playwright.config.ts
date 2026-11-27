import { defineConfig } from '@playwright/test';

// Prueba de privacidad de extremo a extremo. Corre contra el Worker local (wrangler dev), igual que en producción.
// En local usa el Chrome instalado (perfil temporal y aislado); en GitHub Actions usa el Chromium de Playwright.
export default defineConfig({
  testDir: 'tests',
  testMatch: /.*\.spec\.ts/,
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8790',
    channel: process.env.CI ? undefined : 'chrome',
    acceptDownloads: true,
    locale: 'es-CO',
    timezoneId: 'America/Bogota',
  },
  webServer: {
    command: 'npm run local',
    url: 'http://localhost:8790',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
