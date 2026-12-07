# Vaanijyam Rebuild v3 — BUILD DONE (Team B)

**Date:** 7 December 2026 (evening IST)
**Status:** COMPLETE and ready for Team C (deploy). Founder-only — not client-ready, not live.
**Location:** `~/workspace/vaanijyam-build/v3/` — `index.html` at v3 root, admin at `v3/admin/`, assets under `v3/assets/`.

## What this is

A full rebuild from scratch, not a patch of Round 2. The founder's verdict on the earlier build was "very bad — just a product page". V3 answers that directly:

- **Direction 1 — Premium Jaipur Heritage** for the storefront (ivory `#F7F0E3`, maroon `#5C1A24`, brass `#9A6B1F`), replacing Round 2's dark ink/teal tech-dashboard skin that read as a demo, not a shop.
- **A real shop, not a product page:** home + shop-all + collections + per-collection + per-product + bag + checkout + Our Story + Letters + policy + contact + size guide.
- **Real photography on 47 of 48 products** (Team A fetched them from vaanijyam.in into `v3/assets/products/`). Round 2 had zero photos — 48 identical grey tiles. That single change is the biggest visible difference.
- **No login wall, no OTP popup anywhere.** Browsing, bag and demo checkout are all guest-first.
- **Works from `file://` as well as a server** — data is inlined as `assets/js/data.js`, no `fetch()` dependency (Round 2 needed a local server).

## Pages (12 storefront + admin)

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Real-photo hero (Palash, full-length shot), headline "Lehariya, from Jaipur.", trust strip with only verified claims, shop-by-collection (8), New Arrivals (13), Rangeelo Lehariya edit with Vaanijyam's own Lehariya banner, Bedsheets with Vaanijyam's own Bedsheets banner, Dresses (7), Letters from Vani teaser, Our Story teaser |
| Shop all | `shop.html` | All 48 styles, live search, collection filter chips, sort by name / price low-high / high-low, count shown |
| Collections | `collections.html` | All 8 collections; 3 with verified lists link through, 5 honestly marked "List to be confirmed" |
| Collection | `collection.html?name=…` | Per-collection listing, rendered from the single product list |
| Product | `product.html?slug=…` | Size-first PDP (Baymard): large photo, verified price, fabric where verified, size pills, size-guide link, demo pincode check (no invented date), Add to Bag, WhatsApp order prefilled with product + size + price, exchange policy box, "More in this collection" |
| Bag | `cart.html` | Quantity steppers, remove, subtotal; delivery charges shown as "To be confirmed", never invented |
| Checkout | `checkout.html` | Demo-labelled guest checkout (name/phone/address/pincode/city, COD or UPI-demo); no payment taken; demo order number + WhatsApp send link on confirmation. Empty bag → redirected to the bag with a clear message, never a black/blank page |
| Our Story | `story.html` | Working story page — fixes the old site's dead 404 footer link. Only verified facts; nothing invented about Vani |
| Letters from Vani | `letters.html` | All 6 letter titles, linked to the live blog; no covers (live covers are broken), no dates (unverified), no rewritten excerpts, no "Hi,I" typo reproduced |
| Exchange & returns | `policy.html` | Policy exactly as published (7-day, store-credit-only 1 year, 10–15 days, first exchange free, ₹199 repeat fee, sale tiers, 2-day damage claim, free reverse pickup) + the two live contradictions flagged honestly + shipping section stating no shipping policy is published yet |
| Contact | `contact.html` | Address, phone/WhatsApp, store hours (9am–9pm) and customer-service hours (10am–6pm) labelled separately, Google Maps link, WhatsApp-composer form (no fake backend, no unconfirmed email inbox) |
| Size guide | `size-guide.html` | Size codes S(36)–7XL(54) as listed on vaanijyam.in; garment measurements marked "to be confirmed"; honest 7XL line |
| Admin (One-Screen OS) | `admin/index.html` | Round 2 admin carried over (8 tabs: Today, Orders, Stock, Inbox, Payments, Returns, Tasks, Site Health), Direction 2 Futuristic |

## What changed vs Round 2

