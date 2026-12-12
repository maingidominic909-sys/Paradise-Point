# International expansion report

**Site:** Paradise Point Massage Spa, Nairobi — https://paradisepoint.co.ke
**Branch:** `arena/9de1bcfa-paradise-point`
**Date:** 12 December 2026

Structured as requested, sections A–H. Nothing here claims a ranking, a platform
approval, a booking, a partnership or a rating. Where a claim would need an
account I do not have, it is in section H instead of section A.

**Two corrections to earlier work are flagged in A.1**, because they matter more
than the new features: one was an unverified claim on a live page, and one was a
market-priority judgement the official arrivals data does not support.

---

## A. Changes implemented in the website

### A.1 Corrections first

**Unverified language claim removed.** The visitor hub stated "Treatments are
conducted in English." Nobody confirmed that, so it was an assertion about staff
capability that could be wrong for a given guest. It now says booking and
treatment instructions can be given in English — the part that is provable — and
that whether a therapist speaks another language depends on who is working, so
guests should ask when booking. The brief explicitly listed "English-speaking
spa in Nairobi, only if confirmed", and the page had drifted past that line.

**Language priority reversed, based on official arrivals data.** My previous
report ranked German, Dutch, Swiss, French and Italian markets as priorities 8–12
and put the UAE at 3, while noting no data. The actual official figures
(Tourism Research Institute / KNBS, 2025 provisional) show:

| Rank | Source market | 2025 arrivals | 2024 arrivals |
|---|---|---|---|
| 1 | United States | 304,491 | 306,501 |
| 2 | Uganda | 234,552 | 225,559 |
| 3 | Tanzania | 209,531 | 203,290 |
| 4 | United Kingdom | 170,936 | 180,639 |
| 5 | India | 131,570 | — |
| 6 | Italy | 91,842 | — |
| 7 | China | 90,462 | — |
| 8 | Germany | 87,556 | — |
| — | France | 54,839 | — |
| — | Canada | 47,745 | — |

Europe as a whole is the second-largest source region after Africa, at 691,194
arrivals in 2025 (28.67% of the total), and Kenya Tourism Board is targeting
**199,645 UK visitors in 2026**, up 16.8% on 170,936.

What this changes: **Italy is a larger source market than Germany, and France
and Canada are real but smaller.** The UK is the top long-haul English-speaking
market by a clear margin, which is exactly where the English pages already
compete. So the priority order for any future translation is **Italian, German,
French** — not the order I gave before, and not Dutch or Swiss at all. That
reordering is in section D.

### A.2 Foreign-currency estimates

The international hub's price table now carries an optional **Approx.** column
in USD, GBP and EUR, with the shilling price unchanged and dominant.

- Rates are stated as indicative mid-market figures with the **date they were
  checked** ("12 December 2026"), and the note says card and bank rates differ
  so the shilling figure is the one that applies.
- The estimate is never presented as the price, never used in structured data,
  and never substituted for KES anywhere in the booking flow or in schema.
- On screens under 640px the four-column table no longer squeezes. Each row
  becomes a card: treatment and KES price on one line, duration beneath, then
  the estimates in a quieter style. No figure is hidden, which is what a naive
  responsive table would have done.
- Only the hub uses it. Every other page keeps the clean KES-only table, because
  a currency estimate on twelve pages adds noise without adding information.

### A.3 Travel-directory referral attribution

`js/script.js` now records, once per session, a **coarse referrer bucket** and
attaches it to every conversion event:

| Bucket | Matched from |
|---|---|
| `tripadvisor`, `getyourguide`, `viator`, `yelp`, `foursquare` | the directory's domain |
| `google`, `bing` | organic search |
| `maps` | Apple Maps and other map referrers |
| `instagram`, `tiktok`, `facebook`, `pinterest`, `youtube` | social |
| `other`, `direct` | anything else, or no referrer |

Only the bucket label is stored — never the full referring URL, never a query
string. It is written to session storage and is only sent when analytics consent
is `all`. This is what makes "which travel directory produces genuine enquiries"
answerable rather than guessed.

Verified against six referrer cases plus an end-to-end run: 6/6 buckets correct.

### A.4 Hotel, concierge and travel-trade page

New page: **`/for-hotels-and-concierges.html`** (25 KB, eight FAQs with
`FAQPage` markup, its own Discover card).

It exists because concierge recommendations come from front-desk staff who need
a thirty-second accurate answer, and there was nothing on the site written for
that person. It contains a verbatim script they can use, the real treatments and
prices, and the questions any referral arrangement would have to answer in
writing first.

It is **not** a partnership page. It opens with a boxed statement that no
partnerships with any hotel, lodge, tour operator or agency exist, and it lists
what the spa does not offer in the same breath: no transfers, no hotel pickup, no
lodge visits, no instant confirmation, no confirmed international card payment,
no published street address, and no proximity claims. Linked from the footer on
every page, from the guides index, and listed in the sitemap (now 16 URLs).

