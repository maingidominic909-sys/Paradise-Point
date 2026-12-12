# Paradise Point — Google Search expansion report

**Site:** Paradise Point Massage Spa, Nairobi — https://paradisepoint.co.ke
**Branch:** `arena/9de1bcfa-paradise-point`
**Date:** 12 December 2026

This report covers items 1–17 of the Google Search brief. Section 18 separates
what was **built and tested here** from what needs **account access or a real
host**. No indexing, ranking, Rich Results eligibility, sitelink, AI Overview
citation or Search Console metric is claimed anywhere in this document.

Sources for every Google-specific statement are listed in section 17. Where a
capability does not exist for a business like this one, it is named as such
rather than described as if it worked.

---

## 1. What changed in the codebase

| Commit | Change |
|---|---|
| `417aa40` | Five international visitor pages, three guide articles and a guide index; long-form CSS components; `experience.html` expanded from 148 to 443 words; sitemap rebuilt to 15 URLs |
| `083f169` | Nine 16:9 Discover/social cards, per-page `og:image`, first-touch landing attribution, two copy accuracy fixes |

New pages:

| URL | Words | Purpose |
|---|---|---|
| `/international-visitors.html` | 889 | Hub for travellers |
| `/relax-after-long-flight-nairobi.html` | 748 | Arrival-day intent |
| `/couples-massage-nairobi.html` | 572 | Couples intent |
| `/safari-massage-nairobi.html` | 655 | Trip-timing intent |
| `/business-travellers-nairobi.html` | 604 | Working-trip intent |
| `/guides.html` | 539 | Guide index (CollectionPage) |
| `/swedish-vs-deep-tissue-massage.html` | 725 | Treatment comparison (Article) |
| `/first-massage-what-to-expect.html` | 681 | First appointment (Article) |
| `/how-to-book-massage-nairobi.html` | 606 | Booking process (Article) |

Existing pages were not rewritten or simplified. `services.html` gained a
related-guides block; the footer gained two links sitewide.

---

## 2. AI Overviews and AI Mode

**What the documentation actually says.** Google has no AI-specific markup. Its
guidance is that content should be helpful, people-first, and factually
accurate, and that no special schema is required to appear in AI features. The
one *technical* control that matters is the **Search generative AI control** in
Search Console (Settings → Search generative AI). Inclusion is the default for
every property; a property can be excluded, in which case its links and content
are prevented from appearing in AI Overviews, AI Mode and generative AI features
in Discover, and it receives no impressions or traffic from them.

**What was built.** Content that answers the questions the brief lists, written
as original copy rather than a keyword page:

| Question the brief asked about | Where it is answered |
|---|---|
| What services are available | `services.html` + `international-visitors.html` price table |
| Swedish vs deep tissue | `swedish-vs-deep-tissue-massage.html`, incl. a comparison table |
| What it costs in Nairobi | Price tables on the hub and every visitor page; KES throughout |
| How to choose a treatment | "How to choose in ten seconds" on the comparison page |
| What a first appointment is like | `first-massage-what-to-expect.html`, five numbered steps |
| How to book | `how-to-book-massage-nairobi.html`, incl. the exact message to send |
| What to know before booking | Practical-details lists, FAQ blocks, and explicit "what we do not offer" notes |

Entity relationships were strengthened rather than duplicated: every new page's
JSON-LD is one `@graph` containing the same `DaySpa` node with a stable `@id`
(`/#business`), a `WebPage`/`Article`/`CollectionPage` node, `BreadcrumbList`,
and `FAQPage` where a visible FAQ exists. `services.html` keeps its
`OfferCatalog` with one `Offer` per priced treatment. All of these are standard
schemas; nothing AI-specific was invented.

**Deliberate constraints.** No hidden text, no keyword-stuffed appendices, no
fake "AI-optimised" schema types, no claim that any page will be cited. Prices,
hours, phone number and booking route are identical across every page and match
`services.html`, which matters more for AI answers than any markup.

**Action needed (not done, needs access):** confirm in Search Console that
Settings → Search generative AI is set to **Include**. It is the default, but it
is the one setting that would silently remove the site from AI features.

