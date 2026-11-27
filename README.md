# Tramitia · web del piloto (tramitia.org)

Guía paso a paso de trámites de salud para personas de 50 años en adelante y sus familias.
Astro (sitio estático) + Cloudflare Workers (API mínima) + despliegue desde GitHub.

- Plan del proyecto: [PLAN.md](PLAN.md)
- **Seguridad y datos (manda sobre todo lo demás):** [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md)
- Normas y canales verificados: [FUENTES.md](FUENTES.md)

## Regla de oro

Tramitia **no recibe ni guarda datos de salud**. Todo el caso se procesa en el navegador de la persona
(`src/cliente/`). El Worker (`worker/index.ts`) solo recibe contadores anónimos y la lista de espera (sin salud).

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
```

## Agregar un trámite

Cada trámite es un archivo en `src/tramites/` con sus preguntas, su resultado y su documento. Regístrelo en
`src/tramites/salud/index.ts`, agréguelo a la lista `FLUJOS` de `worker/index.ts` y de `tests/privacidad.spec.ts`,
y registre cada norma nueva en `FUENTES.md` antes de publicarla.

## Desplegar (GitHub → Cloudflare)

1. Cree el repositorio en GitHub (privado o público) y suba este proyecto.
2. Cree la base de datos de la lista de espera y pegue su `database_id` en `wrangler.jsonc`:
   `npx wrangler d1 create tramitia-lista-espera` y luego `npx wrangler d1 migrations apply tramitia-lista-espera --remote`.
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

Antes de publicar, complete la **lista de verificación** de [SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md#9-lista-de-verificación-antes-de-publicar-el-piloto).
