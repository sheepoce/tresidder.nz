# Site to-do

## Waiting on Freddie
- [ ] **Add the O2D film-prop work to the site.** Freddie is getting production details, credits and stills. Possible angle: custom apps for film sets (NEON Feed, phone and alarm props, Echo display, maps), with what each prop did on set. Check what can be shown publicly before using production names or stills.
- [ ] Confirm the Site Care inclusions on the pricing cards.
- [ ] Collect testimonials from past clients.

## Next session (2 Dec 2026)
- [ ] **Client logo wall.** Gather logo files (SVG preferred) and permission to show each one. Starting list: Real Wood, KBL, Trapeze Volant, TaxSpace, ELoanz, O2D. The CSP only allows images served from the site itself (`img-src 'self'`), so the logos need to be added to the site's own files.

## Before going live
- [x] Promote the preview deployment once Freddie approves (done 10 Dec).
- [ ] Add the full source to this repo (contact app, `package.json`, original images) so it becomes the source of truth.

## Demos (demo.tresidder.nz)
- Live: /crm/ (Northbank Finance), /tasks/ (Docket), /portal/ (Tidemark Testing). All fictional, in-memory, reset on reload.
- Served by the Cloudflare Worker `tresidder-demos` from `demos/` at the commit in its `COMMIT` binding. To update: push, then change `COMMIT` in the Worker settings. Bump `?v=` on asset links in the demo HTML when CSS or JS changes.
- Homepage "Tools I've built" section links to them. Screenshots: site/work/tool-*.webp.

## Live
- 16 Dec 2026 (NZ): first-screen update deployed to production from branch first-screen-preview (see below for deployment id). Rollback: promote dpl_6F6Y823SmLdtNxEtTUyCx1ZVfp9k in Vercel.
- 10 Dec 2026: site update deployed to production (dpl_CJdQazfCmuvnApMUY5aJzzAEwwjw, files pinned to c688fcf).
- Rollback: promote the previous production deployment dpl_bc9YZ4BS6Wd33pqqyex32oNbWtNh in Vercel.
- 10 Dec 2026 (12:57): pricing redesign (blue feature card) deployed to production (dpl_6F6Y823SmLdtNxEtTUyCx1ZVfp9k, files pinned to 65edade). Rollback: promote dpl_CJdQazfCmuvnApMUY5aJzzAEwwjw.
