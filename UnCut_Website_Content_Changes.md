# UnCut Creative Media: Website Content Replacement Spec

Template reference: captainsolo.ca. Content source: UnCut Creative company deck.

**Legend**
- ✎ = copy written or adapted to fit the template (not word-for-word from the deck). Please approve it.
- `[ADD: …]` = the deck does not have this. Fill it in or hide the element.
- `[IMG-xx]` / `[VID-xx]` = asset placeholder (list at the end).

---

## 0. Instructions for whoever edits the code (developer or AI coding tool)

1. Change **content and asset paths only**. Do not change component structure, class names, CSS, animation timings or scroll triggers.
2. Keep every animation: hero reel, giant name marquee, text reveal on scroll, client marquees (two rows, opposite directions), work list hover, reel strip, image strips, stacked "How it works" cards, FAQ accordion, curved footer transition, round "Book a call" button.
3. Marquees loop by duplicating the list. Replace **both copies**.
4. Each placeholder must be a neutral grey box with its ID as a label, at the **same aspect ratio** as the asset it replaces, so layouts and animations don't shift.
5. Check long headlines at mobile width. Reduce text before changing font size.
6. Keep the theme colour `#2563eb`. (Optional: switch to the deck's orange accent.)

---

## 1. Global

### 1.1 Find and replace
| Find | Replace with |
|---|---|
| Solomon Olufelo | Uncut Creative Media |
| SOLOMON OLUFELO (logo/marquee) | UNCUT CREATIVE |
| Solufelo / caaptainsolo | remove |
| work@captainsolo.ca | uncutcreative.co@gmail.com |
| captainsolo.ca | `[ADD: your domain]` |
| Brampton, Canada | Trivandrum, Kerala |
| Brampton, ON | Thiruvananthapuram, Kerala, India |
| GTA / Peel / Kitchener-Waterloo | Kerala ✎ |

### 1.2 Header
- Logo: `[IMG-LOGO]` + **UNCUT CREATIVE**
- Nav: Work · Services · About · Contact · **Book a call**
- Favicon: `[IMG-FAVICON]`

### 1.3 Footer
- Headline: **LET'S CREATE SOMETHING UNCUT** (two or three lines, same animation)
- Round button: Book a call
- Email chip: uncutcreative.co@gmail.com
- Version: 2026 Edition
- Location: Thiruvananthapuram, Kerala
- Phone (add as a column or under Location): +91 9746220825 · +91 8075692460
- Socials: Instagram `[ADD]` · LinkedIn `[ADD]` · Facebook `[ADD]` · YouTube `[ADD]` (remove GitHub)
- More: Music videos · Privacy · Terms (remove Blog and Voice tags)

### 1.4 SEO / meta
- Title: `Uncut Creative Media | Video Production & Advertising, Trivandrum`
- Description: `Creative production house in Trivandrum: TVCs, theatrical ads, short films, music videos and digital marketing.`
- og:site_name: `Uncut Creative Media`
- og:image: `[IMG-OG]`

---

## 2. Home page

### 2.1 Hero
- Background video: `[VID-HERO]` (showreel)
- Recorder overlay: keep `STBY 00:00:00:00`
- Top-right reel link: **Watch showreel ↗** `[ADD: link]`
- Location pill: **Based in / Trivandrum, Kerala**
- Right text: **Video production & advertising** / for modern brands ✎
- Giant marquee: `UNCUT CREATIVE — UNCUT CREATIVE —`
- Hidden H1: `Uncut Creative Media, video production and advertising in Trivandrum`

### 2.2 Problem section
- Eyebrow: SOUND FAMILIAR?
- Headline: **Your brand is better than it looks on screen.** ✎
- Point 1: Ads that look like everyone else's in a crowded market. ✎
- Point 2: One agency for the concept, another for the edit. ✎
- Point 3: A good film that never reaches the right audience. ✎
- Statement: **One crew, start to finish: concept, shoot, edit and promotion.** ✎
- Button: Book a call

### 2.3 Worked with (two marquee rows)
- Row 1: BHIMA JEWELLERS ◆ JBL ◆ SOMANS ◆ LAMIER MATTRESS ◆ AVEX CARGO ◆ RK WEDDING MALL ◆ CKROWN AERO ◆ ALAPATT JEWELLERY ◆ OXYGEN ◆ ARTECH
- Row 2: ASHTAMUDI ◆ BIG FM ◆ GREEN TV ◆ COCHIN SMART MISSION ◆ ARRIVAE ◆ NANOBAG ◆ INTERVIEWBETTER ◆ FOUNDERSBAR ◆ MANORAMA MUSIC

### 2.4 Work list (8 rows, same as template)
| Title | Tag | Link |
|---|---|---|
| BHIMA JEWELLERS | Ad film | /work/bhima-jewellers |
| JBL INDIA | Ad campaign | /work/jbl-india |
| SOMANS LEISURE TOURS | Theatrical ad | /work/somans |
| CKROWN AERO PILOT ACADEMY | TV commercial | /work/ckrown |
| LAMIER MATTRESS | TV & cinema | /work/lamier |
| AVEX CARGO | TV commercial | /work/avex-cargo |
| RK WEDDING MALL | Reels campaign | /work/rk-wedding-mall |
| KUDE NEE | Music video | /work/kude-nee |

Buttons: **All work 8** · **Book a call**

### 2.5 Reels
Five vertical videos: `[VID-R1]` Bhima · `[VID-R2]` JBL · `[VID-R3]` RK Wedding Mall · `[VID-R4]` Somans · `[VID-R5]` Avex Cargo

Quote block (replaces the testimonial):
> We believe every brand has a story worth telling.

Attribution: Uncut Creative Media.
Add a client testimonial here only when you have a real one.

### 2.6 Image strips
- Strip 1 (portrait tiles): `[IMG-S1-01]` to `[IMG-S1-15]`, stills from your ad films
- Strip 2 (square tiles): `[IMG-S2-01]` to `[IMG-S2-15]`, campaign frames and Kude Nee stills

### 2.7 Services (3 columns, same as template)
- **01 AD FILMS**: TVCs, brand films and theatrical ads built around one clear idea and a tight edit. ✎
- **02 FILMS & MUSIC**: Short films and concept-driven music videos, written, shot and edited in-house. ✎
- **03 MARKETING**: Social media, digital and influencer marketing that takes your film to the right audience. ✎
- Link: **All services →**

### 2.8 How it works (4 stacked cards)
The template has 3 cards; your process has 4. Duplicate one card. If the stacking breaks, merge 03 and 04.

| # | Title | Text | Image |
|---|---|---|---|
| 01 | Pre-Production | Concept, script, storyboard, casting and location planning. | `[IMG-P1]` |
| 02 | Production | Direction, shoot, lighting and sound, with one crew from start to finish. | `[IMG-P2]` |
| 03 | Post-Production | Editing, colour grading, sound design, animation and VFX, and final delivery. | `[IMG-P3]` |
| 04 | Promotion | Taking the finished film to people across TV, cinema and digital platforms. | `[IMG-P4]` |

### 2.9 Questions
1. **What does it cost?** Every project is quoted after a short call, based on what you need. ✎
2. **Do you handle the whole production?** Yes. The people who write the concept are the same people grading the final film.
3. **Which languages do you work in?** English, Malayalam and Hindi: scripting, directing and finishing.
4. **Can one film run on TV and in cinemas?** Yes. We can build a single film to run on both. ✎
5. **Do you also market the film?** Yes: social media, digital and influencer marketing, and promotional videos. ✎

---

## 3. Services page (/services)

- Eyebrow: For brands & businesses
- Title: **Services**
- Intro: **Four services. One crew, start to finish.**
- Tabs: Ad Films · Music Videos · Marketing
- How it works: same 4 steps as 2.8

### Packages ("From $" price line replaced by "Quoted after a short call")
The deck has no packages or prices. These three groupings are a draft ✎.

**Ad Film**
Brand films and TV commercials.
- Concept, script and storyboard
- Casting and location planning
- Shoot with lighting and sound
- Edit, colour grade and sound design
- Cut for broadcast, OTT and social
- Button: Ask about Ad Film

**Theatrical**
Cinema-ready ad films.
- Everything in Ad Film
- Scale and pacing built for the big screen
- Cinema sound design
- Animation and VFX as needed
- Button: Ask about Theatrical

**Full Campaign** (badge: Most complete)
Film plus promotion.
- Everything in Theatrical
- Social media content plans and reels
- Targeted digital campaigns
- Influencer marketing
- Promotional videos for launches, offers and events
- Button: Ask about Full Campaign

Artist line: **Artist? We shoot and edit music videos.** See the music videos

### "After launch" block → "Beyond the film. Marketing that reaches people."
**Social Media**: Content plans, reels and campaigns built for the platforms your customers actually use.

**Digital Marketing**: Targeted campaigns that take your film to the right audience and keep your brand visible online.

**Influencer Marketing**: Creator partnerships that put your brand in front of engaged, relevant audiences.

**Promotional Videos**: Short, sharp videos for launches, offers and events.

### Sub-pages
- `/services/video` → Ad Films & Commercials: "Brand films and TV commercials built around one clear idea and a tight edit, cut for broadcast, OTT and social alike." Add Theatrical Ads: "Cinema-ready ad films with the scale, sound design and pacing to hold a theatre audience before the main feature."
- `/services/music-videos` → "Narrative short films for festivals and brand storytelling, plus concept-driven music videos across genres and languages. All written, shot and edited in-house."
- `/services/websites` → rename to `/services/marketing`; use the four marketing blocks above.

---

## 4. About page (/about)

- Eyebrow: About
- Title: **Story, craft and reach** ✎
- Intro: Uncut Creative Media brings together a passionate team of filmmakers, editors and marketers based in Trivandrum, Kerala. From TVCs and theatrical ads to short films, music videos and marketing campaigns, we give every project the same care, from the first idea to the final frame. We believe every brand has a story worth telling, and we tell it in a way people remember.
- Buttons: **Download company deck (PDF)** `[ADD: file]` · **Book a call**

### Counters
| Number | Label |
|---|---|
| 19 | Brands worked with |
| 8 | Featured projects |
| 4 | Core services |
| 3 | Languages |

### "Experience" timeline → "Why Uncut Creative" (remove the dates)
1. **One Crew, Start To Finish**: No hand-offs between agencies. The people who write the concept are the same people grading the final film.
2. **Multilingual By Default**: We work comfortably in English, Malayalam and Hindi, in whichever language your audience speaks.
3. **Built For Speed, Without Cutting Corners**: A small, senior team means fewer layers between you and the people actually making your film.
4. **Real Set Experience, Not A Learning Curve**: Our core team has been making films and ads for years. Uncut is simply the name that experience now works under.

### Education and Awards
Remove both.

### Credits list
Group the 8 projects from 2.4:
- **Ad films & TVC (6):** Bhima, JBL, Somans, CKrown, Lamier, Avex
- **Social (1):** RK Wedding Mall
- **Music video (1):** Kude Nee

### Tools (3 columns)
- **Film:** Concept, script, storyboard, direction, lighting, sound
- **Post:** Editing, colour grading, sound design, animation, VFX
- **Marketing:** Social media, digital, influencer, promotional videos

---

## 5. Work page (/work)

- Eyebrow: Selected work · 8
- Title: **Work**
- Filters: All 8 · Ad films 6 · Social 1 · Music video 1
- Remove the "On YouTube / More credits" block.

Each card uses the title and tag from 2.4, with cover `[IMG-W1]` to `[IMG-W8]`.

---

## 6. Project pages (/work/[slug])

Keep the template layout: title, summary, Role, For, Details, Links, video, next project.

### 6.1 Bhima Jewellers
- Summary: Bhima Jewellers trusted us to bring their ad film to life from start to finish.
- Role: End-to-end production
- For: Bhima Jewellers
- Details: Concept · Script · Shoot · Edit · Colour grading · Sound · Delivery
- Media: `[VID-W1]`

### 6.2 JBL India
- Summary: A multi-film ad campaign for a leading global brand.
- Body: In pre-production we shaped the creative direction and prepared every film for the shoot. On set we focused on the product and the brand's message. Animation and VFX gave each film its final polish, and we worked closely with the JBL team throughout.
- Result: A campaign that was visually striking, cohesive and extremely well received.
- Role: Pre-production · Shoot · Animation · VFX · Post-production
- For: JBL India
- Media: `[VID-W2]`

### 6.3 Somans Leisure Tours
- Headline: Taking a trusted travel brand to the big screen
- Summary: Somans Leisure Tours India Pvt. Ltd. is Kerala's No. 1 outbound tour operator, 28 years in business, Kerala's first ISO-certified outbound operator, and winner of the Times of India's "Most Trusted Tour Operator in Kerala" award.
- Body: They wanted a theatrical ad with the scale to match that reputation: built for a 40-foot screen, not a feed.
- Role: Theatrical ad
- For: Somans Leisure Tours India
- Media: `[VID-W3]`

### 6.4 CKrown Aero Pilot Academy
- Headline: A TVC for future pilots ✎
- Summary: A TV commercial made to inspire young people who dream of a career in aviation.
- Body: Shot and edited for broadcast, with strong visuals, a tight edit and one clear message about what it takes to become a pilot.
- Role: TV commercial
- For: CKrown Aero Pilot Academy
- Media: `[VID-W4]`

### 6.5 Lamier Mattress
- Headline: One TVC, built for TV and cinema
- Summary: A single film to run on both television and cinemas, handled as one job from concept through shoot to final edit.
- Result: Since it started airing, Lamier has seen a real uptick in walk-in enquiries.
- Role: Concept · Shoot · Edit
- For: Lamier Mattress
- Media: `[VID-W5]`

### 6.6 Avex Cargo
- Headline: One message: speed. One audience: the Gulf.
- Summary: A TV ad for NRI and Gulf-bound customers who need to know a shipment will get there fast.
- Body: We built the whole film around a single idea, speed. It is currently airing on TV, and the client's early response has been very positive.
- Role: TV commercial
- For: Avex Cargo
- Media: `[VID-W6]`

### 6.7 RK Wedding Mall
- Summary: A Reels campaign and digital marketing, built to reach couples and families on Instagram.
- Body: Each Reel is shot and edited for short-form viewing, with a strong opening, polished visuals and one clear message.
- Role: Reels campaign · Digital marketing
- For: RK Wedding Mall
- Media: `[VID-W7]`

### 6.8 Kude Nee
- Headline: A romantic music video, made for Valentine's Day
- Summary: A music video featuring K.S. Harisankar, released through Manorama Music.
- Body: It follows a couple choosing to walk life's path together.
- Role: Shoot · Edit
- For: Manorama Music
- Media: `[VID-W8]`

---

## 7. Contact page (/contact)

- Eyebrow: Say hi
- Title: **Got a project?**
- Text: Email us, call us or use the form. Rather talk? Book a free call. ✎
- Email: uncutcreative.co@gmail.com
- Phone: +91 9746220825 · +91 8075692460
- Based in: Thiruvananthapuram, Kerala, India
- Form: Name · Email · What do you need? · Your message · Send message
- Dropdown: TVC / Ad film · Theatrical ad · Short film · Music video · Social media marketing · Digital marketing · Influencer marketing · Promotional video · Other
- Note: We only use your details to reply.

---

## 8. Book page (/book)

- Eyebrow: 30 minutes · free · no prep needed ✎
- Title: **Book a call**
- Embed: `[ADD: your own cal.com link]`
- Fallback: No time that works? Send a message and we'll find one.

---

## 9. Technical cleanup (do before going live)

- [ ] Contact form endpoint sends to **your** inbox (check environment variables and serverless functions)
- [ ] Replace the cal.com booking link
- [ ] Remove or replace analytics, tracking and verification IDs
- [ ] Update JSON-LD / structured data, sitemap, robots.txt, canonical URLs and web manifest
- [ ] Replace Privacy and Terms text with your own
- [ ] Delete the original photos, videos, résumé, blog and voice-tag pages
- [ ] Search the whole code base for `solomon`, `solufelo`, `captainsolo`, `brampton`: zero results

---

## 10. Asset list

| ID | What to supply | Format / shape | Deck page |
|---|---|---|---|
| IMG-LOGO | Uncut logo, light and dark | SVG or PNG | 1 |
| IMG-FAVICON | Logo mark | 512×512 | 1 |
| IMG-OG | Social share image | 1200×630 | 1 |
| VID-HERO | Showreel: landscape, plus tall version for mobile | WebM/MP4 | 3 |
| VID-R1 to R5 | Vertical reels | 9:16 | 8–16 |
| IMG-S1-01 to 15 | Ad film stills | Portrait | 8–16 |
| IMG-S2-01 to 15 | Campaign and music video frames | Square | 11, 14, 17 |
| IMG-P1 to P4 | Behind-the-scenes photos | About 4:3 | new |
| IMG-W1 to W8 | Project covers | Match template | 8–17 |
| VID-W1 to W8 | Project films | MP4/WebM | 8–17 |
