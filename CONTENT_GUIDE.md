# Content guide

This site reads all of its words, links and media paths from the JSON files in `src/data/`. You do not need to edit React components to change normal content.

After any edit, run:

```sh
npm run check-content
```

It tells you if a field is missing, an asset path does not exist, a project slug is repeated, or a page refers to a slug that is not in `projects.json`. `npm run build` runs the same check automatically.

---

## 1. Which file changes which page

| File | Page or area |
|---|---|
| `global.json` | Site name, web address, email, phone numbers, navigation, menu, footer, social links, shared button labels, the 404 page, search-engine details, the app manifest and `robots.txt` |
| `home.json` | Home page: hero, problem section, clients, work list, reels, quote, image strips, services, process cards and FAQ |
| `services.json` | Services overview, the process, packages, marketing blocks and the three service sub-pages |
| `about.json` | About page: introduction, counters, reasons to choose UnCut, credit groups, tools and languages |
| `work.json` | Work page heading, filter labels, and the labels used on individual case-study pages |
| `projects.json` | Every project: title, client, role, summary, story, category, details, cover, films and links |
| `contact.json` | Contact page, form labels, service options, success and error messages, and the email the Next.js API route sends |
| `book.json` | Book a call page and the calendar embed |
| `legal.json` | Privacy policy and terms of service |

Contact details (email, phones, location) belong only in `global.json`. Project details belong only in `projects.json`; the home and work pages refer to projects by `slug`.

---

## 2. Editing text

1. Open the JSON file for the page.
2. Change the text inside the quotes.
3. Keep the quote marks, commas and brackets exactly where they are.
4. Save the file and run `npm run check-content`.

For example, to change the home page problem headline:

```json
"problem": {
  "lines": ["Your brand is better than it looks on screen."]
}
```

`lines` is an array. Each item appears on its own line. Add or remove items and the layout adapts. Do not put HTML tags in the JSON.

Text that has several highlighted lines — hero roles, footer headlines — uses the same array pattern (`roleLines`, `headline`).

Titles and descriptions for search engines and social sharing are in each page's `meta` block:

```json
"meta": {
  "title": "Page title",
  "description": "One or two sentences.",
  "image": "/assets/global/IMG-OG.png"
}
```

The share image path is site-relative and must exist under `public`.

---

## 3. Replacing images and videos

Any media field accepts a local file, a hosted file, or (for video) a YouTube/Vimeo link.

**Local file** — put it in `public/assets/global`, `public/assets/home` or `public/assets/projects`:

```json
{ "src": "/assets/home/IMG-P1.webp", "alt": "Description of the image" }
```

```json
{
  "src": "/assets/projects/VID-W1.mp4",
  "poster": "/assets/projects/VID-W1.webp",
  "alt": "Description of the film",
  "ratio": "16/9"
}
```

**Hosted file** — a direct link to the image or video file:

```json
{ "src": "https://cdn.example.com/photos/campaign.webp", "alt": "Description of the image" }
```

```json
{
  "src": "https://cdn.example.com/films/campaign.mp4",
  "alt": "Description of the film",
  "ratio": "16/9"
}
```

**YouTube or Vimeo** — paste the normal page link into a video `src`. No download is needed:

```json
{ "src": "https://www.youtube.com/watch?v=VIDEO_ID", "alt": "Description of the film" }
{ "src": "https://youtu.be/VIDEO_ID", "alt": "Description of the film" }
{ "src": "https://www.youtube.com/shorts/VIDEO_ID", "alt": "Description of the film" }
{ "src": "https://vimeo.com/VIDEO_ID", "alt": "Description of the film" }
```

These become privacy-friendly embeds. The moving versions (hero and home reels) autoplay muted and loop; the Work list floats the project's cover on hover, and the project page shows player controls. YouTube uses its own thumbnail, so `poster` is optional. For Vimeo or a hosted file, add a `poster` if you want a particular still; otherwise a labelled grey placeholder is used behind it.

Rules:

- Local paths must start with `/assets/` and the file must exist. `npm run check-content` checks this.
- Hosted links must start with `https://`. The content check validates the address, but it cannot open it, so make sure the link is public and permanent.
- A local video file needs a `poster`. Hosted videos and YouTube/Vimeo links do not.
- `ratio` should match the film's own shape, written `width/height`: `16/9`, `9/16` for a vertical reel, or `2.34/1` for a widescreen film. It sizes the case-study player before the film loads, and the home reel card takes its shape from the preview's ratio. A Vimeo film also corrects the case player once its player reports the real size.
- `webm` is only useful for direct video files.
- `imageSizes.json` is only for local images. It lets the image strips reserve their exact shape and supplies social-image dimensions. Hosted images use the section's default shape, so they do not need an entry.
- Use an empty `src` (`""`) while final media is missing. The site shows a labelled grey placeholder at the correct size.
- Write real `alt` text for meaningful media. Decorative images can use `""`.