### A.5 Review and reputation playbook

`REVIEW-PLAYBOOK.md` — internal document, deliberately **not published**, since
a public "how we get reviews" page reads as gaming.

It covers: the absolute rule against buying or incentivising reviews; which
platforms actually matter for this business; the eight expectation gaps that
cause bad reviews and what closes each; how to ask (once, in person, for an
*honest* review); response templates for positive, mixed and negative reviews
written to be adjusted rather than pasted; a weekly/monthly/quarterly monitoring
routine; and the two blockers that determine whether the spa is even eligible
for the listings where reviews accumulate.

It also records why the website displays **no star rating and no testimonials**:
none are genuine yet, and a badge with nothing behind it is a consumer-protection
problem. That stays until there are identifiable reviews on a platform whose
rules permit display.

### A.6 Unchanged, deliberately

No existing page was rewritten or simplified. The booking flow, structured data,
performance work, accessibility fixes and design were left alone and re-tested
(section G). No new pages were created for individual countries, hotels or
cities, because the brief forbids near-duplicate pages and there is no content
that would make them distinct.

---

## B. New search and travel platforms researched

Researched as of December 2026. **Nothing was registered, submitted or claimed.**

### Maps and local

| Platform | Eligibility for this business | Cost | Verification | Verdict |
|---|---|---|---|---|
| **Google Business Profile** | Yes, once the address question is settled | Free | Postcard/phone/video, owner must complete | **Highest priority.** See the search report, section 8 |
| **Bing Places** | Yes — Bing Places imports from Google, so it is near-zero effort *after* GBP exists | Free | Import plus confirmation | Do it immediately after GBP |
| **Apple Business** (formerly Apple Business Connect, merged 14 Apr 2026) | Yes | Free | Organisation verification needs **two** of: D-U-N-S/EIN, DNS TXT record, App Store Connect, or an official document (licence, lease, utility bill). Up to 5 business days; **unverified organisations are deleted at 60 days** | Worth doing, but only once the owner has documents ready |
| **HERE Maps** | Possible via its place-claim flow | Free | Account plus confirmation | Low priority — small share of travel discovery |
| **TomTom Places** | Possible via its business claim flow | Free | Account plus confirmation | Low priority |
| **OpenStreetMap** | Technically yes, **but** OSM's own guidance is that businesses should not add themselves repeatedly, entries need verifiable sources, and a map pin needs a real location | Free | Community review | **Defer.** Without a published address there is nothing verifiable to add, and adding a pin without one would breach OSM norms and the brief |

### Travel and reviews

| Platform | Eligibility | Key constraint | Verdict |
|---|---|---|---|
| **Tripadvisor — Spas & Wellness** | "Traditional spa facilities (with massages or facials)" qualify. **Mobile massage services explicitly do not.** Basic requirements include an official address at a single permanent location | Requires a permanent address; claiming needs a business phone number and identity verification | **Likely eligible** as a spa with treatments, but the address question must be settled first, and the mobile arm cannot be the basis of the listing |
| **Tripadvisor — Things to Do** | Must be an attraction or tour operator/supplier/agency offering tours, activities or experiences | A day spa is not a tour operator; "Things to Do" is the wrong category | **Do not pursue.** Listing as a tour operator would misrepresent the business |
| **GetYourGuide** | Needs bookable, scheduled experiences with availability and cancellation terms | Commission model; requires instant availability | **Not yet.** Blocked by manual confirmation and no confirmed cancellation policy |
| **Viator** | Same shape as GetYourGuide | Same blockers | **Not yet** |
| **Yelp** | Yes; strongest for US audiences | Low local volume; maintenance burden | **Optional**, only if review volume justifies it |
| **Foursquare** | Yes | Feeds some travel apps and maps | **Secondary** |
| **Klook** | Yes in principle | Asia-Pacific oriented; no evidence of demand from these markets | **No** |

### Kenyan and Nairobi directories

Worth a small, curated number rather than bulk submission: Kenya Tourism Board's
official listings, Nairobi-focused city and lifestyle guides, and hospitality or
wellness directories with editorial standards. **No bulk directory submission**
— mass low-quality listings are the kind of link pattern that does nothing and
can hurt.

---

## C. Listings requiring owner verification

Every one of these needs the owner's account, documents or phone. None can be
done from a codebase.