---

## 3. Search Console generative AI reporting — what exists

This changed during 2026, so the current state is stated precisely:

- **Generative AI performance report (Search).** Rolled out to all properties
  worldwide by 31 August 2026. It reports **clicks, impressions and CTR** for
  AI Overviews and AI Mode, broken down by **pages, countries, devices and
  dates**, filterable by search type (`Web: text-based` and `Web: multimodal`).
  Multimodal covers Lens, Circle to Search, uploaded images and Chrome image
  search. Dates are Pacific Time.
- **Discover generative AI report.** A separate report for generative AI
  features in Discover.
- **December 2026 additions.** AI query groups and **AI impression share** (how
  often an AI response for a query group included a link to the property), an
  Insights card for generative AI features, generative AI reporting for
  verified **platform properties** (YouTube, Instagram, TikTok, X), and a
  unified overview when you group properties.
- **What the report does not give.** Individual queries (privacy), the AI answer
  text, which competitors were cited, and average position. Query-level data
  stays in the main Performance report.

**Documented availability rather than a fabricated dashboard.** The brief asked
for a dashboard "only if authorized GSC data can be connected". There is no
authorised GSC connection in this workspace and no API credentials, so no
dashboard was built and no numbers are shown. Section 4 defines the report to
run once access exists.

**If the report shows nothing.** Google's own explanation is that the property
has not yet received enough impressions in generative AI features — plus the
exclusion case in section 2.

---

## 4. Measurement plan (runs only with real data)

Two places to look, and they must not be mixed:

1. **Search Console → Performance → Search results → Generative AI.** Read the
   impressions trend over two equal date ranges; group the Pages tab by page
   type (service, guide, visitor); export and log monthly.
2. **Search Console → Performance → Search results → Queries** filtered to the
   same page and dates. This is where the queries behind those impressions live.

Clicks from AI Overviews and AI Mode cannot be separated from other Google
organic clicks in Search Console or in analytics. The honest way to attribute
them is at the landing-page level in GA4, which is exactly why section 12 adds
first-touch landing attribution.

Monthly routine (about 15 minutes):

- Export the Generative AI report, compare with last month's export.
- List the pages with AI impressions but a low CTR → review the title and
  description against what the page actually delivers.
- List queries with high impressions and low CTR → these are the content or
  snippet opportunities.
- Check URL Inspection on any new page to confirm it is indexed.
- Check the Pages report for unexpected 4xx/5xx or redirects.

---

## 5. Discover

**Eligibility is automatic, not applied for.** Google's documentation: content
is automatically eligible if it is indexed and meets Discover's content
policies; no special tags or structured data are required; being eligible is not
a guarantee of appearing. Content that does not fit an interest feed — forms,
petitions, job applications — tends to be filtered, and a contact/enquiry page
is a poor Discover candidate whatever its technical quality.

Image guidance, from the same documentation:

| Requirement | Google's guidance | Status here |
|---|---|---|
| Width | at least 1200 px | **Met** — all nine new cards are 1600 px |
| Total pixels | more than 300,000 | **Met** — 1,440,000 px each |
| Aspect ratio | 16:9 recommended | **Met** — exactly 1600×900 |
| Large previews | `max-image-preview:large` | **Met** on every indexable page |
| Declared image | `og:image` and/or schema.org | **Met** — per-page `og:image` with matching width/height and `og:image:alt` |
| Avoid | logo or text-heavy previews | **Met** — real photography, short overlay type |

Built in this round: nine distinct 16:9 preview cards (visitor hub, arrival,
couples, safari, business, guides, comparison, first appointment, booking),
composed from the site's original high-resolution photography with the site's
own display face and framing. Each page sets its own card, so a Discover card
never shows a generic logo.

**Honest framing.** Discover traffic is interest-based and volatile, and Google
states plainly that it should supplement search traffic rather than replace it.
The guide articles are written to be worth reading without a query — that is
the only lever that exists here. No freshness theatre: no fake "updated today"
stamps, no invented news.

---

## 6. Lens, Circle to Search and multimodal

