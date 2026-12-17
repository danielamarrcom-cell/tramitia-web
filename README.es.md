> Documentación del equipo en español (despliegue, piloto cerrado, blog). The main README is in English: [README.md](README.md).

# Tramitia · web del piloto (tramitia.org)

Guía paso a paso de trámites de salud para personas de 50 años en adelante y sus familias.
Astro (sitio estático) + Cloudflare Workers (API mínima) + despliegue desde GitHub.

- Plan del proyecto: [PLAN.md](PLAN.md)
- **Seguridad y datos (manda sobre todo lo demás):** [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md) (English: [docs/DATA-AND-PRIVACY.md](docs/DATA-AND-PRIVACY.md))
- Normas y canales verificados: [FUENTES.md](FUENTES.md)

## Regla de oro

Tramitia **no recibe ni guarda datos de salud**. Todo el caso se procesa en el navegador de la persona
(`src/cliente/`). El Worker (`worker/index.ts`) solo recibe contadores anónimos y la lista de espera (correo; celular, nombre y ciudad opcionales; sin salud).

## Trabajar en local

```bash
npm install
npm test                 # festivos de Colombia y clasificador
npm run build            # compila y corre la verificación de privacidad del sitio (scripts/verificar-dist.mjs)
npm run db:local         # crea la tabla local de la lista de espera (una vez)
npm run local            # sitio + API en http://localhost:8790 (wrangler dev)
npm run test:privacidad  # prueba de extremo a extremo: nada de lo escrito sale del navegador
```

Para probar la lista de espera en local, cree un archivo `.dev.vars` (no se sube a Git):

```
LISTA_ESPERA_ACTIVA=1
ENTORNO=local
ACCESO=publico
```

## Agregar un trámite o una categoría

Las categorías (salud, pensión, subsidios…) están en `src/tramites/categorias.ts`. Para lanzar una, cambie su `estado` a `"activo"`, cree sus trámites y sus páginas, y agregue su id a `CATEGORIAS` del Worker si cambia.


Cada trámite es un archivo en `src/tramites/` con sus preguntas, su resultado y su documento. Regístrelo en
`src/tramites/salud/index.ts`, agréguelo a la lista `FLUJOS` de `worker/index.ts` y de `tests/privacidad.spec.ts`,
y registre cada norma nueva en `FUENTES.md` antes de publicarla.

## Desplegar (GitHub → Cloudflare)

1. Cree el repositorio en GitHub (privado o público) y suba este proyecto.
2. ~~Base de datos de la lista de espera~~: **creada el 2026-11-27** (`tramitia-lista-espera`, región ENAM) y con la tabla aplicada.
   Si se agrega otra migración: `npx wrangler d1 migrations apply tramitia-lista-espera --remote`.
3. En Cloudflare: **Workers & Pages → Create → Import a repository**, elija el repositorio.
   - Comando de compilación: `npm run build`
   - Comando de despliegue: `npx wrangler deploy`
   - Rama de producción: `main`
4. **Activar la verificación en GitHub (pendiente).** El archivo está en `ci/verificar.yml` porque la sesión de GitHub
   de este equipo no tiene el permiso `workflow`. Para activarla:
   - `../.herramientas/gh_2.104.0_macOS_arm64/bin/gh auth refresh -h github.com -s workflow` (lo aprueba la dueña de la cuenta).
   - Mover el archivo: `mkdir -p .github/workflows && git mv ci/verificar.yml .github/workflows/verificar.yml`, hacer commit y subirlo.
   - En GitHub: **Settings → Branches → regla para `main`**: exigir el chequeo `verificar / privacidad` y trabajar con pull requests.
   Así ninguna versión llega a `main` (ni a tramitia.org) sin pasar la prueba de privacidad.
   **Mientras tanto**, corra `npm run verificar` en local antes de cada subida a `main`.
5. Active la verificación en dos pasos en GitHub y Cloudflare, y acepte el DPA de Cloudflare.
6. La lista de espera queda **apagada** (`LISTA_ESPERA_ACTIVA = "0"`) hasta que la política de datos esté revisada
   por el abogado y el responsable esté definido. Para activarla, cambie la variable a `"1"` en `wrangler.jsonc`.

## Piloto cerrado con clave

Mientras `ACCESO` sea `"clave"` en `wrangler.jsonc`, **toda la web pide usuario y clave** (usuario: `piloto`).
La clave es un secreto de Cloudflare que define la dueña del proyecto (no está en el código):

```bash
npx wrangler secret put CLAVE_PILOTO
```

Si la clave no está configurada, la web queda **cerrada** (falla segura). Para abrirla a todo el público, cambie
`ACCESO` a `"publico"`, pero solo después de completar la lista de verificación.

Antes de publicar, complete la **lista de verificación** de [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md#9-lista-de-verificación-antes-de-publicar-el-piloto).

## Blog (desde el 2026-11-28)

Guías en `src/content/blog/`, una por archivo, con su fecha `publicado`. El Worker las muestra solas el día que les toca
(hora de Colombia), sin volver a desplegar: oculta las futuras de las listas, responde 404 en su página y arma
`/sitemap-blog.xml` y `/blog/rss.xml` solo con las publicadas. Reglas, formato y calendario en [ESTRATEGIA-BLOG.md](ESTRATEGIA-BLOG.md).
Para ver cómo estaría el blog otro día en local: `BLOG_HASTA=AAAA-MM-DD` en `.dev.vars`.