| # | Listing | Blocked by | What the owner must have ready |
|---|---|---|---|
| 1 | Google Business Profile | The address decision | A decision: publish a street address, **or** configure a service-area business with the address hidden. Then verification |
| 2 | Bing Places | GBP existing | Can be imported from GBP once (1) is done |
| 3 | Apple Business | Organisation verification | Two of: D-U-N-S/EIN, DNS TXT record (I can supply the exact record), business licence, lease, or utility bill. **60-day deadline** |
| 4 | Tripadvisor | Permanent address | Business phone that can receive a call or SMS; identity verification; decision on whether the spa or the mobile service is the listed entity |
| 5 | Yelp | Address + time | Enough review volume to be worth maintaining |
| 6 | Foursquare | Address | Same |
| 7 | HERE / TomTom | Address | Same |
| 8 | Kenyan tourism directories | Varies | Business registration documents |

**The single blocker behind seven of these eight is the street address.** That is
the highest-value piece of information the owner can supply, and it also unlocks
directions, map accuracy and any honest proximity statement.

---

## D. Translations requiring review

**None shipped.** No `/it/`, `/de/` or `/fr/` directory exists, no language
selector was added, and no machine translation was published.

Current implementation, which is correct for a single-language site:

- `lang="en-KE"` on every page.
- Self-referencing `hreflang="en-ke"` plus `hreflang="x-default"` on the same URL.
- Self-referencing canonical on every page.

**Revised priority order, from the arrivals data in A.1:**

| Priority | Language | Case |
|---|---|---|
| 1 | **Italian** | 91,842 arrivals in 2025 — Kenya's largest non-English European market, ahead of Germany |
| 2 | **German** | 87,556 arrivals; KTB is actively growing it and Europe is the second-largest region overall |
| 3 | **French** | 54,839 arrivals; smaller but genuine |
| — | Dutch, Spanish, Arabic, Chinese (Simplified) | Not justified by the arrivals data. China is 90,462 arrivals but the booking route (WhatsApp in English) and the research intent are different; Arabic and Spanish have no supporting figure in this data |

**Why nothing was shipped:** a machine-translated booking page can mistranslate
"per couple" (KES 10,000 for two, not each) or a cancellation condition. The
brief forbids exactly that, and the commercial risk is real.

**What is ready for a translator:** the `head()` helper already accepts a
language override and a reciprocal hreflang list. When professional translation
is funded, per language:

1. Translate the body copy, booking instructions and FAQs — **not** the
   `hreflang` values or URLs.
2. Keep prices in KES; keep any currency estimate clearly marked and dated.
3. Reciprocal `hreflang`: each page lists every version **including itself**,
   plus one `x-default` pointing at the English page. A missing return link
   makes the whole cluster ignorable.
4. Self-referencing canonical per language version.
5. Translated `<title>` and meta description, written for that market rather than
   translated from the English.
6. A visible language switcher — **never** an IP or browser-language redirect.
   Google's guidance is explicit that automatic redirection by IP or
   Accept-Language blocks users from the version they asked for and stops
   crawlers reaching each version consistently. Googlebot mostly crawls from US
   IPs with no Accept-Language header, so a redirect can hide whole versions from
   it.

---

## E. Partnership opportunities

No partnership is claimed anywhere, and the site now says so explicitly on the
trade page.

### Realistic target categories, in order of value

| Category | What they need from the spa | Approach |
|---|---|---|
| **Serviced apartments and boutique hotels** | A reliable in-room option for guests; a named contact; clear pricing | The trade page is written for this. Approach requires the address to describe proximity honestly |
| **Hotel concierges at larger properties** | A trustworthy fallback when the in-house spa is full or the guest wants an independent option | The thirty-second script on the trade page is the pitch |
| **Safari operators and DMCs** | A Nairobi pre/post-safari recommendation | The safari page already speaks to their clients' needs |
| **Corporate travel and relocation firms** | Evening availability, 45-minute format | The business-traveller page |
| **Wedding and honeymoon planners** | Couples session, transparent price, no fake romance packages | The couples page |

### What any arrangement must settle first

Listed publicly on the trade page, so a hotel can self-qualify before emailing:
how the guest books, who confirms (the spa, always — confirmation is manual), how
the guest travels (the spa provides no transfers and will not claim to), whether
the property permits in-room treatments, how money works (the guest pays the
published price directly; no referral fee or commission structure exists today
and any would need to be agreed in writing and confirmed as lawful locally), and
what the hotel may say (only what is true, never that the spa is inside or part
of the property).

### What is not done

No hotel logos, no "recommended by", no "partner of", no invented concierge
relationships, and no outreach emails sent. Contact details and a pitch are on
the page; a human has to send the message.

---

## F. Reputation and review improvements

Covered operationally in `REVIEW-PLAYBOOK.md`. The website-side changes:

| Improvement | Where |
|---|---|
| Expectation gaps closed in copy | "What we do not offer" on the trade page; explicit notes about no instant confirmation, no card claim, no address, no transfers, on the visitor pages |
| Transparent pricing | Full KES menu with durations; "on request" treatments named without a guessed price |
| Clear booking process | `how-to-book-massage-nairobi.html` gives the exact message and what happens next |
| Post-booking expectations | Directions and address sent with confirmation, stated on the pages that would otherwise imply a walk-in |
| Contact accessibility | Phone, email and WhatsApp identical sitewide; WhatsApp works from a foreign number |
| No manufactured proof | **Zero** testimonials, ratings, awards or "as featured in" claims anywhere on the site |

