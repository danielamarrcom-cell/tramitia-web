import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sitio estático: cada página es HTML real (bueno para Google y para celulares lentos).
// Privacidad: no se inlinea CSS ni JS para poder usar una política de contenido estricta (CSP sin 'unsafe-inline').
export default defineConfig({
  site: 'https://tramitia.org',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  // Las páginas legales quedan fuera del mapa del sitio mientras estén en revisión jurídica.
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/legal/') })],
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
