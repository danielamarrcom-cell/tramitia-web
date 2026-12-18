# Tramitia

**Rights that older people can actually use.** Tramitia is a free, private web assistant that helps older
Colombians and their families prepare their procedures in one place, in plain Spanish, with large type and
big buttons. It starts with health (dealing with an EPS, the health insurer) and is designed to grow into
pensions, subsidies and other procedures that weigh most in old age.

- Live site (Spanish): <https://tramitia.org>
- Live site (English overview): <https://tramitia.org/en/>
- Built by [Daniela Marín Ramírez](https://danielamarr.com), Pereira, Colombia. Contact: danielamarr.com@gmail.com
- Status: pilot. Six guided health procedures and a growing library of guides are live (since November 2026).
  A first round of interviews and usability tests with 30 to 50 older adults in Pereira is planned for the first
  half of 2027.

## Why it exists

In Colombia, getting care you already have a right to often means fighting your EPS: appointments that never
come, medicines delivered by halves, surgeries that are never authorized. The law sets clear deadlines, but
the paperwork has moved to websites, apps and portals that assume a computer, an email address and digital
confidence. Many older people depend on a son or daughter to get through them, and many give up.
Tramitia puts what its author learned managing her own family's health paperwork in one place.

## What it does

- Six guided procedures, one question at a time: medical appointment, medicines, authorizations and
  surgeries, claim to the EPS, complaint to the Superintendency of Health (Supersalud), and *tutela*
  (the constitutional lawsuit used to protect the right to health).
- Calculates legal deadlines counting Colombian holidays, and prepares the document as a PDF that the person
  signs and files themselves.
- A library of plain-language guides (`src/content/blog/`), each linking the official source of every rule.
- Designed for older adults: large type by default and a text-size control on every page, high contrast,
  no pop-ups, no cookie banners, no animations for people who turn them off, works on a basic Android phone.

## Principles

1. **Health data never leaves the person's device.** Everything a person types about their case is processed
   in their own browser. The PDF is created on their phone or computer. The server never receives it.
2. **No third parties on the page.** No analytics scripts, no ads, no chat widgets, no external fonts or
   CDNs. A strict Content Security Policy only lets the page talk to tramitia.org.
3. **Privacy is tested, not promised.** An end-to-end test types a marker text into every field of every
   procedure and fails the build if that text appears in any network request. See
   [docs/DATA-AND-PRIVACY.md](docs/DATA-AND-PRIVACY.md).
4. **Rules, not generative AI, decide anything about health.** The product is a deterministic rules engine
   tied to official sources. AI was used to help build and research it, always checked against official
   sources.
5. **Open.** The code is open so that anyone can check how data is protected and reuse the rules engine,
   the deadline calculator with Colombian holidays and the PDF generator.

## How it works (short version)

```
Browser  ── static pages + client-side rules engine + PDF generation (nothing about the case is sent)
   │
   └─ tramitia.org ── Cloudflare Worker (worker/index.ts)
                         ├─ serves the static site (Astro build in dist/) with strict security headers
                         ├─ POST /api/evento        anonymous counters → Workers Analytics Engine
                         └─ /api/lista-espera       waiting list (email + optional fields) → Cloudflare D1
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Every piece of data the project touches, where it
lives, for how long and why: [docs/DATA-AND-PRIVACY.md](docs/DATA-AND-PRIVACY.md).

## Tech stack

- [Astro](https://astro.build) 7 (static output, TypeScript), plain CSS, no UI framework, no client-side
  dependencies beyond [pdf-lib](https://pdf-lib.js.org) for the PDF.
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) with static assets, D1 and Workers Analytics
  Engine. No server-side rendering and no persistent request logs.
- Playwright for end-to-end privacy tests, `node --test` for unit tests (holidays calculator and classifier).

## Run it locally

Requires Node.js 22.18 or newer.

```bash
npm install
npm test                 # unit tests: Colombian holidays and the text classifier
npm run build            # builds the site and runs the privacy audit of the output (scripts/verificar-dist.mjs)
npm run db:local         # creates the local waiting-list table (once)
npm run local            # site + API at http://localhost:8790 (wrangler dev)
npm run test:privacidad  # end-to-end: nothing typed ever leaves the browser
npm run verificar        # everything above in order: types, unit tests, build, end-to-end tests
```

To test the waiting list locally, create a `.dev.vars` file (it is git-ignored):

```
LISTA_ESPERA_ACTIVA=1
ENTORNO=local
ACCESO=publico
```

## Deploying

Production runs on Cloudflare Workers behind the custom domain `tramitia.org` (`www` redirects to it).
It is published by hand from a clean checkout with `npm run verificar` passing first:

```bash
npm run deploy           # npm run build && wrangler deploy
```

The build itself fails if any page contains an inline script or style, a resource from another origin, an
external link without `rel="noopener noreferrer"`, or a mention of a third-party service. Cloudflare
configuration (routes, D1, Analytics Engine, rate limit) is in [wrangler.jsonc](wrangler.jsonc). The
database and dataset identifiers there are resource names, not secrets; there are no secrets in this
repository. The only secret the Worker can use (`CLAVE_PILOTO`, for a closed-pilot mode that is currently off)
is set with `npx wrangler secret put`.

## Repository layout

| Path | What is there |
|---|---|
| `src/pages/` | Astro pages: home, procedure categories, health procedures, blog, legal pages, privacy page, English page |
| `src/landing/` | Markup of the interactive page for funding calls (/convocatorias/) and the English page (/en/) |
| `src/tramites/` | One file per procedure: questions, result and document (see below) |
| `src/cliente/` | Browser code: rules engine, local storage, PDF, anonymous counters, waiting-list form |
| `src/lib/` | Colombian holidays and deadline calculation, text classifier, blog helpers |
| `src/content/blog/` | Plain-language guides, one Markdown file each, with a publication date |
| `public/js/landing.js` | Interactions of /convocatorias/ and /en/ |
| `public/video/` | The animated explainer shown on the home page |
| `worker/index.ts` | The Cloudflare Worker: security headers, `/api/*`, scheduled blog publishing |
| `migrations/` | D1 schema for the waiting list |
| `scripts/` | Build-time privacy audit and blog index, usage report |
| `tests/` | Unit tests and end-to-end privacy tests |
| `reels/` | Scripts and copy for short social videos |
| `docs/` | Architecture and data documentation (English) |

Working documents written in Spanish: [PLAN.md](PLAN.md) (project plan),
[SEGURIDAD-Y-DATOS.md](SEGURIDAD-Y-DATOS.md) (detailed security and Colombian data-protection analysis),
[FUENTES.md](FUENTES.md) (verified rules and official channels), [ESTRATEGIA-BLOG.md](ESTRATEGIA-BLOG.md),
[README.es.md](README.es.md).

## Adding a procedure

Each procedure is a file under `src/tramites/` with its questions, result and document, registered in
`src/tramites/salud/index.ts`, added to `FLUJOS` in `worker/index.ts` and in `tests/privacidad.spec.ts`.
Every new rule must be registered with its official source in `FUENTES.md` before it is published.
Categories (health, pensions, subsidies, …) are in `src/tramites/categorias.ts`.

## Roadmap

1. **Now to mid-2027:** improve the health pilot with 30 to 50 older adults in Pereira (interviews,
   observation, fixes).
2. **Pensions, then subsidies,** as open infrastructure other Latin American countries can adapt.
3. **Reach where older people already are:** WhatsApp voice notes and phone calls, only once there is funding and
   a solid personal-data protection framework in place, because a chat channel means messages pass through a
   third-party platform.
4. **On-device AI experiments:** test whether a small open model can run on the phones older people actually
   own, with every answer tied to an official source. The guides keep working without it.

## Contributing

Issues and pull requests are welcome, especially: corrections to a rule or deadline (please cite the official
source), accessibility problems, and translations. Please do not include real personal or health data in
issues. Before sending a change, run `npm run verificar`; a change that sends anything typed by the user to a
server, or adds a third-party service, will not be accepted. To report a security or privacy problem, see
[SECURITY.md](SECURITY.md).

## License

The source code is licensed under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-or-later).
The written guides, the Tramitia name, logo and wordmark, and the explainer video are not covered by that
license unless a file says otherwise; write to danielamarr.com@gmail.com to reuse them.

Tramitia is an independent project. It is not a government agency, not an EPS or a health provider, and it
does not give legal or medical advice. Always check information against the official sources it links.
