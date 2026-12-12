# Paradise Point — international visitors report

**Site:** Paradise Point Massage Spa, Nairobi — https://paradisepoint.co.ke
**Branch:** `arena/9de1bcfa-paradise-point`
**Date:** 12 December 2026

Twelve items, as specified. Section 12 states exactly what was tested and what
still needs a person or an account. No booking, ranking, review or partnership
is claimed anywhere in this document.

---

## 1. Target markets

Chosen on reasoning, not on fabricated data: where English-language search and
direct-booking behaviour for a Nairobi spa is plausible, and where the site's
current facts (KES prices, WhatsApp booking, no card payment claim) actually
work.

| Priority | Market | Reasoning | What the site does for them |
|---|---|---|---|
| 1 | United Kingdom | Largest long-haul leisure segment to Kenya by general market knowledge; English-language search; strong Nairobi business travel | English pages, GBP-style KES prices, WhatsApp from a UK number, timezone note (UTC+3, no DST) |
| 2 | United States | Long-haul leisure and safari; English-language search | Same, with prices in KES and an explicit "shillings is the amount charged" line |
| 3 | United Arab Emirates | Short flight, large expatriate and business base, weekend travel to Kenya | Business-traveller page, evening appointments |
| 4 | Australia | Long-haul safari market; English-language search | Arrival-day and safari timing pages |
| 5 | Canada | English-language, long-haul leisure | Same as US |
| 6 | India | Large business and diaspora travel base; English-language search | Business page, 45-minute format |
| 7 | South Africa | Regional business and leisure travel; English-language search | Business page |
| 8 | Germany | Large outbound long-haul market; high travel-planning research volume | English page only — see section 4 |
| 9 | Netherlands | Same profile as Germany, smaller volume | English page only |
| 10 | Switzerland | High-value long-haul leisure | English page only |
| 11 | France | Large outbound market, but French-language search dominates | English page only — see section 4 |
| 12 | Italy | Same as France | English page only — see section 4 |

**Deliberately excluded:** markets where a translated page would be required to
compete and no human translation exists. A poor machine translation is worse
than an honest English page, and the brief forbids shipping one as final
content.

**Two audiences, treated separately.** Audience A (planning a Kenya trip from
abroad) is served by the hub, the arrival page and the safari page, which
answer timing questions before travel. Audience B (already in Nairobi) is
served by the business page, the couples page and the WhatsApp-first booking
path. The pages are written so either audience can land on any of them without
being told they are in the wrong place.

**No assumption of wealth.** Every page states the actual price in KES and
names the cheapest suitable option (back and neck, KES 3,500, 45 minutes), not
only the premium ones. Nothing uses "luxury" as a substitute for information.

---

## 2. Keyword findings

| Cluster | Intent | Demand | Difficulty | Commercial value | Where it is targeted |
|---|---|---|---|---|---|
| massage spa nairobi | Commercial | High | High | High | `index.html`, `services.html` |
| couples massage nairobi | Commercial, high intent | Medium | Medium | High (KES 10,000) | `couples-massage-nairobi.html` |
| massage price nairobi / how much is a massage in nairobi | Transactional research | Medium | Low–medium | High | Price tables on every visitor page |
| massage after long flight / jet lag massage nairobi | Research to booking | Low–medium | **Low** | Medium | `relax-after-long-flight-nairobi.html` |
| massage before or after safari | Trip planning | Low | **Low** | Medium–high | `safari-massage-nairobi.html` |
| spa for business travellers nairobi / hotel massage nairobi | Commercial | Low–medium | Low | High | `business-travellers-nairobi.html` |
| swedish vs deep tissue | Comparison research | High (global) | High (global) | Medium (local) | `swedish-vs-deep-tissue-massage.html` |
| what to expect first massage | Pre-purchase anxiety | High (global) | High (global) | Medium | `first-massage-what-to-expect.html` |
| how to book massage nairobi / massage whatsapp nairobi | Transactional | Low | **Low** | **Highest** | `how-to-book-massage-nairobi.html` |
| massage near my hotel nairobi | Local commercial | Medium | Medium | High | Business page + contact page |

**Priority for booking generation**, given limited content effort: the four
low-difficulty, high-intent terms (couples, price, booking, hotel/office) are
worth more than the two high-volume global comparison terms, which will not
rank locally for a long time. The comparison and first-appointment guides exist
because they answer real questions and support the money pages, not because
they are expected to win head terms.

No search volume figures are given because no keyword tool was queried; the
demand and difficulty columns are qualitative judgements and are labelled as
such.

---

## 3. Landing pages built

Five pages this round, joining the existing site. Each has a distinct angle, its
own copy, its own hero image, its own 16:9 preview card, and its own FAQ set —
no page is a reworded copy of another.

