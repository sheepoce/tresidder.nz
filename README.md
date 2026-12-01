# tresidder.nz

Static site in `site/`, deployed to Vercel (project `tresidder`). The contact form is a small Vite/React bundle built from `contact/` into `site/contact-assets/`, with the API in `api/contact.mjs`.

This branch holds the December 2026 update: published pricing, Site Care, Auckland contact details, a wider portfolio and two service pages (`/websites/`, `/portal-discovery/`).

Note: the repository does not yet hold the full source. The contact app (`contact/`, `api/`, `worker/`), `package.json`/lockfile and the original images (`ft-logo.png`, `share-preview.jpg`, `work/*.jpg`) still live only in the Vercel deployment and on the local machine. Add them here before treating this repo as the source of truth.

Deploying from this repo: the Vercel project is not Git-connected, so the preview was created with the Vercel API using the existing deployment's files plus `fetch-site-update.cjs`, which pulls the changed files from a pinned commit of this repo at build time and checks each one by SHA-1. Once the full source is in this repo (or deployed from your local copy with these files merged in), that script and `fetch-work-images.cjs` can be removed.
