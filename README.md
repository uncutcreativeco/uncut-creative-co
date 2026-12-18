# Uncut Creative Media

UnCut Creative Media's production and advertising website. Built with Next.js 16 App Router and React 19. Public pages are statically generated with route-level metadata, and OpenNext deploys the app to Cloudflare Workers. A Next.js Route Handler validates the contact form and sends it through Cloudflare Email Routing.

All page copy, links and media paths live in the JSON files under `src/data/`. See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for the plain-English editing guide and [NEXTJS_MIGRATION.md](NEXTJS_MIGRATION.md) for the migration plan and verification checklist.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Next.js development server at http://localhost:3000 with local Cloudflare bindings |
| `npm run check-content` | Validate every JSON file, asset path and project reference |
| `npm run typecheck` | TypeScript checks without emitting files |
| `npm run build` | Check content, type-check and build the production Next.js app |
| `npm start` | Serve the Next.js production build at http://localhost:3000 |
| `npm run preview` | Build and run the production-equivalent OpenNext Worker at http://127.0.0.1:8787 |
| `npm test` | Contact validation and email-formatting unit tests |
| `npm run test:e2e` | Playwright checks against the server in `BASE_URL` (default http://127.0.0.1:8787) |
| `npm run deploy` | Build and deploy through OpenNext after completing the launch checklist |
| `npm run cf-typegen` | Regenerate Cloudflare binding types from `wrangler.jsonc` |

`npm run build` always runs `check-content` first, so a broken asset path or an unknown project slug stops the build. Next.js also runs TypeScript validation and statically generates all public routes.

For a full local production check, run `npm run preview` in one terminal and `npm run test:e2e` in another. To test `next start` instead, set `BASE_URL=http://127.0.0.1:3000`; use the OpenNext preview for contact-delivery testing.

## Project structure

```text
src/
  app/                  App Router pages, metadata files and API routes
  components/           Shared UI, optimized images and interactive client components
  data/                 JSON content, typed selectors and media helpers
  lib/                  SEO/metadata and contact validation/email formatting
  views/                Reusable page views (route files stay in app/)
public/assets/          Logos, social card, home media and project media
scripts/                Content validation and optional placeholder generation
test/                   Unit and Playwright checks
next.config.ts          Images, redirects, rewrites, cache and security headers
worker.ts               Thin OpenNext wrapper for cached media byte-range responses
wrangler.jsonc          Custom Worker entry, Images and Email Routing bindings
```

## Content files

| File | What it controls |
|---|---|
| `src/data/global.json` | Site identity, origin, contact details, navigation, footer, shared labels, SEO entity data, manifest and robots values |
| `src/data/home.json` | Home sections and the project slugs shown there |
| `src/data/services.json` | Services page, packages and service sub-pages |
| `src/data/about.json` | About page, counters, reasons and credit groups |
| `src/data/work.json` | Work page header, filters and case-page labels |
| `src/data/projects.json` | Every project; the single source of truth for project details and routes |
| `src/data/contact.json` | Contact page, form labels, options and API messages |
| `src/data/book.json` | Book-a-call page and calendar embed |
| `src/data/legal.json` | Reserved privacy/terms copy; no legal route is exposed while unfilled |
| `src/data/imageSizes.json` | Intrinsic image dimensions used to reserve layout space and describe social images |

`src/data/types.ts` describes the JSON contracts, `src/data/index.ts` loads it and derives counts and filters, and `src/data/media.ts` supplies labelled placeholders when media is empty.

## Routes

- `/`, `/work`, and one `/work/<slug>` page per entry in `projects.json`
- `/services`, `/services/video`, `/services/music-videos`, `/services/marketing`
- `/about`, `/contact`, `/book`
- `/services/websites` permanently redirects to `/services/marketing`; `/demo` redirects to `/`
- Legacy `.html` URLs permanently redirect to clean URLs
- Removed blog, voice-tag and unfilled legal URLs return the designed 404 with `noindex`

Adding a project to `projects.json` automatically adds its `/work/<slug>` static page and sitemap entry. No route file needs editing. The current content generates **18 public pages plus the 404**.

## Media, fonts and caching

- `public/assets/global/`: colour/ink logo variants, favicon, Apple touch icon and share image.
- `public/assets/home/`: hero showreel, reels, gallery and process images.
- `public/assets/projects/`: project covers, posters and local fallback films.

Each media field accepts a local path, a hosted `https://` file, or a YouTube/Vimeo page link. Images use `{ "src": "...", "alt": "..." }`. Videos add an optional `poster` (required for local files), an optional `webm`, and a `ratio`. Empty sources render labelled grey placeholders at stable aspect ratios.

Content images use `next/image` with explicit dimensions and responsive `sizes`. YouTube and Vimeo thumbnails are optimized through configured remote patterns; other remote images remain usable without optimizer configuration. The Cloudflare `IMAGES` binding performs production optimization and can incur Cloudflare Images usage charges. Next build assets are immutable; unhashed `/assets/` responses use one-day caching with stale-while-revalidate.

Oswald and IBM Plex Sans are self-hosted and preloaded through `next/font/local`, limited to the Latin files and weights used by the design.

To regenerate review placeholders, install FFmpeg and run:

```sh
node scripts/generate_placeholders.mjs
```

If FFmpeg is not on `PATH`, set `FFMPEG` to its executable path first. Review the script's curated asset list before regenerating so existing approved media is not overwritten.

## SEO

The Metadata API generates route-specific titles, descriptions, canonical URLs, Open Graph cards, Twitter cards, icons and noindex rules. Server-rendered JSON-LD covers the business, services, About page and projects. `sitemap.xml`, `robots.txt` and the web manifest are generated from the same JSON content. The existing `/site.webmanifest` URL is preserved through a rewrite to Next's manifest route.

## Before launch

The repository intentionally uses the reserved origin `https://uncutcreative.example`; it is not a deployable public domain.

1. Replace `site.url` in `src/data/global.json` with the real origin. Metadata, canonical URLs, JSON-LD, manifest, robots and sitemap all read it from there.
2. Configure the real custom domains in `wrangler.jsonc` and add any desired `www` redirect as a Cloudflare rule or in `next.config.ts`.
3. Verify `uncutcreative.co@gmail.com` as the Cloudflare Email Routing destination and replace `CONTACT_FROM` with a sender on the verified domain.
4. Enable Cloudflare Images for the zone and verify the `IMAGES` binding and expected usage costs.
5. Add a Cal.com event URL to `book.page.embedUrl` to enable the `/book` embed. Until then, the page shows only its contact fallback.
6. Add real social URLs to `socials` in `global.json`, a showreel URL to `home.hero.showreel.url`, and a deck path to `about.page.deck.url`; their controls stay hidden while these values are empty.
7. Supply approved Privacy and Terms copy in `legal.json`, then add their footer links in `global.footer.legalLinks`.
8. Replace labelled placeholders in `public/assets/`, review mobile headlines, and run content, type, unit, build and browser checks.
9. Check analytics/verification settings, structured data, canonical URLs, the manifest and generated sitemap against the final domain. Verify video byte-range responses on the production domain, especially for iOS Safari.

The theme colour remains `#2563eb`. The migration preserves the current component CSS, content, media paths, animation timings and scroll triggers.