The same `max-image-preview` and structured-data work applies. Specifically:

- Every content image has descriptive `alt` text and sits in surrounding prose
  that names the treatment and the city.
- Filenames are descriptive stems (`services/deep-tissue`, `gallery/tables`),
  never camera dumps.
- Images are responsive (`srcset` + `sizes`), and every declared `width`/`height`
  now matches the file's true aspect ratio — two wrong declarations on
  `services.html` (`four-hands` was declared 1200×640 and 960×640 for a
  1200×675 file) were corrected in `417aa40`. A mismatch distorts the render and
  corrupts the visual signal.
- The page-hero `srcset` is now derived from the widths that actually exist on
  disk, so it cannot reference a file the build did not emit.
- `sitemap.xml` carries image entries for the hub, services, couples, arrival,
  safari, business, comparison, first-appointment, booking, experience and home.

**Monitoring.** Search Console's Generative AI report filters by
`Web: multimodal`, which is the closest available measurement of visual search
(Lens, Circle to Search, uploaded images, Chrome image search). There is no
separate Lens report: it is a search type inside the generative AI report, and
image impressions also appear in the ordinary Performance report under Images.

---

## 7. Google Favorites and Search profiles

Both are real and official; the brief asked for exactly this kind of check.

**Favorites** (launched 1 December 2026, merging Preferred Sources in Search and
Follows in Discover). A reader marks a site as a favourite, and that preference
applies in Top Stories, AI features in Search and Discover. It is a reader-side
setting; a site cannot add itself. Google supports three implementations:
a JavaScript button, a customised JavaScript button, and a plain **deeplink**:

```
https://www.google.com/preferences/favorites?q=paradisepoint.co.ke
```

Only a whole domain or subdomain can be favourited — `paradisepoint.co.ke` is
eligible, a subdirectory would not be. For Favorites to work inside AI Mode and
AI Overviews the site must be included in the Search generative AI control
(section 2).

**Search profiles** (worldwide from 1 December 2026) require at least **10,000
followers or subscribers on YouTube, Instagram, X or TikTok**, an account aged
18+, and content that meets Google's policies. Claimed at
`profile.google.com/claim`. Google states a profile does not directly affect
ranking.

**What was implemented: nothing.** Two reasons, both factual:

1. The JavaScript button loads `https://news.google.com/swg/js/v1/publisher.js`.
   This site's CSP is `script-src 'self'` plus Google Tag Manager/Analytics, and
   the preview environment has no outbound network. Adding that script would
   mean weakening a working security policy for a button that cannot load in the
   environment the site is being reviewed in.
2. The site has **no confirmed social accounts**, so the 10,000-follower
   threshold cannot be assessed and a Search profile cannot honestly be claimed.

**Recommendation.** Ship the deeplink — it needs no script, no CSP change and no
claim about popularity — once someone has entered the domain in Google's
favourites tool and confirmed it appears. It belongs in the footer or the
newsletter, not as a prominent button. No fake favourite buttons were added and
nothing on the site claims anyone has favourited it.

---

## 8. Google Business Profile — advanced plan

No address exists on the site and none was invented. GBP work is plan-only
because it needs the owner's account.

| Field | Plan |
|---|---|
| Business name | Exact real-world name: *Paradise Point Massage Spa*. No keyword stuffing — it risks suspension |
| Primary category | Spa, or Massage spa if offered in the market |
| Additional categories | Massage therapist / Day spa only if genuinely offered |
| Service area | If guests are seen at a fixed Nairobi premises whose address is not published, configure a **service-area business** and hide the street address. This is the compliant route when the address must not be public — do not invent a street address to fill the field |
| Services | One entry per treatment with the real KES price from `services.html` |
| Hours | Daily 08:00–20:00 EAT (UTC+3). Keep special hours current for holidays |
| Phone | +254 711 762700, identical to the site |
| Website | `https://paradisepoint.co.ke/` (canonical, no parameters) |
| Booking link | The site's contact page, or a GBP booking link if one is enabled |
| Photos | Real photos only — exterior, reception, treatment room, the team. The site's existing photography is genuine and can be reused |
| Reviews | Ask in person after a treatment. Never buy, incentivise or write reviews; never quote a review that does not exist |
| Q&A | Seed the questions guests actually ask (parking, first visit, payment) and answer factually |
| Maps | Verify the pin sits on the real entrance, not a nearby road, and that the listed phone answers |
| Posts | Only when there is something real: a new treatment, changed hours |

