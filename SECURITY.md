# Security policy

Tramitia serves older people and handles a sensitive subject, so security and privacy problems are taken
seriously even though the system is small and, by design, does not receive health data.

## Reporting a vulnerability or privacy problem

Please write to **danielamarr.com@gmail.com** with the subject "Security". Include:

- what you found and where (URL or file);
- steps to reproduce it;
- the impact you think it has.

Please do **not** open a public issue for a vulnerability, and do not include real personal or health data in any
report. We will acknowledge your message as soon as we can and keep you updated until it is fixed. This is a
small independent project run by one person, so there is no bug bounty, but we are grateful and will credit you
if you want.

## What is in scope

- anything that would make text typed by a user leave their browser, or appear in a URL, a request or a log;
- a missing or weakened security header, or a way around the Content Security Policy;
- cross-site scripting, injection or access to the waiting-list data;
- any third-party request made by a page.

## Supported versions

Only the version deployed at <https://tramitia.org> (the `main` branch) is supported.

## What the project already does

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DATA-AND-PRIVACY.md](docs/DATA-AND-PRIVACY.md). There
are no secrets in this repository; the only secret the Worker can use is set with `wrangler secret put` and is
not in the code.
