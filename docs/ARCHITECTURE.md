# Architecture

Tramitia is a static website plus a very small Cloudflare Worker. The design goal is that the server can never
see what a person types about their health, because the part of the system that handles it runs in the
person's browser.

## Overview

```
┌────────────────────────── Person's browser ───────────────────────────┐
│  Static HTML/CSS/JS (Astro build)                                      │
│  • Guided questions and rules engine        src/cliente/motor.ts       │
│  • Deadline calculation with holidays       src/lib/festivos.ts        │
│  • PDF generation (pdf-lib)                 src/cliente/pdf.ts         │
│  • Case kept in sessionStorage (default)    src/cliente/almacen.ts     │
│  Only sends: anonymous counter names, and the waiting-list form        │
└───────────────┬────────────────────────────────────────────────────────┘
                │ HTTPS, same origin only (CSP: connect-src 'self')
┌───────────────▼────────────────  Cloudflare Worker  ───────────────────┐
│  worker/index.ts                                                       │
│  • Serves the static site from the ASSETS binding (dist/)              │
│  • Adds security headers to every response                             │
│  • Redirects www and http to https://tramitia.org                      │
│  • POST /api/evento        → Workers Analytics Engine (counters only)  │
│  • GET/POST /api/lista-espera → D1 (waiting list), rate limited        │
│  • Publishes blog guides by date (no redeploy needed)                  │
└────────────────────────────────────────────────────────────────────────┘
```

There is no application server, no session, no user account, no cookie, and no server-side rendering. Every
page is built ahead of time.

## Components

### Static site (Astro)

- `astro.config.mjs`: static output, `build.format: 'directory'`, stylesheets and assets are never inlined, so
  that the Content Security Policy can forbid inline code and styles.
- Pages in `src/pages/`; layout, header and footer in `src/layouts/Base.astro` and `src/components/`.
- The home page (`src/pages/index.astro`) is the procedures home: search box, procedures, how it works, recent
  guides and FAQ. The page for funding calls (`src/pages/convocatorias.astro`, in Spanish) and the English page
  (`src/pages/en/index.astro`) render markup from `src/landing/inicio.es.html` and `inicio.en.html`, styled by `src/styles/landing.css` (everything is
  scoped under `.landing`) and driven by `public/js/landing.js`, which switches language from `<html lang>`.
- The animated explainer is a standalone page under `public/video/historia-<lang>/`, shown in an `iframe` on
  /convocatorias/ and /en/. Only these pages may be framed, and only by the same origin (see Security headers).
- Procedures live in `src/tramites/`. A procedure is a data file (questions, result, document template) and
  the generic engine in `src/cliente/motor.ts` runs it.
- Guides are Markdown files in `src/content/blog/` with a `publicado` date. `scripts/indice-blog.mjs` builds
  `worker/blog-indice.json` at build time.

### Worker (`worker/index.ts`)

Static assets are served first through the Worker (`run_worker_first`) so that every response, including
static files and 404s, gets the same headers.

| Route | Method | Purpose | Data received |
|---|---|---|---|
| `/api/evento` | POST | Anonymous usage counter | Only an event name, a procedure or page, and a traffic source, each checked against a closed list. Anything else is dropped. |
| `/api/lista-espera` | GET | Whether the waiting list is open | None |
| `/api/lista-espera` | POST | Join the waiting list for a future family product | Email (required); phone, name and city (optional); explicit consent flag. Never health data. |
| `/sitemap-blog.xml`, `/blog/rss.xml` | GET | Generated from published guides only | None |
| anything else | GET | Static site | None |

The waiting list is implemented but switched off in production (`LISTA_ESPERA_ACTIVA = "0"`) until the data
policy has been reviewed by a lawyer.

Other behaviour:

- **Scheduled publishing.** All guides are built and deployed at once. The Worker hides guides whose date has
  not arrived (Colombia time) from lists, returns 404 on their page, and builds the sitemap and RSS from the
  published ones only.
- **Closed pilot mode.** If `ACCESO` is `"clave"`, the whole site asks for a username and a secret password
  (`CLAVE_PILOTO`). It fails closed if the secret is missing. Production uses `"publico"`.
- **Rate limit.** The waiting-list endpoint allows 5 requests per minute per client. The IP address is used
  only in memory for the limiter and is not stored.

### Cloudflare resources (see `wrangler.jsonc`)

| Resource | Binding | Used for |
|---|---|---|
| Workers static assets | `ASSETS` | The built site (`dist/`) |
| D1 database `tramitia-lista-espera` (region ENAM) | `DB` | Waiting list (one table, see `migrations/`) |
| Workers Analytics Engine dataset `tramitia_eventos` | `METRICAS` | Anonymous counters |
| Rate limiting | `LIMITE` | Waiting-list endpoint |
| Custom domains | none | `tramitia.org`, `www.tramitia.org` |

`workers_dev` and preview URLs are off, so the Worker is reachable only on the project's own domain. Workers
Logs (`observability`) are off, so request logs are not persisted.

## Security headers

Set by the Worker on every response:

- `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
  font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self';
  frame-ancestors 'none'; upgrade-insecure-requests`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`
- `Permissions-Policy`: camera, microphone, geolocation, payment, USB and topics API disabled
- `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`

The only exception: `/video/historia-<lang>/` pages get `frame-ancestors 'self'` and `X-Frame-Options:
SAMEORIGIN` so the home page can embed them.

Because the policy forbids inline scripts and styles, all JavaScript and CSS are external files, and the video
page's fonts and images are files rather than `data:` URIs.

## Guardrails that run on every build

`scripts/verificar-dist.mjs` runs as part of `npm run build` and fails the build if any built page:

- contains an inline executable script, a `<style>` block, or a `style=""` attribute;
- loads a resource (script, stylesheet, image, frame, …) from another origin;
- has an external link without `rel="noopener noreferrer"`;
- mentions a third-party service (analytics, ads, social pixels, chat widgets, external font hosts);
- or ships JavaScript that calls `fetch` or `sendBeacon` for anything other than `/api/`.

`tests/privacidad.spec.ts` (Playwright) then runs the site against the local Worker and checks, among other
things, that a marker text typed into every field of every procedure never appears in a URL or request body, that
no page violates the Content Security Policy, and that every page has exactly one `h1`. See
[DATA-AND-PRIVACY.md](DATA-AND-PRIVACY.md) for how this is used as evidence.

`.github/workflows/verificar.yml` is a GitHub Actions workflow that runs the same checks on every pull request and
every push to `main` (enabled 2026-12-29). `main` is protected: changes land only through pull requests with the
`privacidad` check passing, admins included, so Cloudflare Workers Builds (which deploys from `main`) only ever sees
verified commits.

## Deployment

Published by hand with `npm run deploy` (build, privacy audit, then `wrangler deploy`). Run `npm run verificar`
first. See the README for details.