Two prerequisites: the address question must be settled by the owner before any
profile is created, and the profile must be verified — that process is not
something this workspace can perform.

---

## 9. Merchant Center, business discovery, Google News

Straight answers, because the brief asked which products genuinely apply:

| Product | Applies? | Why |
|---|---|---|
| Merchant Center | **No** | It is for product listings with prices and availability shipped or collected. Massage is a service; forcing a feed would misrepresent the business |
| Business discovery / local inventory | **No** | Same reason — no product inventory |
| Google News publisher | **No** | News is for publications with editorial output and news organisation signals. A spa is not a news publisher, and applying would misrepresent it |
| Discover | **Yes** | Automatic eligibility on indexed content (section 5) |
| Business Profile | **Yes** | The correct surface for a local service business (section 8) |

If the site ever grows a genuine editorial section — real bylined writing,
published dates, an editor — that could be organised with `Article` markup and
an authors page. This round added guides with `Article` schema and visible
"Updated December 2026" dates, which is accurate: they were written and
published now. That is not the same as being a news publisher, and no claim of
being one was made.

---

## 10. Topical authority: the architecture

Three tiers, all reachable within two clicks of the home page:

```
Home
├── services.html .................. the menu, prices, OfferCatalog (money page)
│   ├── 14 anchored treatment sections (#swedish-massage …)
│   └── → related guides block
├── guides.html .................... CollectionPage index
│   ├── swedish-vs-deep-tissue-massage.html ... comparison, FAQ
│   ├── first-massage-what-to-expect.html ..... process, FAQ
│   └── how-to-book-massage-nairobi.html ...... booking, FAQ
├── international-visitors.html .... visitor hub
│   ├── relax-after-long-flight-nairobi.html
│   ├── couples-massage-nairobi.html
│   ├── safari-massage-nairobi.html
│   └── business-travellers-nairobi.html
├── experience.html ................ rooms and the appointment sequence
├── about.html
└── contact.html ................... the conversion page
```

Every new page links to the treatment menu and to the booking route, and every
page carries the same footer with Guides and Visitors to Kenya. Measured
inbound internal links (crawler-visible `<a href>` only, final scan): services
115, contact 81, index 45, experience 32, about 31, privacy 30,
international-visitors 16, guides 9, couples 9, safari 9, arrival 8, business 8,
comparison 7, first appointment 6, booking 6. **No orphans, and no page deeper
than two clicks.**

### Content calendar (frequency, not volume)

| Month | Piece | Primary intent | Why now |
|---|---|---|---|
| Jan | "What a couples massage includes (and what it doesn't)" | Compare before booking | Peak post-holiday planning |
| Feb | "Massage after a long drive or flight: what actually helps" | Recovery | Safari high season begins |
| Mar | "A first-timer's guide to a Nairobi spa: etiquette and expectations" | Reduce hesitation | Converts first-time searchers |
| Apr | "Deep tissue: what "firm" means, and how to ask for it" | Treatment choice | Extends the comparison page |
| May | "Planning a Nairobi layover: what fits in four hours" | Transit planning | Long-haul routing season |
| Jun | "Which massage for desk-related neck and shoulder tension" | Problem-led | Corporate travel |
| Jul | "Spa or safari first? Timing a treatment around a Kenya trip" | Trip planning | Safari peak |
| Aug | "Pregnancy massage: what to ask before you book" | Safety and suitability | High-intent, needs care |

Published only when a human has read it. No auto-publishing, no AI article
dumps, and no article published just to keep a frequency promise.

### Content brief template (used for the three guides already live)

- **Primary intent:** the question the reader is trying to settle.
- **Secondary terms:** 3–6 natural variants, used in headings only where they
  fit the sentence.