| Page | Words | Angle | Distinct content |
|---|---|---|---|
| `international-visitors.html` | 889 | Hub for both audiences | Two booking routes, full price table, "what we cannot do" section, practical details |
| `relax-after-long-flight-nairobi.html` | 748 | Arrival day | Why cabin seats cause specific tension, arrival-day vs next-day choice, timing around landing |
| `couples-massage-nairobi.html` | 572 | Two people | What the room is and is not, choosing pressure for two different people, occasions it suits |
| `safari-massage-nairobi.html` | 655 | Trip timing | Where game-drive stiffness settles, before-vs-after comparison, what fits a layover |
| `business-travellers-nairobi.html` | 604 | Working trip | The 45-minute window, evening slots, hotel/office visits, what to expect |

Every page includes: services with real prices, at least one relevant
photograph, booking instructions (WhatsApp, email, phone), contact details,
location stated honestly as Nairobi, FAQs with `FAQPage` markup, internal links
to the menu and to sibling pages, and a WhatsApp call to action.

**Not built**, and why: *luxury spa* and *honeymoon* pages were considered and
dropped. Both would require claims about facilities and romance packages the
site does not document, and both would have been near-duplicates of the couples
page. Better four honest pages than six thin ones.

---

## 4. Languages

**English only, deliberately.**

| Language | Status | Reasoning |
|---|---|---|
| English (primary) | Live | The site's language, and the language the business operates in |
| French, German, Italian, Dutch, Spanish | **Not shipped** | A machine-translated page with machine-translated prices, booking instructions and FAQ answers is exactly what the brief forbids as final content. Mistranslating "per couple" or a price is a commercial risk, not just an SEO one |

What is in place for a future translation:

- `lang="en-KE"` on every page.
- Self-referencing `hreflang="en-ke"` plus `x-default` pointing at the same URL
  — correct for a single-language site.
- The `head()` helper accepts a `hreflang` list and a `lang` override, so adding
  `/fr/`, `/de/` and the reciprocal `hreflang` cluster is a configuration
  change, not a rewrite.
- A language switcher was **not** added. A switcher that leads to no translated
  page is worse than none.

The correct sequence when translation is funded: professional translation of the
body copy and the booking instructions, prices kept in KES with an
approximate-conversion note, reciprocal `hreflang` (each page lists all
versions including itself), per-language canonical, translated `<title>` and
description, and a switcher that only appears once at least one translation
exists.

---

## 5. Platform eligibility

Assessed, not registered. No listing was created, no approval was claimed, and
nothing was submitted as a tour operator or attraction.

| Platform | Eligible? | Category to use | Requirements | Fees | Direct booking? | Useful here? |
|---|---|---|---|---|---|---|
| **Google Business Profile** | Yes, once the address/service-area question is settled | Spa / Massage spa, plus Massage therapist if offered | Business verification; real address or a configured service area | Free | Only via a booking link you control | **Highest value** — it is the surface for "near me" and Maps |
| **Tripadvisor** | Yes | Spas & Wellness → Massage | Business claim, address, phone; reviews accrue from real guests | Free listing; paid products optional | No — enquiry/website link only | Good for trip-planning research; slow to build |
| **Google Maps (via GBP)** | Yes | Same as GBP | Same as GBP | Free | Booking link only | Essential for navigation and local trust |
| **GetYourGuide** | **Unclear / probably not suitable** | Experiences | Requires bookable, scheduled experiences with instant availability and cancellation terms; commission-based | Commission | Yes, through them | Not a fit while confirmation is manual and no cancellation policy is confirmed |
| **Viator** | **Unclear / probably not suitable** | Spa experiences | Same as above, plus supplier onboarding | Commission | Yes, through them | Same blocker |
| **Klook** | **No for now** | — | Oriented to Asia-Pacific attractions and activities | Commission | Yes | No demonstrable demand from the target markets here |
| **Local directories** | Case by case | Spa | Varies; some charge | Varies | Usually a link | Worth a small number of reputable ones, not bulk submission |

Two blockers are stated plainly because they are commercial, not technical:
marketplaces need instant confirmation and a published cancellation policy, and
**neither is confirmed for this business**. Until they are, listing on
commission platforms would create overbooking risk. Google Business Profile has
no such requirement.

---

## 6. Hotel and hospitality partnerships

**No affiliation is claimed anywhere on the site, and none exists in fact.** The
safari page and the business page both say explicitly that there are no hotel
partnerships and no transfers.

The legitimate route, in order:

1. **A concierge one-pager** (not built yet — it needs real terms first): what
   the spa offers, the price list, the hours, how a guest books, how the hotel
   is credited if an arrangement exists, and a single named contact.
