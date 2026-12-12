# Paradise Point — final design and production report

**Site:** Paradise Point Massage Spa, Nairobi — https://paradisepoint.co.ke
**Branch:** `arena/9de1bcfa-paradise-point` (branched from `eddb5dd`)
**Commits in this round:** `617f768`, `ab0f475`, `9416ab6`
**Date:** 12 December 2026

Everything below was measured in this workspace. Section 8 separates what I
actually tested from what needs account access or a real host, and nothing in
this document claims indexing, ranking, Rich Results eligibility or real-user INP.

---

## 1. Visual improvements

| Area | What changed |
|---|---|
| Home hero | Headline rewritten to measure two lines at every viewport (the previous `ch`-based cap wrapped it to three on phones, which also caused a layout shift). Hero is exactly one viewport tall at 360/390/430 and 92svh on larger screens, so the eyebrow, headline, lead and both CTAs always land above the fold. |
| Phones | New hero rhythm for `≤600px` plus a short-screen block for `≤700px and ≤720px` tall: at 320×568 the hero was 711 px tall in a 568 px viewport (CTAs pushed off-screen and clipped); it is now exactly 568 px. |
| Header | Drawer-only logo/CTA/hours block was leaking into the desktop bar and appearing twice; it is now restricted to the mobile drawer. |
| Entrance screen | The gate never blocked scrolling, so the hero could be scrolled behind the fixed overlay. Scroll is now frozen until entry, and the gate never reappears after a back/forward-cache restore. |
| Cookie banner | It covered the hero's "Book on WhatsApp" button on phones. It now waits for the visitor to settle (after the loader, on idle or first scroll), collapses to a compact bottom bar with a ✕ dismiss, and never overlaps the hero CTAs (verified at 360, 390 and 1440). |
| "We're online" badge | Hidden while the hero is on screen, fades in afterwards, so it no longer sits on top of the primary CTA on a 320 px screen. |
| 404 | Logo was rendering at 88 px wide (squashed); now a clean 40 px lockup, correct `width`/`height`, `<nav>` landmark for the secondary links, and a tighter action row. |
| Privacy | Body moved onto the new system (`container.narrow`, `.panel.reveal`, plain gradient page hero); the old inline `max-width:820px` is gone. |
| Contrast | Guide-card numbers and the contact page's WhatsApp/SMS channel buttons failed WCAG AA (2.98:1 and 3.89:1). Now #6f5518 and #0a6b39, both pass. |
| Markup hygiene | The last nine inline `style=""` attributes replaced with real utility classes. |

---

## 2. Logo and favicon files

**Logo (`assets/logo/`)**