- **Questions to answer:** the five or six a real guest asks, each answered in
  the FAQ block with matching `FAQPage` markup.
- **Internal links:** one to the treatment menu, one to booking, one lateral
  guide.
- **Images:** one relevant treatment photo, 16:9 preview card.
- **Conversion objective:** a WhatsApp message or a call, tracked (section 12).

---

## 11. Search appearance audit

| Element | State |
|---|---|
| Title links | Unique per page, 49–66 characters, brand suffixed. Google rewrites titles when it judges a better one exists; that is expected and uncontrollable |
| Meta descriptions | Unique, 145–171 characters, written as a reason to click rather than a keyword list |
| Site name | `WebSite` node with `name` and `url` on every page; the site name in results is Google's decision, not a setting |
| Favicons | Full set present: `favicon.ico`, 16/32/48 PNG, SVG, 180 apple-touch, 192/512 PNG, maskable-512, `site.webmanifest` |
| Breadcrumbs | `BreadcrumbList` on every page, matching the visible path. Rich-result display is not guaranteed |
| Business info | `DaySpa` with name, telephone, email, price range, currency, hours, area served — identical on all pages |
| Thumbnails | `max-image-preview:large` everywhere; per-page 16:9 previews (section 5) |
| Video | **No video assets exist.** No `VideoObject`, no video sitemap. Inventing one would be a false claim |
| Sitelinks | Opportunity only: clear navigation, distinct page purposes, descriptive anchors. Never guaranteed, never promised |
| Snippets | `max-snippet:-1` and `max-video-preview:-1` set; the visible copy is written to stand alone if lifted |

**What was not promised:** rich results, sitelinks, breadcrumb display, or a
knowledge panel. None of those can be guaranteed by markup.

---

## 12. Social, video and cross-channel measurement

- **Platform properties.** Search Console now supports verified platform
  properties (YouTube, Instagram, TikTok, X) with their own generative AI
  reporting, and property groups give a unified view across web, social and
  video. This is the legitimate route to measuring social discovery.
- **Not done:** no social URL was added and no property was claimed, because no
  account ownership is confirmed. Adding an unverified URL would break the
  verification and misrepresent ownership.
- **Implemented instead (first-touch attribution in `js/script.js`):** the first
  page a visitor lands on, and its group (`international`, `guide`,
  `conversion`, `core`), is stored for the session and attached to every
  `book_whatsapp`, `book_call`, `contact_email`, `get_directions` and
  `booking_enquiry` event. Verified: landing on
  `relax-after-long-flight-nairobi.html` and later clicking a `tel:` link on
  `contact.html` fires `first_landing_page: relax-after-long-flight-nairobi.html`
  and `first_page_type: international`.
- **Consent:** attribution is written to session storage only and is only sent
  when `pp_cookie_choice` is `all`. With analytics declined, nothing is sent.
- **Referral discovery** is readable in GA4 as session source/medium once a
  Measurement ID is configured; no ID was invented.

---

## 13. Crawling and indexing intelligence

| Check | Result |
|---|---|
| Robots | `Allow: /`, `/css/`, `/js/`, `/assets/`; only `/404.html` disallowed; sitemap declared |
| Googlebot access | No blocking rule in `robots.txt`; no `noindex` on indexable pages; 404 carries `noindex` and is blocked |
| Response codes | All 15 pages return 200 on the preview server; zero 4xx for in-page assets across all pages |
| Rendering | Verified with JavaScript disabled: 0 hidden content blocks, main content 539–889 words on the new pages in rendered text, `<noscript>` banner present |
| Orphan pages | None (section 10) |
| Redirect chains | None in the repo; no internal link points at a redirected URL |
| Canonicals | Self-referencing absolute canonical on every page, matching the sitemap URL |
| JavaScript dependence | Navigation, content and links are plain HTML; the fast page-switching layer is progressive enhancement over real `<a href>` links |
| Indexability | All 15 indexable pages are in `sitemap.xml`; `404.html` deliberately excluded |
| Important pages in plain HTML links | Home, services, contact reachable from the header on every page |