2. **Approach serviced apartments and boutique hotels** near wherever the spa
   actually is. This cannot be written until the address is known, because the
   value proposition is proximity.
3. **Only describe a referral once it is agreed in writing.** Until then, the
   site's existing wording — that we do not claim hotel partnerships — stays.
4. **In-room treatments** are already offered (home/mobile, KES 10,000). The
   pages correctly note that some properties require this to be arranged
   through reception, which is a real operational constraint, not a marketing
   line.

What was **not** done: no "recommended by", no hotel logos, no
"partner of" language, no invented concierge relationships. A hotel-referral
page was not published because a page describing a programme that does not
exist yet would be a claim rather than a description.

---

## 7. Booking improvements

The booking path was audited against the brief's real constraints.

| Requirement | State |
|---|---|
| Works without a Kenyan number | **Yes.** WhatsApp `wa.me/254711762700` and email work from any country; the `tel:` link uses the full international number |
| Country dialling codes | `+254 711 762700` shown in full, `tel:+254711762700` in the link |
| WhatsApp instructions | Each page gives the exact message to send: treatment, date, time, number of people, where you are staying |
| Nairobi timezone | Stated as 08:00–20:00 EAT (UTC+3), with the London offset explained (three hours ahead in winter, two in summer), and the fact that Kenya has no daylight saving |
| Durations | Stated only where the menu states them; "duration confirmed on booking" repeated where that is the menu's position |
| Instant confirmation | **Explicitly denied.** Pages say confirmation is manual and that a sent message is not a booking until there is a reply |
| Cancellation / rescheduling | **No policy invented.** Pages say the terms that apply are the ones confirmed with the booking, and ask if certainty is needed in advance |
| Payment | Prices in KES, described as the amount charged; payment settled directly with the spa; methods to be confirmed at booking. **No claim that international cards are accepted** |
| Advance payment online | None — the site takes no payment |

One improvement was made to measurement rather than to the form: first-touch
landing attribution (section 11) so a booking click from a visitor page can be
traced to the page that started the visit.

Nothing in the booking flow was replaced or simplified; the existing
preselection, WhatsApp message building and form behaviour are unchanged and
still pass their tests (23/23).

---

## 8. Maps and local

| Item | State |
|---|---|
| Google Maps link | Live (`maps.app.goo.gl/iR1AnpUDgd6wdjtP8`), used on the contact page and in JSON-LD `hasMap` |
| Bing / Apple Maps | Not claimed. No listing was verified, so nothing is asserted about them |
| Street address on site | **Not published.** Described as sent with the booking confirmation. This is the honest position while the address is unknown |
| Directions | The contact page carries the Maps link. No step-by-step directions were written, because they would require the address |
| Distances, drive times, airport proximity, hotel proximity | **None stated anywhere.** Every page that would naturally include them says instead that the route is described when the booking is confirmed |
| Coordinates in schema | Not inserted — a `geo` block with a guessed coordinate would be a fabricated location |
| Area served | Nairobi, stated as city-level only |

If the owner supplies the address, the follow-up is small and specific: add it to
`DaySpa` as `address`, add `geo` with the verified coordinates, publish a short
directions section on the contact page, and align GBP to the same values.

---

## 9. AI travel search

The goal is to be *accurately understood* by AI answers — ChatGPT search, Google
AI Mode and AI Overviews, Copilot, Perplexity — not to chase citations.

What makes these pages legible to an AI system is unglamorous and all present:

- **Facts stated plainly, in text, in the same form on every page:** name, city,
  hours, phone, email, price per treatment, duration, booking method.
- **Prices that match across pages**, so a system that reads two pages does not
  find a contradiction. A contradiction is the fastest way to be dropped from
  an answer.
- **Explicit negations** where a plausible assumption would be wrong: no airport
  transfers, no hotel partnerships, no lodge visits, no instant confirmation, no
  claimed payment methods. Both AI systems and human readers benefit.
- **Structured data that matches the visible page**: `DaySpa` with hours and
  price range, `Offer` per treatment, `FAQPage` only where the questions are
  visible, `Article` with real dates, `BreadcrumbList` matching the path.
- **One canonical URL per topic**, so the same question is not answered by three
  competing pages.
- **Question-shaped headings** that match how people ask.

Deliberately absent: no `llms.txt` theatre, no invented AI-specific schema, no
"featured in AI" claims, no keyword-stuffed appendices aimed at a model. There
is no mechanism to guarantee citation and none was promised.

---

## 10. Trust and conversion