**Review-generation strategy** (from the playbook): ask once, in person, at the
end of a treatment, for an *honest* review, with a direct link and no incentive.
Never review-gate. Never incentive. Never script. Reply to every review within
48 hours, including the bad ones, with the four-sentence structure in the
playbook.

**Platform eligibility for reviews is the real constraint**, and it is not
marketing: Tripadvisor Spas & Wellness needs a permanent address, so reviews
cannot accumulate there until that is resolved. Google Business Profile is
therefore the only high-value review surface currently available, which makes the
address decision the single most consequential action in this entire brief.

---

## G. Tests completed

All run in this workspace against the preview server, in a real browser.

| Test | Result |
|---|---|
| All pages load: console errors, failed requests, broken images, overflow | **16/16 pass** — 0 errors, 0 4xx, 0 broken, no overflow |
| Layout regression, 7 viewports × 7 core pages | **49/49 pass** |
| Horizontal overflow, 360–1920px | none |
| Booking preselection and WhatsApp message | **23/23 pass** (12/12 treatments) |
| Console/failed-request/broken-image sweep, contact page | clean; 3 WhatsApp, 3 `tel:`, 2 Maps links |
| WCAG AA contrast, body text, all pages | pass |
| JavaScript disabled: content visible, no hidden blocks | pass |
| JSON-LD validity, all pages | valid, non-empty `@graph` on every page |
| Property: real image aspect ratio vs declared `width`/`height` | all match |
| Property: `og:image` real size vs declared dimensions | all match |
| Sitemap: XML validity, page coverage, image targets | valid, 16 URLs, 0 missing pages, 0 missing images |
| Crawl audit: title/description/canonical/robots/`h1`/alt | unique, self-canonical, one `h1` each, no missing alt |
| Referrer bucketing, 6 cases + end-to-end | **6/6 pass** |
| Foreign-currency table at 1440px and 390px | no overflow; KES remains visually dominant |
| Preview-host rendering (`169.254.0.21:8080`) | renders correctly |

### Not tested, and not claimed

- Google Search Console, Google Business Profile, Apple Business, Tripadvisor,
  Bing Places, GetYourGuide, Viator, Yelp, Foursquare, HERE, TomTom and OSM were
  **not accessed, listed or configured**. No metric or approval from any of them
  appears in this report.
- The `*.e2b.app` public preview URL cannot be reached from inside the sandbox
  (no outbound HTTPS), so it was never opened from here.
- No ranking, no booking, no review, no rating, no partnership and no sales
  figure is claimed.
- Exchange rates were recorded from a stated reference date, not fetched from a
  live API (the sandbox has no outbound access to rate providers). This is why
  the column is labelled as an estimate with a visible date rather than presented
  as a live conversion.

---

## H. Remaining actions requiring external account access

In dependency order — each unlocks the next.

1. **Decide the address question.** Publish a street address, or configure a
   service-area business with it hidden. This unblocks GBP, Bing, Apple,
   Tripadvisor, Yelp, Foursquare, HERE, TomTom, a directions section, and any
   honest proximity statement. **Seven listings and the only available review
   surface depend on this one decision.**
2. **Google Business Profile** — create and verify, using the plan in the search
   report, section 8. Then set the category, services with real prices, hours,
   phone, website, photos and Q&A.
3. **Bing Places** — import from GBP. Near-zero effort once (2) exists.
4. **Apple Business** — two verification methods, remembering the 60-day
   deletion deadline. A DNS TXT record can be supplied as one of the two.
5. **Tripadvisor** — check first whether a listing already exists (a traveller
   may have created one), then claim and verify with the business phone number.
6. **Search Console** — verify the domain, confirm the generative AI control is
   set to Include, submit `sitemap.xml`, and check whether the Generative AI
   report has data.
7. **GA4 Measurement ID** — so the attribution work (landing page, page type,
   referrer bucket) starts recording. No ID was invented.
8. **Confirm payment methods**, in particular whether international cards are
   accepted. Every page currently hedges, which is honest but costs conversions.
9. **Confirm the cancellation and rescheduling policy** in writing. Without it,
   GetYourGuide and Viator remain ineligible and the booking pages must keep
   hedging.
10. **Supply genuine reviews** once they exist, so the site can display them
    with attribution and permission.
11. **Fund professional Italian translation first**, then German, then French,
    per section D. The hreflang and canonical scaffolding is ready.
12. **Any social accounts**, needed before a Google Search profile (10,000+
    followers) is even assessable.