If you add local images and want the strips to reserve their exact shape, add `[width, height]` to `imageSizes.json`. Next.js generates responsive image sizes automatically. YouTube and Vimeo image hosts are already configured; other HTTPS images keep their original URL. To optimize another host, add it to `next.config.ts` and `src/components/ContentImage.tsx`.

To make the review-only grey placeholders again, run `node scripts/generate_placeholders.mjs` (FFmpeg required).

---

## 4. Adding or removing a project

Open `projects.json` and add an object to the `projects` array:

```json
{
  "slug": "new-project",
  "title": "NEW PROJECT",
  "headline": "A short case-study headline",
  "client": "Client name",
  "role": "What we did",
  "summary": "One or two sentences shown on cards and at the top of the case study.",
  "body": ["First story paragraph.", "Second story paragraph."],
  "category": "ad-film",
  "kind": "Ad film",
  "details": ["Concept", "Shoot", "Edit"],
  "cover": { "src": "/assets/projects/IMG-W9.webp", "alt": "New project cover" },
  "video": { "src": "/assets/projects/VID-W9.mp4", "poster": "/assets/projects/VID-W9.webp", "alt": "New project film", "ratio": "16/9" },
  "preview": { "src": "/assets/projects/VID-W9.mp4", "poster": "/assets/projects/VID-W9.webp", "alt": "New project preview", "ratio": "16/9" },
  "links": []
}
```

- `cover`, `video` and `preview` accept any of the media forms above, so a YouTube or Vimeo link works in `video` without a poster.
- `slug` must be unique, lowercase, and use hyphens: `my-new-project`.
- `category` must be `ad-film`, `social` or `music-video`.
- `headline` is optional. Without it, the case page uses `title`.
- `body` can be an empty array `[]` if there is no story yet.
- `links` can be an empty array or a list of `{ "label": "...", "href": "https://..." }`.

A new project automatically gets:

- a `/work/<slug>` page,
- a place in the Work grid and its filter count,
- a sitemap entry on the next build.

To show it on the home page, add its slug to `home.json`:

```json
"workList": { "label": "Work", "slugs": ["new-project"] }
```

The same applies to the home reels row:

```json
"reels": { "label": "Reels", "slugs": ["new-project"] }
```

The home page count ("All work 8") comes from the list, so never type the number by hand.

Removing a project: delete its object from `projects.json`, then remove its slug from `home.json` if it is listed there. Run `check-content`; it will name any slug that no longer exists.

---

## 5. Adding or removing FAQ items

Open `home.json`, find `faq.items`, and add:

```json
{ "q": "Your question?", "a": "The answer." }
```

The section and its count update automatically. The same array pattern is used for packages, process steps, services and marketing blocks.

---

## 6. Lists and counts

Items are always stored as arrays. Add or remove one and the page adapts; do not add numbers to the copy.

Counts that are calculated for you include:

- Work filter totals.
- The home "All work" number.
- About page statistics (clients, projects, core services, languages).
- Credit group totals.
- Sitemap and route counts for projects.

The About counters are defined in `about.json` with a `source`:

```json
{ "label": "Brands worked with", "source": "clients" }
```

Valid sources are `clients`, `projects`, `coreServices` and `languages`.

---

## 7. Empty values that stay hidden

These are intentionally empty until real information is supplied. Their controls are hidden, not broken:

| Value | File | What to add |
|---|---|---|
| `site.url` | `global.json` | The real public origin, for example `https://uncutcreative.com` |
| `socials` | `global.json` | Instagram, LinkedIn, Facebook, YouTube links |
| `footer.legalLinks` | `global.json` | Privacy and terms links, after the copy is approved |
| `home.hero.showreel.url` | `home.json` | A full showreel link |
| `about.page.deck.url` | `about.json` | A company deck PDF URL |
| `book.page.embedUrl` | `book.json` | A Cal.com event URL |
| `legal.privacy.body` / `legal.terms.body` | `legal.json` | Approved legal copy |

Media `src` values can also stay empty. A labelled placeholder appears in the correct slot until a file is supplied.

---

## 8. Preview and publish

Local preview:

```sh
npm run dev
```

Open http://localhost:3000. Next.js loads the local Cloudflare bindings used by the contact API.

For a production-equivalent Cloudflare preview, run:

```sh
npm run preview
```

That builds and serves the OpenNext Worker at http://127.0.0.1:8787.

Before publishing:

```sh
npm run check-content
npm run build
npm test
```

Then deploy with:

```sh
npm run deploy
```

`npm run deploy` builds first, so the content check runs again.

---

## 9. What is still needed from the client

1. The real domain name.
2. Social media URLs.
3. A showreel URL.
4. A company deck PDF.
5. A Cal.com booking link.
6. Approved Privacy Policy and Terms of Service text.
7. Final images and films to replace the labelled placeholders.
8. A verified Cloudflare Email Routing destination and sender address.

Do not type `[ADD: …]` into the JSON. Leave the value as `""` (or an empty array), and the matching control stays hidden until the real value is ready.
