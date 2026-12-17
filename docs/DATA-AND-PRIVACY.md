# Data and privacy

**Rule zero: in the pilot, Tramitia does not receive or store health data.**

Everything a person types about their case (their EPS, the medicine, the surgery, their name and ID number for
the document) is processed inside their own browser and never travels to Tramitia's servers. The PDF is also
created on their phone or computer. This is deliberate: the safest data is data you never have. If the server
never receives health data, it cannot leak, be sold or be misused from our side, and legal compliance becomes
much simpler and checkable.

Colombian law treats health data as sensitive (Ley 1581 de 2012, art. 5 and 6), and the people Tramitia serves
are often older adults on shared devices with less digital experience, so the project is designed to need as
little personal data as possible. The detailed legal analysis (in Spanish) is in
[../SEGURIDAD-Y-DATOS.md](../SEGURIDAD-Y-DATOS.md). This document is a plain-English summary for developers,
reviewers and funders. It is not legal advice and has not yet been reviewed by a data-protection lawyer.

## Data inventory

| Data | Reaches Tramitia? | Where it lives | For how long | Notes |
|---|---|---|---|---|
| The case: story, EPS, medicine, surgery, diagnosis | **No** | Only in the person's browser | Erased when the tab closes, unless the person chooses to save it (see below) | Diagnosis is optional in every document |
| Name, ID number, address, phone typed for the document | **No** | Only in the browser | Same as above | |
| The generated PDF | **No** | Created and downloaded on the device | The person decides | Generic file name, no personal data in it |
| Page views and anonymous events (flow started or finished, PDF downloaded, "was this useful?") | Counters only | Cloudflare Workers Analytics Engine | 3 months | No cookies, no identifiers, no IP, no free text. See below. |
| Technical request data (IP address, page, browser) | Processed by Cloudflare to deliver the site | Cloudflare | Minimum possible; Workers Logs are off, so request logs are not persisted by the project | Cloudflare is a processor |
| Email sent to info@tramitia.org | Yes, if the person writes | The project's mailbox | 6 months, then deleted | The auto-reply asks people not to send health data |
| Waiting list for a future family product (email; phone, name and city optional) | Yes, **only with an explicit consent checkbox** | Cloudflare D1 (`migrations/`) | Until the product launches or the person asks to leave | Stores the consent text version and date as proof. Never health data. **Currently switched off in production.** |
| Interviews and usability tests (planned) | Yes, with signed informed consent | Anonymized notes | For the duration of the pilot | Recording only with separate consent |

There is no user account system, no login for the public, no cookies and no advertising or tracking.

## How the case stays on the device

1. **Nothing about the case goes in the page address.** No query string or hash. Between screens the case
   is passed in memory.
2. **No form posts the case anywhere.** There are no forms with a server `action` and no `fetch` that carries
   case content. The only network calls from the browser are `/api/evento` (counter names) and
   `/api/lista-espera`.
3. **Strict Content Security Policy.** `connect-src 'self'`: even if code were added by mistake, the browser
   would block sending data to another site.
4. **Shared devices.** By default the case lives in `sessionStorage` and is erased when the tab closes. A
   "Save on this device" checkbox, unchecked by default, warns "don't check it if other people use this phone
   or computer"; if checked, the case goes to `localStorage` and is erased automatically after 30 days. A
   "Delete my data from this device" button is always visible. Sensitive fields use `autocomplete="off"`.
5. **No third parties.** No Google Fonts (fonts are served from the same origin), no analytics script,
   no pixels, no embedded video or maps, no chat widget, no session-replay tool.
6. **Minimum necessary.** The diagnosis is optional; no attachments (medical records, photos of orders) are
   requested or uploaded; sharing on WhatsApp shares only a link to the general guide.

Implemented in `src/cliente/almacen.ts` (storage), `src/cliente/motor.ts` (engine), `src/cliente/pdf.ts`
(PDF) and `worker/index.ts` (what the server accepts).

## What the server accepts

**Anonymous counters (`POST /api/evento`).** The Worker accepts only:

- an event name from a closed list (page view, arrival, procedure started or finished, PDF downloaded,
  print, copy, "useful yes/no", classifier result, waiting-list signup, guide useful yes/no, share,
  calculator use, video opened);
- a procedure or category from a closed list, or a page path matching a fixed pattern;
- a traffic source from a closed list (direct, internal, Google, Bing, WhatsApp, Facebook, Instagram, X, other).

It also records a coarse device type (phone, tablet or computer, derived from the user-agent and not stored
as such) and the two-letter country code that Cloudflare provides. Anything outside the closed lists is
discarded. It never stores an IP address, free text or an identifier. If the browser sends Do Not Track or
Global Privacy Control, the browser code (`src/cliente/analitica.ts`) does not send even these counters.

**Waiting list (`POST /api/lista-espera`).** Email is required; phone, name and city are optional. The request
must include an explicit consent flag, and the database stores the version of the consent text and the date.
Duplicate emails are ignored. The endpoint is rate limited (5 per minute per client; the IP is used in memory
only). The list is switched off in production at the time of writing.

## Verification: privacy is tested

Promises about privacy are only worth something if they can be checked. This repository checks them
automatically before anything is published:

- **End-to-end privacy test** (`tests/privacidad.spec.ts`): for each of the six procedures, a browser fills
  every field with a marker text and intercepts every network request. The build fails if the marker appears
  in any URL or request body, if the page contacts any origin other than its own, or if the browser reports a
  Content Security Policy violation. It also checks that "delete my data" removes the case from the device and
  that the waiting-list form sends only the documented fields.
- **Build-time audit of the output** (`scripts/verificar-dist.mjs`): fails the build on inline scripts or styles,
  resources from other origins, links to other sites without `rel="noopener noreferrer"`, mentions of
  third-party services, and JavaScript that calls anything other than `/api/`.
- **Headers** are set in one place (`worker/index.ts`, `cabecerasSeguridad`) so no response can skip them.

Run all of it with `npm run verificar`.

## Roadmap constraints on data

Any feature that would store health data (accounts, saved cases, reminders) is **not built** until these are in
place, in this order of importance:

1. a written privacy impact assessment reviewed by a data-protection lawyer;
2. a formal data controller and an updated policy;
3. explicit, separate consent for sensitive data that is never pre-checked, with proof stored (date, time,
   exact text version), and a service that works without requiring health details;
4. application-level encryption of sensitive fields, nobody on the team reading cases by default, and
   reminders that carry no health details;
5. a processing contract with every provider, deletion within 30 days of closing an account, and an
   independent security test before opening accounts to the public.

If AI is added, the same applies plus a risk assessment under the Colombian regulator's guidance for AI and
personal data (SIC Circular Externa 002 de 2024). The plan is to test small open models **on the device**, so
that people can get help in their own words without their data ever leaving it.

A WhatsApp or phone channel would change the privacy model, because messages would pass through a third-party
platform. It is planned only after funding and a strong protection framework exist.

## Colombian legal context (summary)

Ley 1581 de 2012 (personal data) and its regulations apply: health data is sensitive and its processing is
prohibited unless an exception such as explicit consent applies; sensitive data may not be a condition for
a service; security incidents must be reported to the Superintendencia de Industria y Comercio (SIC) within
15 business days. Because the case never leaves the person's device, Tramitia's working analysis is that it
does not process that data, but this conclusion still needs to be confirmed by a lawyer. The waiting list does
process personal data (contact details) and is handled under an explicit consent.

## Reporting a problem

See [../SECURITY.md](../SECURITY.md). To exercise data rights (access, correction, deletion) write to
danielamarr.com@gmail.com or info@tramitia.org.
