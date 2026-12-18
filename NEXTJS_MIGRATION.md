# Vite to Next.js migration plan

## Goals

- Preserve the current UnCut design, JSON content, URLs, interactions, contact delivery, and uncommitted media replacement work.
- Replace the hand-written Vite SSR/prerender pipeline with Next.js 16 App Router static rendering.
- Keep Cloudflare Workers deployment through OpenNext and the existing Email Routing binding.
- Improve image delivery, caching, metadata, accessibility, and route-level code splitting without adding a second content source.

## 1. Audit and safe cleanup

- [x] Record the baseline: content validation and contact unit tests pass.
- [x] Treat existing modified/deleted content and media as intentional user work; do not restore or overwrite it from Git history.
- [x] Remove generated `dist/`, `.tsbuild/`, `.wrangler/`, and TypeScript build-cache output.
- [x] Remove the temporary `public/__video-test.html` diagnostic page.
- [x] Remove Vite-only entry points, configuration, prerender scripts, `_redirects`, and the superseded standalone Worker after their Next.js replacements are verified. Retain a slim OpenNext `_headers` file for static caching/security and `worker.ts` for media ranges.
- [x] Keep `scripts/check-content.mjs`, placeholder generation, tests, content guides, and all referenced media.

## 2. Application structure

```text
src/
  app/                         Next.js routes and route metadata
    api/contact/route.ts       Contact API
    api/[...path]/route.ts     JSON 404 for unknown API URLs
    work/[slug]/page.tsx       Static project routes
    services/[service]/page.tsx Static service routes
    layout.tsx                 Document, fonts, metadata, shared shell
    not-found.tsx              Designed 404
    robots.ts                  robots.txt
    sitemap.ts                 sitemap.xml
    manifest.ts                Web app manifest
  components/                  Shared UI, media, and client interactions
  data/                        Existing JSON source of truth and media helpers
  lib/                         SEO, metadata, and contact validation/email logic
  views/                       Reusable page views (not route files)
```

- [x] Add the `@/` import alias and update internal imports.
- [x] Replace React Router links, location, navigation, params, and outlets with Next.js equivalents.
- [x] Keep browser-only animation, menu, media, form, cursor, and smooth-scroll code in explicit client components.
- [x] Render static content and route metadata from Server Components wherever practical.

## 3. Routing and rendering

- [x] Map `/`, `/work`, `/about`, `/services`, `/contact`, and `/book` to App Router pages.
- [x] Add `generateStaticParams` for every project in `projects.json` and every service in `services.json`.
- [x] Add route-level `generateMetadata`; reject unknown dynamic slugs with the designed 404.
- [x] Preserve `/services/websites` and `/demo` permanent redirects plus legacy `.html` clean-URL redirects.
- [x] Replace the custom prerender script with Next.js static generation and generated sitemap/robots/manifest routes.

## 4. Images, fonts, caching, and performance

- [x] Replace content `<img>` elements with `next/image`, explicit dimensions, responsive `sizes`, lazy loading, and eager/preloaded LCP images where appropriate.
- [x] Allow the YouTube thumbnail origin in Next image configuration; pass SVG/data placeholders through unoptimized.
- [x] Configure Cloudflare Images through OpenNext for production optimization and retain modern WebP/AVIF output support.
- [x] Replace global Fontsource CSS with `next/font/local`, limited to the Latin font files and weights the design uses.
- [x] Let App Router split code by route; load below-fold images and third-party video embeds lazily.
- [x] Add immutable caching for Next build assets and explicit revalidation caching for unhashed `/assets/` media.
- [x] Preserve reduced-motion behavior, intrinsic media dimensions, video pause-offscreen behavior, and native byte-range delivery checks.

## 5. SEO and social sharing

- [x] Use the Metadata API for titles, descriptions, canonical URLs, Open Graph, Twitter cards, icons, viewport, and theme color.
- [x] Carry over ProfessionalService, Service, AboutPage, and CreativeWork JSON-LD from the existing content-driven metadata.
- [x] Generate `sitemap.xml`, `robots.txt`, and `site.webmanifest` from the same JSON data.
- [x] Return real 404 status codes with `noindex`; keep canonical URLs out of missing pages.
- [x] Keep the reserved `.example` origin unchanged until the real launch domain is supplied.

## 6. Contact backend and Cloudflare

- [x] Move pure contact validation/formatting into `src/lib/contact.ts` and retain its unit coverage.
- [x] Reimplement body limits, origin checks, JSON errors, validation, honeypot handling, and no-store responses in a Route Handler.
- [x] Read `EMAIL`, `CONTACT_TO`, and `CONTACT_FROM` through OpenNext's Cloudflare context; never expose them to the browser.
- [x] Update Wrangler for OpenNext assets and the Images binding. Wrap `.open-next/worker.js` in `worker.ts` with `run_worker_first` so cached local media answers byte-range requests.

## 7. Verification and rollout

- [x] Run content validation, TypeScript checks, unit tests, and `next build`.
- [x] Build and preview the OpenNext Worker; update and run Playwright route, interaction, SEO, API, and 404 checks.
- [x] Check generated HTML for full page content, one `h1`, canonical/social metadata, JSON-LD, and no hydration errors.
- [x] Verify local/remote images, optimizer responses, cache headers, video playback/range requests, mobile navigation, reduced motion, and contact errors.
- [ ] Before production: replace the reserved site URL/sender, verify Cloudflare Email Routing and Images, populate any configured OpenNext cache, deploy, then smoke-test every sitemap URL.

Rollback remains straightforward until deployment: the migration does not rewrite content JSON or delete the current public media. Deploy only after the Next.js production and OpenNext preview checks pass.

## Verification result

- Next.js production build: passed; 18 public pages plus the designed 404 are generated.
- OpenNext Cloudflare build and production preview: passed.
- Content validation and TypeScript: passed.
- Contact unit tests: 7/7 passed.
- Playwright against the OpenNext Worker: 64/64 passed, including all 18 sitemap URLs, canonical/OG metadata, JSON-LD presence, hydration/console checks, mobile navigation, reduced motion, contact delivery, legacy redirects, and 206 media ranges.
- `npm audit`: 0 vulnerabilities after pinning `terser` 5.51.4.
- Generated diagnostics and obsolete caches were removed; `.next/` and `.open-next/` remain as ignored production-build output.

OpenNext emits a Windows compatibility warning and recommends WSL for optimal reliability; both the adapter build and Worker preview passed on this Windows workspace.