One structural note: `js/script.js` swaps page bodies via `fetch` for speed. If
that layer ever failed, every link still performs a normal navigation, so no
content is reachable only through script.

---

## 14. Image and video search

- All content images have descriptive `alt` text; the only `alt=""` images are
  `aria-hidden` decorative page-hero backdrops, which is correct.
- Image entries in `sitemap.xml` now point at files that exist with meaningful
  titles. The previous `service-01.jpg` / `gallery-1.jpg` entries did resolve,
  but they were arbitrary placeholders; they now name the actual treatment or
  room.
- Nine new 1600×900 preview cards serve both social sharing and Discover.
- Every declared `width`/`height` now matches the real file, so no image is
  distorted and layout shift stays at zero.
- **Video:** nothing exists, so nothing was marked up. When real video exists:
  self-hosted file, `VideoObject` with `contentUrl`, `thumbnailUrl`, `uploadDate`
  and duration, a visible thumbnail, and a video sitemap once there are enough
  entries to justify one.

---

## 15. Competitor and opportunity intelligence

No rankings were fabricated; nothing below is a measured position. The terms
are the ones a Nairobi visitor plausibly types, grouped by the job they are
doing.

| Intent group | Representative terms | Who usually owns it | The gap this site can fill |
|---|---|---|---|
| Treatment comparison | swedish vs deep tissue, which massage to choose | International health/wellness publishers | Local: what each costs **here**, and how to ask for pressure |
| Price-led | massage price nairobi, couples massage price | Local spa listings and directories | A page that states every price in KES with no "call for price" |
| Arrival/recovery | massage after long flight, jet lag massage nairobi | Nothing well-targeted locally | Arrival-day timing advice tied to real opening hours |
| Trip-timing | massage before safari, spa after safari nairobi | Tour operators, hotel spas | Independent spa that is explicit about not being a lodge |
| Couples | couples massage nairobi, romantic spa nairobi | Hotel spas, directories | What the room actually is, and that KES 10,000 covers both |
| Booking friction | book massage nairobi, massage near me whatsapp | Marketplaces taking commission | Direct WhatsApp booking, no Kenyan number needed |
| Business travel | spa near nairobi hotel, massage for business travellers | Hotel concierge pages | Hotel/office visits, 45-minute format, evening hours |

**Listing completeness** is where most Nairobi competitors lose: hours, prices
and booking route are often missing or stale. This site's advantage is that
every one of those is stated in plain HTML on the page the searcher lands on.

**Backlink opportunities** (outreach, not purchase): Kenya travel blogs and
itinerary writers, Nairobi city guides and lifestyle publications, hotel and
serviced-apartment concierges, corporate travel/relocation guides, wellness
directories with editorial standards. No paid link schemes, no guest posts on
spam networks, no fake "as featured in" badges.

**Customer questions** were taken from the site's own subject matter and the
brief, not scraped testimonials: first-visit nerves, pressure, what to wear,
payment methods, booking from abroad, timing around flights, whether couples
must be romantic partners.

---

## 16. Search quality and trust

Every factual claim on the new pages was checked against `services.html`:

| Claim type | Handling |
|---|---|
| Prices | Copied from the same source as the menu; KES only; "per couple" kept for couples |
| Durations | Stated only where the menu states them (Swedish 90, deep tissue 90, back & neck 45, couples 60, Signature 120). Where the menu says "duration confirmed on booking", the pages repeat that instead of guessing |
| Hours | Daily 08:00–20:00 EAT (UTC+3) everywhere |
| Contact | +254 711 762700, info@paradisepoint.co.ke, WhatsApp link |
| Location | "Nairobi" only. The street address is **unknown** and is described as sent with the booking confirmation. No distance, drive time, airport proximity or neighbourhood proximity was invented |
| Payment | "Settled directly with the spa; ask when you book." No card, mobile-money or international-card claim |
| Cancellation | "The terms that apply are the ones confirmed with your booking." No invented policy |
| Testimonials, awards, certifications, "best spa" claims | **None anywhere.** None exist to cite, so none were written |
| Health claims | Massage is described as complementary, not medical. Two explicit notes say it is not a substitute for medical care, and pregnancy/injury cases are directed to tell the therapist or a doctor |
| Partnerships | Explicitly denied where relevant: no hotel partnerships, no airport transfers, no lodge visits (section 4 of the safari page) |