| Element | Implementation |
|---|---|
| Genuine photography | All imagery is the site's existing photography of real treatment settings. The nine new preview cards are composed from those same photographs |
| Transparent pricing | Full KES menu on the hub and on every visitor page; "on request" treatments named without a price rather than guessed |
| Clear process | `how-to-book-massage-nairobi.html` gives the exact message to send and what happens next; `first-massage-what-to-expect.html` walks through the appointment in five steps |
| Reviews | **None shown.** No verified reviews exist to quote, so none were written. The pages do not imply social proof that does not exist |
| Policies | Privacy policy linked sitewide; no cancellation or refund policy invented |
| HTTPS | Canonical host and a CSP on every page; HSTS is configured in `.htaccess` but was not verified on the live host |
| Expectations | Every page states what the spa does not offer, which is unusual and deliberate — it prevents a bad first impression at the door |
| Contact | Phone, email and WhatsApp, all identical to the business's real details |
| Certifications, awards, qualifications | **None claimed.** None exist to cite |

---

## 11. Analytics

**Separating domestic from international.** Nothing in the site guesses
nationality, and nothing here does either. Country comes from GA4's own
geo-IP dimension, which is approximate and must be read as a location signal,
not a nationality claim.

Implemented now (no ID invented, nothing fabricated):

- **First-touch landing attribution** in `js/script.js`. The first page a visitor
  lands on, and its group — `international`, `guide`, `conversion`, `core` — is
  stored for the session and attached to every `book_whatsapp`, `book_call`,
  `book_sms`, `contact_email`, `get_directions` and `booking_enquiry` event.
  Verified end to end, including after the site's in-page navigation.
- **Consent gating unchanged:** attribution is stored in session storage and is
  only sent when analytics consent is `all`.

Once a Measurement ID is configured, these are the segments to build — all
standard GA4 dimensions, nothing invented:

| Question | GA4 view |
|---|---|
| Which countries do bookings come from? | Explorations → country × event name (`book_whatsapp`, `book_call`) |
| Which landing pages produce enquiries? | `first_landing_page` × `booking_enquiry` |
| Do visitor-page visitors convert better than home-page visitors? | `first_page_type` × conversions / sessions |
| Which treatments are asked for? | `booking_enquiry` parameters (treatment) |
| WhatsApp vs phone vs email | event name split |
| Are people choosing a language other than English? | not applicable until translations exist; no switcher was added, so no signal is being lost |

**Explicitly not done:** no IP-to-country geolocation, no assumption of
nationality, no dashboard with invented numbers, no fabricated conversion rate.

---

## 12. What was tested, and what is still needed

**Tested in this workspace (preview server, real browser):**

| Test | Result |
|---|---|
| All 15 pages load cleanly | 15/15 — 0 console errors, 0 failed requests, 0 broken images, no overflow |
| Layout across 7 viewports × 7 core pages | 49/49 pass |
| Mobile rendering of the new article layout, including the comparison table | verified by screenshot; the table collapses to labelled rows below 560 px and keeps every value |
| JavaScript disabled | all content visible on new pages (0 hidden blocks), `<noscript>` contact banner present |
| WCAG AA contrast, all 16 pages | pass |
| JSON-LD validity | 16/16 valid, non-empty `@graph` |
| `og:image` real dimensions vs declared | 16/16 match; new cards 1600×900, 16:9, >300k px |
| Sitemap | valid XML, 15 URLs, every image target exists |
| Booking preselection and WhatsApp message | 23/23 pass |
| First-touch attribution | fires with correct values, survives in-page navigation, consent-gated |
| Internal link graph | no orphans, max depth 2 |
| Preview-host rendering (fonts, stylesheets, images) | correct |

**Still needed from the business — these are the blockers, not nice-to-haves:**

1. **Street address, or a decision to operate as a service-area business.** It
   unlocks GBP, maps accuracy, a directions section and hotel proximity claims.
   Until then the site honestly says directions come with the confirmation.
2. **Confirmed payment methods**, in particular whether international cards are
   accepted. Every page currently hedges.
3. **Confirmed cancellation and rescheduling policy.** Without it, marketplace
   listings (GetYourGuide, Viator) are not viable and the booking pages must
   keep hedging.
4. **Confirmation of whether instant confirmation is ever possible.** Several
   platforms require it.
5. **Any genuine, verified reviews.** None are shown because none exist; real
   ones would strengthen every page more than new copy would.
6. **Confirmation of any existing hotel or concierge arrangements**, so a
   referral page can be written around something real.
7. **Budget for professional translation** if the German, French, Italian or
   Dutch markets are to be pursued properly.
8. **A GA4 Measurement ID**, so the attribution work starts recording.

**Not claimed:** no booking, no ranking, no listing approval, no partnership, no
review, no certification, and no test that was not actually run.
