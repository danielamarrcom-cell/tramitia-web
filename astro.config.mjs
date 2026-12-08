import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { CATEGORIAS } from './src/tramites/categorias.ts';

// Las secciones «Próximamente» no van a Google (llevan noindex) hasta que su estado pase a 'activo'.
const sinLanzar = new Set(CATEGORIAS.filter((c) => c.estado !== 'activo').map((c) => `/${c.id}/`));

// Sitio estático: cada página es HTML real (bueno para Google y para celulares lentos).
// Privacidad: no se inlinea CSS ni JS para poder usar una política de contenido estricta (CSP sin 'unsafe-inline').
// Blog: los enlaces a otros sitios van solo en las «fuentes» de cada guía (la plantilla les pone rel="noopener noreferrer").
// Las guías NO van en este sitemap; el Worker sirve /sitemap-blog.xml solo con las ya publicadas (fecha de Colombia).
export default defineConfig({
  site: 'https://tramitia.org',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  integrations: [
    sitemap({
      // /blog/ y las guías salen solo en sitemap-blog.xml (así /blog/ no queda repetido)
      filter: (pagina) => {
        const ruta = new URL(pagina).pathname;
        return !ruta.startsWith('/blog/') && !sinLanzar.has(ruta);
      },
      customSitemaps: ['https://tramitia.org/sitemap-blog.xml'],
    }),
  ],
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
