# tresidder.nz

Static site in `site/`, deployed to Vercel (project `tresidder`). The contact form is a small Vite/React bundle built from `contact/` into `site/contact-assets/`, with the API in `api/contact.mjs`.

This branch holds the December 2026 update: published pricing, Site Care, Auckland contact details, a wider portfolio and two service pages (`/websites/`, `/portal-discovery/`).

Note: the repository does not yet hold the full source. The contact app (`contact/`, `api/`, `worker/`), `package.json`/lockfile and the original images (`ft-logo.png`, `share-preview.jpg`, `work/*.jpg`) still live only in the Vercel deployment and on the local machine. Add them here before treating this repo as the source of truth.

New portfolio screenshots are fetched at build time by `fetch-work-images.cjs`, pinned to a commit and checked by SHA-1.