1. **Skin:** dark Direction 2 storefront → warm Direction 1 Heritage. Maroon header/footer, ivory pages, brass rules, Georgia serif display + Inter body.
2. **Photos:** 0 real photos → 47 real product photos + 2 real Vaanijyam brand banners. 1 labelled placeholder (Peachy Dress — no photo fetched).
3. **Structure:** 6 pages → 12 pages + admin; home is now a shop front (collections, edits, letters, story), not a single product list.
4. **Hero:** grey placeholder tile → real full-length Palash photograph, headline + CTA above the fold.
5. **Checkout:** no checkout existed → full demo guest checkout with confirmation + WhatsApp handoff; empty-bag checkout redirects to the bag (old site's black-page defect fixed by design).
6. **Our Story:** dead link → live page. Blog: broken covers → no covers, honestly labelled.
7. **Size guide:** did not exist → exists, with the honest 7XL line.
8. **Copy fixes:** "hand-tied" claim softened to "Lehariya, from Jaipur" (hand-tied/dyed is not in the verified data); collection counts corrected (3 verified collections + New Arrivals edit, 5 unverified — not "four and four").
9. **Admin fixes applied:** fonts replaced with verified per-weight woff2 (8 distinct md5s — Round 2 audit V-3 is now fixed by file replacement); the post-audit Round 2 fixes were already in the carried-over code (7XL "to be confirmed" wording, King-only bedsheets, no context-free price quick-reply, security note only on Today, non-sticky topbar so no sticky-nav overlap, exchange completion sets COD-collected, money tables scroll horizontally at 360px).
10. **No fake claims anywhere:** no 7XL promise, no "ships in 1–2 days", no unconditional free shipping, no bestseller/review/stock-count inventions, no disputed names as products (Saakhi/Zaya/Gulnaar/Meera appear only in the admin's deletion record), one price format (₹1,595) everywhere, professional English on all product surfaces.

## Photo usage (verified by Team B, own eyes)

- **Fetched / real: 47 of 48 products.** Files in `v3/assets/products/<slug>.webp`, all valid images (640px wide, portrait), each matching its product name. Own-eyes sample checked: Palash (both shots — same orange Bandhani co-ord, confirmed same garment), Kusum (pink Lehariya suit with dupatta), Maharaja (red bedsheet, styled bed), Orchid Dress (lavender print dress), plus both brand banners (Lehariya blue banner, Bedsheets banner). No competitor, stock or AI image used.
- **Missing: 1 — Peachy Dress (₹750).** No photo file was fetched for it. It shows the clean labelled placeholder "Photo coming from Vaanijyam" on every surface (shop grid, collection, product page, bag). Nothing else is missing.
- **Hero:** `palash-real-photo.webp` (proven shot from the showcase, 640×960) + `palash.webp` as the product photo (same garment, second shot).
- **⚠️ OPEN ITEM — Team A inventory file not yet written:** `~/workspace/vaanijyam-research/VAANIJYAM_PHOTO_INVENTORY_V3_2026-12-07.md` does **not exist** at handover time. Team B verified the photos directly from the files (existence + validity + own-eyes sample above) instead of relying on the inventory, so the build is not blocked — but Team A should still deliver the inventory document, and Team C should confirm it matches this list before deploy.

## Verification done by Team B (evidence, not claims)

- **Prices:** all 48 `data.js` entries compared name-by-name and price-by-price against `vaanijyam-data.json` — **0 mismatches** (47 priced + Orchid Dress price-TBC).
- **Contrast (WCAG 2.2 AA, computed):** body/ivory 11.15:1, maroon/ivory 11.38:1, muted/ivory 7.86:1, white/maroon 12.90:1, placeholder label 7.25:1, white/WhatsApp-green 6.62:1, ivory/maroon 11.38:1, maroon/card 12.69:1 — **all PASS (≥4.5:1)**. This fixes Round 2 audit V-4 (placeholder 3.88:1).
- **Fonts:** storefront 6 woff2 = 6 distinct md5s; admin 8 woff2 = 8 distinct md5s. No duplicates.
- **Banned-claim grep:** "ships in 1–2 days", "Only 3 left", "Bestseller", competitor names, `user-scalable=no` — all absent. "7XL" appears only as "to be confirmed per style" or as a quoted audit finding / live-site size-code list.
- **JS syntax:** `node --check` passes on storefront `data.js` / `app.js` and admin `app.js` / `data.js`.
- **Serving check:** local HTTP server returned 200 for all 12 storefront pages + admin + query-string URLs (`product.html?slug=palash`, `collection.html?name=Bedsheets`) + the Palash photo.
- **Links/images:** every local href/src resolves to an existing file (query-string URLs resolve to their template files).
- **Skills used (SKILL.md read first):** `ecommerce_uiux` (one job per screen, size-first PDP, identical card anatomy, trust only from real things), `frontend_craft` v2.0 (semantic HTML, phone-first, 44px taps, 16px input floor, no `user-scalable=no`), `frontend_best_stack_2026` (360px no-scroll, 4.5:1, states designed, transform/opacity-only motion), `design_taste_frontend` v2.0 (AI-look hunt: no gradients, left-aligned type, 8pt spacing rhythm, real photos only), `ui_ux_design_system` (tokens before components, accessibility gate), `design_motion_spec` v2.0 (hero entrance + press feedback only, reduced-motion off-switch), `website_design_craft` v2.0 (Hallmark Floor gates, structure variety). Benchmarks applied: Baymard product-page UX (size as buttons, return policy on PDP, total cost near buy), WCAG 2.2 AA, NN/g dashboard rules for the admin.

## Known gaps (honest list — nothing hidden)

1. **No live-browser / real-phone check yet.** All phone verdicts are construction-only (CSS/DOM arithmetic). A live check at 360/393/430 + laptop is still required before any founder showing — fold, sticky header on scroll, money tables at 360px, keyboard-open checkout.
2. **No Lighthouse / Core Web Vitals measurement.** Page weight is small (largest page ~29KB HTML + ~7MB photos total across the catalogue, lazy-loaded below the fold), but no LCP/CLS/INP numbers exist. Do not quote any.
3. **Product/collection pages are JS-rendered templates.** With JavaScript off they show "Loading product…" — acceptable for a demo, not for production (production needs server rendering or pre-rendered pages).
4. **Per-product size availability still UNVERIFIED** (inherited from the audit). No size is shown as in stock; the site says so. A live per-product size check is still the #1 data gap.
5. **Peachy Dress photo missing** (see above). Team A to supply or Vaanijyam to confirm.
6. **Team A photo inventory document missing** (see above).
7. **Admin is demo-only, unchanged logic:** pre-seeded demo data; no 2FA/roles/audit-log/server enforcement (launch blockers, stated on screen); admin logic was re-verified in the Round 2 audit (47-test jsdom run + independent probes) and the code is unchanged except fonts + footer line — the test itself was not re-run in v3 because `/tmp` was wiped between sessions.
8. **Checkout is demo-only:** no payment, no order is sent anywhere unless the customer taps the WhatsApp link. Delivery charges/date, shipping timelines, free-shipping threshold, courier, GSTIN, reviews, and which email inbox works are all still unverified — the site says "to be confirmed" wherever they would appear.
9. **No build cost / timeline / TCO in this file** (Round 2 audit V-5, carried over) — that is quoting work for the coordinator/founder, not code.
10. **Design direction is founder-to-confirm.** Direction 1 Heritage is the research recommendation; the founder has not picked. If he picks otherwise, only palette + display face change — the structure, copy and photos carry over.

## Files

- Storefront: `index.html`, `shop.html`, `collections.html`, `collection.html`, `product.html`, `cart.html`, `checkout.html`, `story.html`, `letters.html`, `policy.html`, `contact.html`, `size-guide.html`
- `assets/css/style.css`, `assets/js/data.js`, `assets/js/app.js`, `assets/fonts/` (6 woff2), `assets/products/` (48 files: 47 product photos + `palash-real-photo.webp`), `assets/brand/` (4 Vaanijyam banners, 2 used on home)
- Admin: `admin/index.html`, `admin/app.js`, `admin/data.js`, `admin/styles.css`, `admin/fonts/` (8 woff2), `admin/BENCHMARK.md` (Round 2, carried over)