Two accuracy fixes were made in `083f169` after review: a table count in the
couples copy (furniture detail the site does not document) was removed, and an
implied on-site shower after a treatment was changed to a shower at the
visitor's hotel. Small edits, but the brief's rule is that nothing gets asserted
that is not evidenced.

---

## 17. Sources

- Generative AI performance report (Search) — Search Console Help:
  <https://support.google.com/webmasters/answer/16984139>
- Search generative AI control — Search Console Help:
  <https://support.google.com/webmasters/answer/16908024>
- Get on Discover — Google Search Central:
  <https://developers.google.com/search/docs/appearance/google-discover>
- Guide to Favorites in Google Search for Web Publishers — Google Search Central:
  <https://developers.google.com/search/docs/appearance/favorites>
- Introducing Search generative AI performance reports (June 2026):
  <https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports>
- Deeper insights into Search generative AI and property group performance
  (December 2026): <https://developers.google.com/search/blog/2026/12/search-generative-ai-insights>
- New Google Search updates for audience and AI insights (Favorites and Search
  profiles, 1 December 2026): <https://blog.google/products-and-platforms/products/search/discovery-updates-insights/>

---

## 18. What was tested here vs what needs access

**Tested in this workspace, on the preview server:**

| Test | Result |
|---|---|
| All pages load, no console errors, no failed requests, no broken images | **15/15 pages pass**, 0 errors, 0 4xx, 0 broken |
| Layout regression, 7 viewports × 7 core pages | **49/49 pass** |
| Horizontal overflow, 360–1920 px | None |
| Booking preselection and WhatsApp message | **23/23 pass** (12/12 treatments) |
| Mobile drawer | 7/7 pass |
| Lightbox | pass |
| WCAG AA contrast, body text, all 16 pages | pass |
| JavaScript disabled: content visible, no hidden blocks | pass (0 hidden) |
| JSON-LD validity, all 16 pages | 16/16 valid; every page has a non-empty `@graph` |
| Image dimensions vs real file aspect ratio, all pages | all match; 2 pre-existing mismatches on `services.html` fixed |
| `og:image` exists and its real size equals the declared `width`/`height` | 16/16 match |
| Sitemap XML validity and image targets | valid, 15 URLs, 0 missing images |
| Crawl audit: title/description/canonical/robots/h1/alt | all unique, all self-canonical, one `h1` per page, no missing `alt` |
| Inbound internal links | no orphans, max depth 2 |
| First-touch attribution fires with the right values, incl. after in-page navigation | verified |
| Preview host path (`169.254.0.21:8080`), fonts, sheets, images | renders correctly |

**Not tested, because it is not possible here — and not claimed:**

- The `*.e2b.app` public preview URL cannot be reached from inside the sandbox
  (no outbound HTTPS), so it was never opened from here. Rendering was verified
  through the sandbox's own interfaces instead.
- Google Search Console, AI Overviews, AI Mode, Discover, Lens, GBP, Merchant
  Center and Google News were **not accessed or configured**. No metric from any
  of them appears in this report.
- Rich Results, sitelinks, breadcrumb display and keyword rankings are not
  tested and not promised.
- Real-device testing and real-user INP were not performed.
- No sitemap was submitted, no indexing was requested, no domain was verified.

**Needs the owner or an external account:**

1. Search Console access (verify `paradisepoint.co.ke`), then confirm the
   generative AI control is set to Include and check whether the Generative AI
   report has data.
2. GA4 Measurement ID, so the analytics path (and the new attribution
   parameters) starts collecting. No ID was invented.
3. Google Business Profile: settle the address/service-area question, then create
   and verify the profile (section 8).
4. Confirmation of payment methods, cancellation policy and (if any) social
   accounts — each would strengthen a page that is currently deliberately
   hedged.
5. Submission of `sitemap.xml` in Search Console and Bing Webmaster Tools.
6. A decision on the Favorites deeplink (section 7).