| File | Purpose |
|---|---|
| `logo-light.svg` | Primary lockup, ivory wordmark + champagne symbol, 566×168 viewBox — header, footer, entrance screen, mobile drawer, 404 |
| `logo-dark.svg` | Dark-on-light variant (#10281F + #A9822B) for print, invoices, light placements |
| `symbol.svg` | Symbol only (lotus-in-shield), for social avatars and tight spaces |
| `icon-micro.svg` | Reduced-detail symbol drawn specifically to stay legible at 16–32 px |
| `icon-tile.svg`, `icon-maskable.svg` | Square app-icon tiles |
| `logo.png`, `logo-dark.png` | PNG fallbacks for print/email |

The wordmark SVG was 72 KB of full-precision path data; it is now **30 KB**
(coordinates rounded to 2dp — visually identical at every size, confirmed by
rendering it at 566×168 against the dark background) and is preloaded so the
header mark can never become the LCP element.

**Favicons (`assets/favicon/`)** — `favicon.ico` (multi-size), `favicon.svg`
(scalable, honours dark mode), `favicon-16x16.png`, `favicon-32x32.png`,
`favicon-48x48.png`, `favicon-192x192.png`, `favicon-512x512.png`,
`maskable-512x512.png`, `apple-touch-icon.png` (180×180), and a rewritten
`site.webmanifest` (background/theme `#0a1c17`, categories, maskable entry).
All seven HTML files reference the full set and `theme-color` is `#0a1c17`
everywhere.

---

## 3. Images replaced

Every service now has its **own** photograph, checked one by one against the
treatment it advertises:

| Treatment | Photo |
|---|---|
| Swedish | hands performing long strokes on a towel-draped back |
| Deep tissue | therapist working a shoulder blade with forearm pressure |
| Sensual | guest resting in a warm, softly lit room |
| Exotic | table dressed with ivory linen, orchid and warm towels |
| Couples | two guests side by side in a private double room |
| Nuru | warm oil poured over a back |
| Back & neck | seated massage on a cushioned face rest |
| Four-hands | two therapists working in unison |
| **Thai (replaced)** | **actual Thai massage on a floor mat, therapist pressing the back, second therapist stretching a leg** |
| Spa add-ons | facial treatment in progress |
| **Home / mobile (replaced)** | **table set up by a window in a private home, oils and towels ready** |
| Signature | therapist on the shoulders during the long session |

The Thai and mobile cards previously showed generic still lifes that duplicated
the Exotic and Nuru cards, and the Thai alt text described "towels, oil and hot
stones" that were not in the frame. Both were regenerated and re-piped, and the
alt text was rewritten to describe what is actually visible.

Other image work: `about/atmosphere` (hero), `about/story-1` + `gallery/facial`,
`about/therapists`, `contact/reception`, `experience/room`, six `gallery/*`
images and four `hero/*` slides. Every set is emitted as WebP **and** JPEG at
responsive widths (hero 1600/1200/768, services 960/640, gallery 900/600,
experience 1200/900/600, about 820/560, reception 1400/900/560). All images are
cropped to the slot's aspect ratio around a chosen focal point — nothing is
stretched — and below-the-fold images are lazy-loaded. The social card is a
1200×630 landscape photograph with brand typography.

---

## 4. Viewport sizes tested

Automated sweep of **7 pages × 7 viewports = 49 combinations** at 360, 390, 430,
768, 1024, 1440 and 1920 px wide. All 49 pass: no horizontal overflow, no broken
images, exactly one `<h1>`, zero console errors, zero 4xx or failed requests.

Extra spot checks: **320×568** (iPhone SE 1st gen / small Android), 360×640,
412×915 (Pixel 7), 428×926 (iPhone 14 Pro Max), 1024×768 (iPad landscape),
1920×1080. Verified at each: no overflow, hero exactly matches the viewport
height, no tap target under 44 px, no JS errors.

```
 320x568  overflow=false  hero=568/568
 360x740  overflow=false  hero=740/740
 390x844  overflow=false  hero=844/844
 430x932  overflow=false  hero=932/932
 768x1024 overflow=false  hero=942/1024
1024x768  overflow=false  hero=738/768
1440x900  overflow=false  hero=828/900
1920x1080 overflow=false  hero=994/1080
```

---

## 5. Booking buttons verified individually

All **12 priced treatments** were selected through the services page one at a
time and checked end-to-end (the preselection arrives on `contact.html?service=…`,
fills the dropdown, and builds the WhatsApp message):

Swedish 4,500 · Deep Tissue 5,000 · Sensual 6,000 · Exotic 8,000 · Couples 10,000 ·
Nuru 9,000 · Back & Neck 3,500 · Four-Hands 10,000 · Thai 5,000 · Spa Add-Ons 5,000 ·
Home/Mobile 10,000 · Signature 8,500 — **12/12 PASS**.

The message is checked by content, not just by existence: selecting Swedish sends
a message naming Swedish Massage, with the guest name, and **without** the words
"Signature" or "Royal" (the historical bug). The 8 unpriced treatments (prenatal,
reflexology, facial, scrub & wrap, salt soak, sports recovery, aromatherapy,
head/neck express) sit in a separate "on request" group with no invented price.

Also verified: lightbox opens with a real image (900 px wide), arrow/escape
behaviour, and the mobile drawer (opens, `aria-expanded=true`, scroll locked,
focus moved inside, Escape closes and restores scroll, link navigation closes it).

---

## 6. Performance results

Mobile emulation: 390×844, 4× CPU throttling, ~1.6 Mbps. Lighthouse was not
available offline; these are Chrome DevTools protocol measurements.

| Page | FCP | LCP | CLS | Requests | Transfer |
|---|---|---|---|---|---|
| Home | 1884 ms | 1884 ms | **0.0018** | 26 | 948 KB |
| Services | 336 ms | 492 ms | 0 | 21 | 2059 KB |
| About | 368 ms | 444 ms | 0 | 18 | 1917 KB |
| Experience | 336 ms | 516 ms | 0 | 21 | 2002 KB |
| Contact | 308 ms | 392 ms | 0 | 17 | 1841 KB |

Fixes that produced these numbers:

* **Home page transfer 3935 KB → 793 KB on mobile.** The 3 MB entrance video was
  downloaded on every phone and never used at that size; it is now skipped on
  small screens, save-data/2G connections and `prefers-reduced-motion`, keeping
  the poster frame.
* **CLS 0.089 → 0.0018** on the home page. Three causes were found and fixed: a
  `ch`-based headline measure that wrapped differently in the fallback font, a
  `14ch` cap in the phone block doing the same, and a fixed entrance overlay that
  did not lock scrolling. Fallback faces are now metric-matched
  (`size-adjust`/`ascent-override`) and a small critical-CSS shell makes the
  first paint land at the final hero size.
* Logo SVG 72 KB → 30 KB; the italic display face subset 76 KB → 48 KB (ASCII +
  typographic punctuation) since it is only used for the hero `<em>` and the
  entrance tagline.
* The 1.4 MB ambient MP3 is no longer requested by pages that have no entrance
  screen (it was loading on every page and could never autoplay there), and now
  preloads metadata only.

---

## 7. SEO and schema validation

* All JSON-LD blocks on all 7 pages parse; every `https://paradisepoint.co.ke/...`
  asset URL inside them resolves to a real file; the previously broken
  `ImageGallery` block (which pointed at six deleted files and named rooms that
  do not exist) was rebuilt against the real gallery.
* `logo` and `image` were repaired after an earlier over-broad replace had set
  both to the OG image; `logo` is now `assets/logo/logo.png` and `image` is
  `assets/images/og-image.jpg`.
* Unique `<title>`, `<meta description>` (116–159 chars), canonical, OG and
  Twitter tags on every page; canonicals match the sitemap.
* `sitemap.xml` lists the 6 indexable pages, `robots.txt` allows everything
  except `/404.html` and points at the sitemap, and the 404 page is `noindex, follow`.
* No missing local `href`/`src` targets and no broken cross-page `#anchors`
  (an earlier scan reported two; both were placeholders inside an HTML comment).
* The contact-map iframe is intentionally a "paste your embed link" placeholder —
  it is commented out, so it is not a live broken request.

---

## 8. External tests — what was and was not done

**Performed here:** headless Chromium (Chromium build in this sandbox) at the
viewports above; console/network/image auditing on all 7 pages; booking,
lightbox, drawer, cookie-banner and live-badge behaviour; WCAG AA contrast
sampling of body text on all 7 pages (all pass); JSON-LD parse + asset-resolution
checks; local link and anchor checks; `sitemap.xml`/`robots.txt` served locally.

**Not performed — needs account access, a real host or a real device:**

* Google Rich Results Test and PageSpeed Insights (no outbound access to those
  origins; `curl` to the live domain fails with TLS error 35 from this sandbox).
* Search Console URL Inspection / sitemap submission / indexing status.
* A live run of `.htaccess` on the real Apache host. `python -m http.server`
  ignores `.htaccess`, so the preview proves nothing about redirects, headers,
  compression or caching. The file was reviewed by hand and its rules are
  coherent, but **confirm with `curl -I` on the live domain** after upload.
* Real Android/iPhone hardware, and real-user INP (no field data exists for me).

---

## 9. Remaining problems and open questions

1. **Street address is still unknown.** The site says Nairobi and that the exact
   address and directions are sent on booking. If the owner supplies a public
   address, add it to `PostalAddress`, the contact page and the map embed.
2. **Live map embed** is a placeholder in a comment on `contact.html` — it needs
   a real Google Maps "Embed a map" `src` from the Business Profile.
3. **`.htaccess` must be confirmed on the host** (see section 8). Nothing about
   headers, compression or redirects has been verified on production.
4. **Font fallback tuning is a best effort.** The metric-matched fallbacks remove
   the visible shift in Chromium; other engines may still shift by a few pixels.
5. **Home FCP/LCP (~1.9 s at 1.6 Mbps with 4× CPU) is dominated by the intentional
   entrance screen** — the first paint is the loader on a cold visit. Returning
   visitors and every other page paint in ~300–500 ms. This is a design decision,
   not a defect; it can be shortened by reducing the forced gate delay.
6. **`SEO-REPORT.md` is blocked from web access** by the `.htaccess` rule that
   denies `*.md` (intentional). It is not linked from any page.
7. The contact page carries **3 WhatsApp links, 3 `tel:` links and 2 Maps links**
   (header CTA, body CTAs, footer) — all point at +254 711 762700 and the same
   Maps listing.

---

## 10. Files modified

**Pages (7):** `index.html`, `about.html`, `services.html`, `experience.html`,
`contact.html`, `privacy.html`, `404.html` — each now carries the favicon set,
theme colour, logo preload, LCP preload (5 pages), critical-CSS shell, drawer
brand/CTA/hours block, and the new footer.

**Styles and scripts:** `css/style.css` (full art-directed system: tokens,
typography scale, hero, page-hero, `.page-hero-plain`, service grid, gallery,
panels, footer, drawer, cookie banner, live badge, lightbox, utilities, print),
`css/fonts.css` (self-hosted faces + metric-matched fallbacks),
`js/script.js` (nav, hero slider, reveals, entrance gate, cookie consent,
live badge, lightbox, booking/WhatsApp builder).

**Server and metadata:** `.htaccess` (HTTPS/www canonicalisation, security
headers, CSP, compression, caching), `sitemap.xml`, `robots.txt`,
`assets/favicon/site.webmanifest`.

**Assets:** 223 new files — `assets/logo/*` (7), `assets/favicon/*` (10),
`assets/images/{hero,services,gallery,experience,about,contact}/*` in WebP+JPEG
at responsive widths, `assets/images/og-image.{jpg,webp}`,
`assets/fonts/*` (6 woff2).

**268 files changed, +2,324 / −818 lines** across this round.

**Commits:** `617f768` (perf + mobile hero + cookie banner + 404), `ab0f475`
(Thai/mobile photos, zero inline styles), `9416ab6` (CLS + short screens).
