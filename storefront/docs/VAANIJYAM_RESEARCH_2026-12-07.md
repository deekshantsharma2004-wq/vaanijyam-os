# Vaanijyam — Client Research Report
## Craft N Build | Research only — no build, no contact, no quote
**Date:** 7 December 2026
**Client:** Vaanijyam — Premium Indian Ethnic Wear, Jaipur — https://www.vaanijyam.in/
**Prepared by:** Coordinator + 4 research teams (Site Audit, Niche & Market, Competitor Teardown, OS/Backend Design) + independent Devil's Advocate & Guardian
**Status label (honest): DESK RESEARCH + LIVE BROWSER AUDIT — NOT fully checked.** A live desktop browser audit was done 12:27–12:30 IST on 7 Dec 2026 (no buy, no sign-in) and is incorporated as verified evidence (§1B). Several findings still need a live logged-out walkthrough of checkout with items, a live Instagram profile check, and client discovery before any pitch. Nothing in this report is a promise to the client. No build cost, launch date, or price quote is given — build cost was not quoted in this research and must be quoted separately.

---

## 1. What we verified about Vaanijyam (facts, not claims)

### 1A. Verified from site crawl (22 Nov 2026 crawl, re-fetched 7 Dec 2026)
- Address: 30-A, Vishvesharia Nagar, Gopalpura Bypass, Jaipur, Rajasthan 302018.
- Phones: +91-7426877067, +91-9829000000. WhatsApp: +91-7426877067.
- Hours: store Mo–Su 09:00–21:00 (schema); customer-service hours shown as 10:00 AM–6:00 PM in the footer — **conflict, see §2**.
- Stated price range (schema): ₹500–₹10,000. Observed New Arrivals all ₹1,295–₹2,295.
- New Arrivals (verified prices): Jhilmil ₹1,595; Mithas ₹2,295; Kasturi ₹1,595; Akshata / Deep / Diya / Genda / Payal / Gulal / Phool ₹1,295 each; Shagun ₹1,895; Utsav ₹1,295; Palash ₹1,595.
- Collections: Co-ord Craze, Two Piece Charm, Dupatta Suits, Dresses, Rangeelo Lehariya, Plus Size, Bedsheets, Tyohaar-Festive wear.
- Dresses ₹750–₹795 (e.g. Peachy ₹750; Valencia / Sunkiss ₹795). Bedsheets flat ₹995 (Maharaja, Green Grace, Inayat ₹995).
- Founder is Vani. Blog "Letters from Vani" — first-person founder voice ("Vaanijyam didn't start with a proper plan…"). Also an SEO guide "Looking for the Perfect Cotton Outfit? Start Here".
- Contact-form query types: General Inquiry, Product Question, Order Status, Size Guide Help, Return & Exchange, Shipping & Delivery, Custom Order, Wholesale Inquiry, Partnership, Feedback, Complaint, Other.
- Login via mobile OTP on WhatsApp.
- Product descriptions are detailed and good (fabric, occasion, neckline, lining — e.g. Panchrang ₹1,895 premium georgette, Gota Patti work, mul cotton lining).
- Trust badges on product pages: "FREE SHIPPING / 7-DAYS easy return and exchange / We ship WORLDWIDE".
- Return/exchange policy (fetched from /pages/exchange-and-return-policy): 7-day exchange/return on non-sale items; free reverse pickup, initiated within 48 hrs; processing typically 10–15 days; **refund = store credit only (full amount, valid 1 year)** — no cash refund to original payment method; first size/style exchange free, subsequent exchanges or credit-note orders ₹199 shipping fee; sale items ≤15% off: size exchange only + ₹199 restocking fee; sale >15% off: no return/exchange; damage/missing claim within 2 days with photos; cancellation only before shipping.
- Google Business listing exists ("Vaanijyam (वाणिज्यम्)", Clothing Store, Gopalpura Bypass Rd, Jaipur, 9am–9pm daily, phone +917426877067, "Price Level: expensive"). Google rating / review count: **UNVERIFIED — no rating surfaced**.
- Offline evidence: exhibition at Unique Emporia (Clubhouse), Jagatpura, Jaipur, 11 May 2025, 11am–6pm — "manufacturers of premium cotton wear… exclusive Jaipur exhibition prices".
- Vaanijyam is also listed on Myntra (Bandhani Gotta Patti set MRP ₹4,999, selling ₹4,999, best price ₹4,699 — as fetched; marketplace listing, not own-site price).

### 1B. LIVE BROWSER AUDIT — verified evidence, 12:27–12:30 IST, 7 Dec 2026 (desktop, no buy, no sign-in)
This audit was run in a live browser by the parent agent and is the strongest evidence in this report. It confirms, corrects, and extends the crawl audit:

| # | Live finding | Evidence |
|---|---|---|
| L1 | **First paint ~8–10 seconds blank white + grey skeleton + spinner** on homepage/category/product | Timed on live load; site is slow to first meaningful paint |
| L2 | **OTP popup intrusive** — "Unlock Superior Discounts / Sign In With OTP Via WhatsApp" appears on first visit and **reappears on other pages** | Seen on homepage and again on navigation |
| L3 | **No MRP / strikethrough / discount % anywhere; no ratings; no sizes on product cards** — only an ADD button | Cards across homepage and category |
| L4 | **"Styled in Motion" ~70 items, with duplicates** (Kavya, Daisy, Bloom, Hina, Zoya appear twice); low-contrast white price text | Section inspected live |
| L5 | **Logo alt text still "ShopEase Logo"** — template leftover, brand name not in the logo alt | Page source / inspector |
| L6 | **No shipping / COD / returns trust strip on the homepage body** | Homepage inspected |
| L7 | **Category "Co-ord Craze": filters are size S–7XL, price, sort only.** No product count, no colour/fabric/occasion filter, no breadcrumbs | Category page inspected |
| L8 | **Sampled products show only L–3XL despite the filter offering S–7XL; no notify-me** for out-of-range sizes | Sampled product cards in category |
| L9 | **Product "Palash" ₹1,595: good photos once loaded, but breadcrumb broken** — "Home \| 6abdfbe335d2f9bc9e6a094d \| Palash" (raw ID as the middle crumb) | Product page inspected |
| L10 | **No rating/review, no stock indicator, no delivery date / pincode check, no shipping threshold on product page. Duplicate ADD TO CART (main + sticky).** No exchange-eligibility badge although the policy says eligible items should be marked | Product page inspected |
| L11 | **Empty cart is clean but has no recommendations or trust copy. Checkout from empty cart: blank BLACK page behind the OTP popup; the X did not dismiss it; Escape went back to /cart** | Cart → checkout flow, empty cart |
| L12 | **Checkout WITH items was NOT tested** (no-buy brief) — mark as untested gap, NOT a confirmed failure | — |
| L13 | **Blog "Letters from Vani": all 6 cover images FAILED** (485×324 unavailable), grey boxes; no dates; no "Read More"; excerpts truncated; typo "Hi,I don't…" | Blog page inspected |
| L14 | **General Blogs: 3 posts, images OK, also dateless, author shown as "ADMIN"** | Blog page inspected |
| L15 | **"Our Story" footer link is a dead 404:** https://www.vaanijyam.in/pages/the-vaanijyam-story | Link clicked live |
| L16 | **Contact page is the fastest page, no popup.** Address, phone +91-7426877067, hours Mon–Sun 9am–9pm — **conflicts with footer 10am–6pm** | Contact page inspected |
| L17 | **Email spelling inconsistent:** domain is vaanijyam.in but emails are written vaanijiyam.in (extra "i"). Footer shows info@vaanijiyam.in; the policy page shows contact@vaanijiyam.in. **Correct address is unclear — do not guess which inbox works** | Footer vs policy page |
| L18 | **Trust/policy (live-confirmed): COD yes; Razorpay; 7-day exchange/return (non-sale); free reverse pickup; first exchange free then ₹199 shipping; refunds STORE CREDIT ONLY (no money-back, 1 year valid, 10–15 days); sale >15% off no return; sale exchange ₹199 restocking fee; claims within 2 days with photos; cancellation only before shipping** | Policy pages read live |
| L19 | **Policy mentions non-returnable "Furniture, Tableware, T-shirts and Fragrances" — template copy mismatch for an ethnic-wear store** | Policy page text |

**What the live audit settles:** COD exists (crawl could not establish it — now confirmed YES, Razorpay as gateway). The OTP popup is genuinely intrusive and reappears. The site is slow to first paint (~8–10 s). The "Our Story" link is dead. Blog covers are broken. The breadcrumb exposes a raw database ID. The empty-cart checkout path shows a black page behind an undismissable OTP popup (empty-cart case only; with-items checkout untested).

### 1C. Guardian re-verification (coordinator, 7 Dec 2026 — 5+ facts checked against live sources)
1. **GST ₹2,500 cliff — VERIFIED.** Lok Sabha Unstarred Q.2509 / Ministry of Finance: 56th GST Council, effective 22 Sep 2025 — apparel up to ₹2,500/piece at 5% (threshold raised from ₹1,000), above ₹2,500 at 18% (up from 12%). Handmade/hand-embroidered items stay at 5% with threshold removed in specific cases. Sources: https://sansad.in/getFile/loksabhaquestions/annex/186/AU2509_91dkFJ.pdf and https://taxguru.in/goods-and-service-tax/gst-garments-rs-2500-raised-18-percent-rationalise-tax-structure.html
2. **Shopify India Basic pricing — VERIFIED (via Oct 2026 secondary checks of shopify.com/in/pricing).** Basic ₹1,994/mo monthly / ₹1,499/mo yearly; 2% third-party transaction fee on Basic; Shopify Payments NOT available in India, so Razorpay (2% + GST) sits on top. 18% GST applies to the subscription too (₹1,499 → ~₹1,769/mo effective). Sources: https://www.shoopy.in/blog/is-shopify-worth-it-for-d2c-brands, https://cartwhizz.com/blogs/best-shopify-alternatives-india
3. **Vaanijyam homepage (prices, collections, footer contacts) — VERIFIED by direct fetch 7 Dec 2026** (crawl cache 22 Nov 2026): 12 New Arrivals ₹1,295–₹2,295, 8 collections, phones +91-9829000000 / +91-7426877067, email info@vaanijiyam.in, hours 09:00–21:00, price range ₹500–₹10,000. https://www.vaanijyam.in/
4. **Category-page OTP wall — REPRODUCED by Devil's Advocate (own open, 7 Dec 2026).** /category/6a05ed4d30dfa379f245d2a0 returned only "Enter Mobile Number / OTP will be sent on WhatsApp" in the 22 Nov crawl; homepage renders WITHOUT login. So it is a category/deep-link wall, not a whole-site wall. One category ID proves nothing about all categories — needs a live logged-out walkthrough of every collection.
5. **WhatsApp Meta India rates — VERIFIED (Devil's Advocate spot-check, Nov–Dec 2026 sources citing Meta's rate card, eff. 1 Oct 2026).** Marketing ₹0.8631/msg; Utility/Authentication ₹0.1150; service replies first 1,000/mo free then ₹0.1150; all +18% GST. INR-billing migration deadline 31 Dec 2026. BSP markups (10–26% reported) are extra.
6. **Shiprocket plans — VERIFIED (Devil's Advocate spot-check, Nov 2026 sources).** Lite free (up to ~5 orders/mo), Business ₹199, Advanced ₹499, Pro ₹799/mo; average shipment ~₹36–45; COD standard remittance D+8 (D+2 costs 0.99%); freight extra; GST extra.
7. **Lehariya NOT GI-tagged; Sanganeri & Bagru hand block print ARE GI-registered — VERIFIED in substance (Lok Sabha GI annex).** Do not state GI years — sources disagree (Sanganeri 2010 per registry; Bagru 2011 vs "2024" in blogs). Do not market Lehariya as GI-tagged; authenticity claims must rest on hand-tied/dyed process, not GI.

---

## 2. Current-site gaps table (crawl audit + live browser audit combined)

Severity: High = loses sales or blocks browsing; Med = costs trust, conversions, or staff time; Low = polish/compliance.

| # | Gap | Evidence | Severity | Impact |
|---|---|---|---|---|
| G1 | **Possible login/OTP wall on category pages** | Crawl of /category/6a05ed4d30dfa379f245d2a0 returned OTP screen only, no products; reproduced by Guardian. Homepage renders without login. Scope across categories UNVERIFIED | High (if real for all categories) | If real, browsing is blocked for new visitors; if a crawler/modal artifact, still a crawlability + SEO problem. Verify live FIRST |
| G2 | **OTP popup intrusive, reappears on other pages** | Live audit L2: "Unlock Superior Discounts / Sign In With OTP Via WhatsApp" on first visit and again on navigation | High | Blocks browsing, trains visitors to leave; popup dismissal must be fixed before any traffic spend |
| G3 | **First paint ~8–10 s blank white + skeleton + spinner** | Live audit L1 | High | Most traffic is phone/Instagram-led; slow paint kills bounce, SEO, and festive-peak sales |
| G4 | **Checkout from empty cart = blank BLACK page behind OTP popup; X did not dismiss; Escape went back to /cart** | Live audit L11 (empty-cart case only) | High | Broken-feeling checkout path; with-items checkout UNTESTED — must be walked live before any claim |
| G5 | **No customer reviews / ratings found in searches run** (site, Google, Justdial) | No review text, stars, or counts in any fetch; review searches returned no Vaanijyam ratings. NOTE: absence from search is not proof of zero — method not fully recorded; spelling variant "Vaanijiyam" may hide listings | High | Biggest trust gap for a ₹1,295–₹2,295 premium brand; every sale must be won on faith + WhatsApp chat |
| G6 | **Refund = store credit only, 10–15 day processing** | Policy page (fetched) + live audit L18 | High | Suppresses first orders (no money-back safety net); slow cycle generates "where is my refund?" WhatsApp load |
| G7 | **No MRP / strikethrough / discount %; flat prices only** | Live audit L3; all prices single value in crawl | Med | No urgency/value anchor; sale policy mentions 15%-off tiers but no discounted prices are visible — sale merchandising is invisible |
| G8 | **No size guide page found in crawl; sizes only as S(36)–7XL(54) codes** | No size-chart page found in search; "Size Guide Help" exists only as a contact-form query type | Med | Size confusion → wrong-size orders → exchanges (₹199 + 10–15 days + reverse pickup). Costliest at 7XL |
| G9 | **Size availability inconsistent: filter offers S–7XL but sampled products only L–3XL; no notify-me** | Live audit L7–L8; crawl variant data varies by listing (M–3XL vs full S–7XL) | Med | Plus-size is the headline differentiator but not reliably available — disappointment + wasted ad clicks. Needs a full catalogue count (how many SKUs reach 7XL, in which categories?) |
| G10 | **No stock indicator; no delivery date / pincode check; no shipping threshold** | Live audit L10; only "Qty: 1" on product pages; "FREE SHIPPING" badge with no minimum or exclusions found | Med | Buyers can't tell if a size is available until checkout/WhatsApp; out-of-stock orders = cancellations + complaints |
| G11 | **Broken breadcrumb exposes raw ID** — "Home \| 6abdfbe335d2f9bc9e6a094d \| Palash" | Live audit L9 | Med | Looks unfinished/template; hurts trust and SEO (no category in breadcrumb) |
| L12 | **"Our Story" footer link is a dead 404** | Live audit L15: /pages/the-vaanijyam-story = 404 | Med | The founder story is the brand's best asset and its footer link is dead |
| G13 | **Blog "Letters from Vani": all 6 cover images failed (grey boxes), no dates, no "Read More", excerpts truncated, typo "Hi,I don't…"** | Live audit L13 | Med | The brand's storytelling surface looks broken; General Blogs also dateless with author "ADMIN" (L14) |
| G14 | **Logo alt text still "ShopEase Logo" — template leftover** | Live audit L5 | Med | Template residue on a premium brand; also an SEO/accessibility miss |
| G15 | **"Styled in Motion" ~70 items with duplicates (Kavya, Daisy, Bloom, Hina, Zoya twice); low-contrast white price text** | Live audit L4 | Med | Catalogue looks padded and careless; duplicate listings confuse shoppers and stock |
| G16 | **No shipping/COD/returns trust strip on homepage body** | Live audit L6 (COD and Razorpay now confirmed live — the facts exist, they are just not shown) | Med | "COD hai?" / "shipping charges?" become WhatsApp questions on every order |
| G17 | **Two support-email spellings; correct inbox unclear** — footer info@vaanijiyam.in vs policy contact@vaanijiyam.in; both use "vaanijiyam" (extra "i") vs domain vaanijyam.in | Live audit L17; crawl also showed both. Which inbox works is UNVERIFIED — do not guess | Med | Misdirected/lost emails; customers may email a dead inbox; brand/domain spelling confusion |
| G18 | **Policy mentions non-returnable "Furniture, Tableware, T-shirts and Fragrances" — template copy mismatch** | Live audit L19 | Med | Tells a careful reader the policy was copied from another store's template; undermines trust |
| G19 | **Customer-service hours conflict (10am–6pm footer vs store 9am–9pm contact page)** | Crawl + live audit L16 | Low | Sets wrong expectations for WhatsApp reply times |
| G20 | **Category filters only size/price/sort; no product count, no colour/fabric/occasion filter, no breadcrumbs** | Live audit L7 | Low–Med | With a growing catalogue, shoppers can't narrow by size/price/occasion — hurts plus-size and festive discovery |
| G21 | **No newsletter / lead capture visible; no first-order incentive** | No signup text in any homepage/footer fetch | Low | No way to recover abandoning visitors; repeat purchase relies on Instagram recall |
| G22 | **No GSTIN / legal entity name / payment badges in footer** | Footer text shows none of these | Low–Med | Trust + compliance gap; B2B/wholesale buyers will ask |
| G23 | **Duplicate ADD TO CART (main + sticky) on product page; no exchange-eligibility badge though policy says items should be marked** | Live audit L10 | Low–Med | Duplicate CTA confuses; missing eligibility badge wastes the policy's own merchandising |
| G24 | **Empty cart has no recommendations or trust copy** | Live audit L11 | Low | Wasted recovery surface |
| G25 | **Identical page title on every page in crawl cache ("Vaanijyam - Premium Indian Ethnic Wear")** | Crawl cache 22 Nov — DOWNGRADED: stale-cache artifact possible; needs live check, not presented as confirmed | Med (SEO, if confirmed) | Product/category pages cannot rank for their own keywords ("leheriya suit set", "plus size kurta 7XL") |
| G26 | **JS-rendered pages; crawler saw "Loading product details…" on some product URLs** | Search-result crawl — DOWNGRADED: needs live check | Med (SEO, if confirmed) | Pages may be invisible/blank to Google; new products may never get indexed |
| G27 | **No shipping policy page / delivery timelines found in crawl** | Not found in crawl — DOWNGRADED: absence from crawl ≠ absence from site; live check required | Med | "How many days?" becomes a WhatsApp question on every order; international buyers have no cost/timeline info |
| G28 | **Instagram presence — follower count, engagement, recency all UNVERIFIED** | Search snippets reported ~12K followers and 16–32 likes/post with newest post Aug 2026, but Guardian's own search returned zero relevant results for @vaanijyam — these numbers cannot be verified from public search and need a live profile check with date + method. **Do not quote any IG number to the founder or client until then.** Managed by @madhuntmedia per bio snippets (unverified live). "DM us to order" CTAs split sales off-site (per snippets) | Med | If true, 12K followers are not converting to site traffic; DM ordering creates manual workload and untracked sales — but the numbers themselves are unverified |

### Quick wins (audit suggestions only — no build decisions)
1. Verify the category login wall + with-items checkout live, today — if real, they are fix #1 and #2.
2. Fix OTP popup: show once, dismissible, never block browsing or checkout; never reappear across pages in one session.
3. Fix first paint (8–10 s): image optimisation, lazy load, no heavy video autoplay on lists.
4. Fix the dead "Our Story" link; fix blog cover images; add dates + Read More; fix the "Hi,I don't…" typo.
5. Fix breadcrumb (real category name, not raw ID); fix logo alt text ("ShopEase Logo" → Vaanijyam).
6. Publish payment methods visibly (COD yes, Razorpay, UPI/cards) on product page + footer — kills the most common WhatsApp question.
7. Publish a Shipping & Delivery page (domestic timelines, international timelines/charges, free-shipping threshold, courier partner).
8. Publish a real size guide (body-measurement chart S–7XL, cm/inch) linked from every product page; add per-size garment measurements on the product page.
9. One support email address; confirm which inbox actually works; fix the vaanijiyam/vaanijyam spelling risk.
10. Add stock + delivery-date info on product pages ("In stock", "Ships in X days", pincode check); add notify-me for out-of-range sizes.
11. Add a reviews system (even simple verified-buyer reviews + Google-review link) — biggest trust lever.
12. De-duplicate "Styled in Motion"; fix white-on-image price contrast; remove template policy lines (Furniture/Tableware/T-shirts/Fragrances).
13. Add hero text + CTA (headline, one-line promise, Shop New Arrivals button) so the first screen sells in words, not just pictures.
14. Instagram → site bridge: product links instead of only "DM us to order"; UTM tracking; revive posting cadence (recency unverified — check live first).

---

## 3. Niche & market — Indian ethnic wear D2C, India 2026

**Headline: the market is large, slow-growing overall, fast-growing in branded/organised ethnic. The prize is the shift from unorganised to branded, not the total.**

### 3.1 Market size & growth (ranges, not points — sources disagree on scope)
| Estimate | Value | Growth | Source |
|---|---|---|---|
| Wazir Advisors | ₹2.4 lakh crore in 2024; ₹3.3 lakh crore by 2029 | ~6.6% implied CAGR | FirstResort 2026, citing Wazir via Hindustan Times |
| Motilal Oswal via Mint | ₹1,800 bn FY20 → ₹2,400 bn FY25 | 5.5–6% CAGR | FirstResort 2026 |
| CRISIL | ~30% of apparel market FY24, falling to 25–28% by FY29; women's ethnic ~₹1.3 trn FY24 → ~₹2 trn FY29 | ~8–9% CAGR | FirstResort 2026, citing CRISIL |
| Grand View Research | $19.09 bn (2023) → $30.45 bn by 2030 | 6.9% CAGR | Couponzania, checked Aug 2026 |
| Apparel Resources | $22 bn FY24 → $26.9 bn by FY26 | ~10.6% CAGR | Couponzania, checked Aug 2026 |
| VYANS Intelligence | $21.5 bn (2025); $22.8 bn (2026); $32.7 bn by 2032 | 6.17% CAGR 2026–32 | VYANS report, base year 2025 |

**Guardian note:** the $19–22 bn vs ₹2.4 lakh crore (~$28 bn) gap is largely definitional/FX (scope: women-only vs all ethnic; organised vs total incl. unorganised tailoring) — present as a range with scopes, not as a contradiction. **Do NOT use:** 6Wresearch "$411 million (2025)" (two orders of magnitude below every other estimate, internally inconsistent 12.6% vs 8.1% CAGR) and BusinessResearchInsights "$250.03 bn in 2026 → $708 bn by 2035" (implausible, likely a mislabelled global figure).
- Women's wear is 70% of ethnic wear (Wazir). Ethnic is 60–65% of women's clothing in India but only ~7% of men's (CRISIL).
- Organised/branded ethnic is only ~15–20% of the total market (~₹28,000–37,000 crore, growing ~20%/yr per aggregator estimate cited by Couponzania); branded ethnic grew 18–20%/yr, organised share ~11% → ~19% FY19–FY22 (Motilal). Vedant Fashions (Manyavar parent): branded share of wedding/celebration wear 10% FY15 → 15–20% FY20 → 28–32% FY25. **Implication: most of the ₹2.4 lakh crore is still unorganised/local/tailor — the branded/D2C prize is the shift.**
- Online share for ethnic wear specifically: **no authoritative figure found — UNVERIFIED as a precise %.** Directional: Flipkart 6m+ ethnic-wear buyers/yr, Tier-3/smaller towns = 55% of shopper volume; Myntra 3.85 lakh ethnic styles from 1,000+ brands (2023). India D2C totals contradict each other (Inc42 $65 bn GMV 2026 vs Mordor $108.76 bn 2026) — use Inc42 for benchmarking, Mordor only as an upper bound.

### 3.2 Price bands — where ₹500–₹10,000 sits
- **The ₹2,500 GST cliff is the pricing strategy (VERIFIED, §1C).** Garments up to ₹2,500/piece pay 5% GST; above ₹2,500 pay 18% (from 22 Sep 2025; was 12% above ₹1,000). CMAI estimated ethnic/festive sales fell 15% at Diwali 2025, branded garments above ₹2,500 down 5–7%, below ₹2,500 up 7–8%. **For Vaanijyam: every SKU just above ₹2,500 carries a real tax + demand penalty; pricing architecture around ₹2,499 vs ₹2,999 matters more than fabric story at that boundary.** (Biba cutting prices to ₹2,500 was NOT verified by the Guardian — do not claim it.)
- Street/marketplace medians (live listing reads, 29 Nov 2026): Myntra women's kurtas median ₹827 (range ₹304–₹1,959, n=69); AJIO median ₹580 (range ₹169–₹1,680, n=115) — Zoutons. Under-₹999 kurtis on Myntra (25 Nov 2026): ₹443–₹948.
- Brand ladders (Juniper Fashion guide, 2026): Libas ₹700–₹3,000; Juniper ₹999–₹3,500; W for Woman ₹1,500–₹5,000; Biba ₹1,500–₹6,000. Co-ord sets: ~₹800 on Meesho/Amazon; mid-range brands ₹1,500–₹3,500.
- Mapping Vaanijyam: ₹500–₹999 = value/daily-wear (competes with marketplace medians); ₹1,000–₹2,500 = mid / sweet spot (below GST cliff, office + festive-ready); ₹2,500–₹5,000 = premium branded zone (Biba/W territory, 18% GST); ₹5,000–₹10,000 = premium/festive, needs fabric/craft justification — **no sourced average for this band; UNVERIFIED as a segment size.** Bedsheets at ₹995 = low-ticket basket/gifting add-on.

### 3.3 Plus-size opportunity (up to 7XL/54)
- Real demand, thin organised supply in ethnic wear; 7XL is rare **among the sampled mainstream brands on the sampled day** (Guardian downgrade — Amydus goes to 9XL, Libas to 6XL).
- Indian plus-size market ~$1.25 bn, FICCI-projected 11% CAGR; over 30% of Indian women wear sizes above 14 (Pluss.in blog citing FICCI) — **indicative only; no primary FICCI report was located.**
- Snitch (menswear, 130+ stores) reports demand for 3XL–6XL growing 15–20% YoY while smaller sizes are steady; plus range ~35–40% of apparel sales (Financial Express, 2026) — menswear, directionally supportive, not directly transferable.
- Who serves extended sizes: Pluss up to 10XL; Apella XS–10XL with free custom tailoring; Amydus (women's, Delhi) 2XL–9XL; The Pink Moon up to 6XL; BlissClub up to 4XL; Biba to 3XL, W to 4XL, Juniper to 4XL, Libas to 2XL in the Juniper guide (Guardian: Libas goes to 6XL on its own site). **Gap evidence: the big ethnic brands stop at 2XL–4XL/6XL. A women's ethnic brand genuinely stocking to 7XL is outside the mainstream branded ladder — but only if the stock is real (see G9: sampled Vaanijyam products showed only L–3XL).**
- Risks: no standardised sizing across India; fit is the #1 return driver and the risk compounds at extended sizes. No sourced figure for the 5XL–7XL slice specifically — **UNVERIFIED.**

### 3.4 Festive / Lehariya demand + Jaipur textile context
- Festive is the peak — and 2025 showed it is also the most fragile moment. Diwali 2025: record ₹6.05 lakh crore TOTAL trade, +25% YoY (CAIT) — **apparel is NOT broken out; do not attribute an ethnic-wear ₹ figure.** Ethnic at Diwali 2025 is **contradictory and unresolved**: CMAI ethnic/festive −15% (GST lens) vs Financial Express ethnic +10–15% YoY (retailer reports) — different samples/periods; present both or neither, do not pick one.
- Wedding economy (adjacent peak): ~₹7.5 lakh crore projected economic activity, 52 lakh weddings, 21 Nov–15 Dec 2026 (CAIT via FE/NDTV, 19 Nov 2026) — **a forecast, not an outcome**; apparel/sarees/textiles ~₹90,000 crore of that season. Wedding/celebration wear ~₹1,41,100 crore FY25E, up from ₹1,07,900 crore FY20.
- Lehariya demand peaks ahead of Teej and Raksha Bandhan, monsoon June–August; bulk booking April–May. Lehariya trend 2026: moving beyond wedding season into contemporary co-ord sets, short tops, relaxed silhouettes (The Jaipur Studio).
- Jaipur as hub: dominates national/international trade in pure 60×60 cambric cotton kurtis, 3-piece sets, GI-tagged Sanganeri/Bagru hand-block prints, Bandhej/Leheriya, Gota-Patti bridal, Jaipuri cotton bedsheets/razais. Clusters: Johari Bazaar/Purohit Ji Ka Katla (1,500+ merchants; Johari 700+ showrooms, ₹550–₹50,000+ per outfit); Maniharon Ka Rasta (250+ artisan dyeing units, wholesale ₹65/dupatta–₹2,500/saree); Bapu/Nehru Bazaar; Sanganer/Sitapura; Bagru.
- **GI accuracy point (VERIFIED): Sanganeri Hand Block Printing and Bagru Hand Block Print ARE GI-registered; Jodhpur Bandhej got GI in Aug 2023; Lehariya and Mothra do NOT hold a GI tag. Do not market Lehariya as GI-tagged.** "Rangeelo Lehariya" as a collection name is fine; authenticity claims must rest on hand-tied/dyed process, not GI.
- Gifting: gifts/wedding-related products ~₹37,500 crore in the Nov–Dec 2026 wedding season (CAIT). No sourced figure for ethnic-wear gifting specifically — **UNVERIFIED**. India bedsheet market $21.41 bn (2025) → $48.86 bn by 2035, 8.6% CAGR (Custom Market Insights — single research-firm figure, indicative).

### 3.5 Customer personas (synthesis of sourced behaviours; labels are analytical, not quoted statistics)
| Persona | Occasion / need | What sources support |
|---|---|---|
| Daily-wear cotton buyer (25–45, Tier-II/III + metros) | Daily, office, college, errands | Largest volume. Cotton/mul/muslin/linen dominate 2026 fabric choice; co-ord sets = "one decision, complete outfit". Online ethnic buyers aged 25–35 are ~50% of digital buyers (BusinessResearchInsights, weak source) |
| Office / work-from-anywhere professional | Office, client presentation, travel | Co-ord kurta sets "the new corporate uniform"; shorter kurta lengths, block/geometric prints outperforming plain (Cotton Culture) |
| Festive / wedding guest & family buyer | Diwali, Navratri, Teej, Rakhi, weddings, puja | Festive purchasing exceeds 70% during seasonal periods (weak source). Bridal-adjacent/guest dressing is a high-AOV sub-segment |
| Plus-size buyer (3XL–7XL) | Daily + festive + office, underserved | Buys online because stores stop at XL/2XL; fit trust is the whole purchase |
| Gifting buyer | Festive, wedding, housewarming | No dedicated sourced size; bedsheets + festive sets are the natural gift SKUs |
| Craft/heritage buyer | Teej/Lehariya, handloom, GI craft | Buys story + authenticity (Sanganeri/Bagru GI, hand-tied Bandhej verifiable by intact knots). Premium willingness tied to proof, not claim |

**Online vs store — decision factors (sourced):** Fit is #1 (factor analysis of 480 Indian apparel customers, Asian Journal of Management 2022). A 2026 study: 84.5% of Indian online clothing shoppers reported difficulties; top issues = size/fit inconsistency, inability to physically inspect, payment/security apprehension (JMSR 2025; n unspecified — study-specific). Reviews/ratings on fabric quality, fit accuracy, colour consistency drive purchase intent; user-generated photos/videos increase authenticity. Why online wins: wider choice, Tier-II/III access (55% of Flipkart ethnic volume from Tier-3/smaller towns), mobile-first (70%+ of e-commerce transactions on mobile). Why store still wins: touch/try for fabric, fit, colour; festive high-ticket purchases; trust for first purchase from an unknown D2C brand. No sourced % split for ethnic specifically — **UNVERIFIED.**

### 3.6 Demand proof (real evidence, not claims)
1. Flipkart: 6m+ ethnic-wear buyers/yr; 55% Tier-3/smaller-town volume (FirstResort).
2. Myntra: Runway Icons (premium ethnic) >100% YoY GMV growth (Mar 2024); co-ord set demand +100% YoY in festive season (Juniper, citing Myntra).
3. Co-ord sets: multiple 2026 trend reports name co-ords the #1 ethnic silhouette (directional/qualitative — no ranking methodology sourced).
4. Diwali trade record ₹6.05 lakh crore (+25% YoY, CAIT) — real, but apparel not isolated.
5. Wedding season ₹7.5 lakh crore projected Nov–Dec 2026 (CAIT) — survey-based estimate, not final sales.
6. **Gap: no Google Trends or Amazon/Myntra bestseller-rank dataset was retrieved — UNVERIFIED / missing demand-proof step.**

### 3.7 Channels — Instagram / WhatsApp / COD / returns (industry averages — NOT Vaanijyam's rates)
- Social commerce size — contradiction: IMARC $8.9 bn (2025) → $54.4 bn by 2034; Ken Research $8.42 bn (2025); Mordor $29.27 bn (2025) → $143.86 bn by 2030. IMARC/Ken agree (~$9 bn); Mordor ~3× (wider scope). Use ~$9 bn (2025) as the conservative base. Apparel is the largest social-commerce category (~31.57% revenue share, Mordor via Unicommerce).
- Instagram = discovery; WhatsApp = trust/close: Instagram #1 product-discovery platform for Indian D2C; 491m social-media users in India; WhatsApp 500m+ users in India, open rates 85–95%; Click-to-WhatsApp ads claimed to cut CAC 25–40% vs click-to-website (vendor claim, **UNVERIFIED independently**). 84% of Indian online shoppers have bought directly on a social platform (DHL eCommerce 2025 survey, n=1,000).
- COD share: UPI 60–65% vs COD 25–30% of online transaction volume (blended e-commerce). BUT fashion D2C specifically: COD 50–60% of orders; women's ethnic COD 55–65% (AAA Digital 2026 D2C benchmarks, agency data — indicative). **The blended COD share and the fashion-D2C COD share are different numbers — do not mix them.** Vaanijyam's own COD share is **UNVERIFIED** (COD confirmed available, §1B).
- Returns / RTO (industry averages, NOT Vaanijyam's): fashion/apparel returns 25–40% (GoKwik/ClickPost); fashion & footwear 30–35% (Pragma) vs ~17% all-category average. Women's ethnic RTO 25–35% (AAA Digital). COD vs prepaid: FY23 Unicommerce — COD 20.9% vs prepaid 5.8% (3.6×); festive quarter FY26 D2C — 58% of COD orders came back vs <15% prepaid (Unicommerce, 410m+ shipments). Cost per RTO: ₹150–300 direct logistics, ₹450–900 fully loaded (ClickPost). Size/fit = leading cause: 53% of apparel returns globally stem from fit (Coresight/PRIME AI); 67–73% of Indian shoppers pick sizes on guesswork, not measurements (Pragma).
- CAC / ROAS (agency benchmarks, indicative only): women's ethnic CPM ₹140–290, CTR 2.0–3.2%, CPC ₹9–20, cost per purchase ₹280–620, ROAS 3.5–5.5× (AAA Digital 2026). Blended fashion CAC ₹280–520 vs AOVs often under ₹1,000 — the margin warning in that report is explicit.

### 3.8 Implications for Vaanijyam (researcher's read — not client promises)
1. **₹2,500 GST cliff is the pricing strategy.** Keep a strong sub-₹2,500 line; justify every SKU above it with fabric/craft/fit proof.
2. **7XL ethnic is the moat — but only if the stock is real.** Big brands stop at 2XL–4XL/6XL. It only works if size chart + fit proof + easy returns are flawless, because fit failure at extended sizes is the most expensive return. First fix G9 (catalogue count: which SKUs actually reach 7XL?).
3. **Co-ords + Lehariya are the two trend-correct hero lines** (co-ords #1 2026 silhouette, directional; Lehariya moving into everyday co-ords beyond Teej).
4. **Instagram discovery → WhatsApp close is the proven ethnic-D2C funnel; COD will be a large share of ethnic orders and will drive most returns** — prepaid incentives + COD confirmation are the levers the data supports.
5. **Jaipur provenance is a real asset** (GI Sanganeri/Bagru, hand-tied Bandhej, Johari/Bapu sourcing) — but Leheriya is NOT GI-tagged; never claim it is.

---

## 4. Competitor teardown (8 competitors + marketplace context)
**Method:** browser.search + browser.open text fetches, 7 Dec 2026. **All price bands are selling prices observed on the sampled day — snapshots, not settled prices. MRP vs selling price not separated in every case; n per brand not recorded. Re-crawl same-day with method before quoting any band to the client.** No competitor revenue / store-count figures are included — secondary listicle figures were excluded by the Guardian. No competitor design, text, or images were copied; principles only.

### 4.1 Per-competitor summary
| Competitor | Positioning | Price band observed (selling) | Plus-size | What they do better | Gap to exploit |
|---|---|---|---|---|---|
| **Libas** (libas.in) | Mass-premium D2C, huge catalogue, deep-discount engine; 4,719 products in ethnic collection; sub-brands Gerua (budget), Extra Love (plus-size) | ₹299–₹3,809 observed (MRPs to ₹11,399 found by Guardian — band is a snapshot, possibly sale prices) | 2XL–6XL "Extra Love"; per-size garment measurements (bust/waist/hip/shoulder/length); **many plus sizes sold out on sampled products, 6XL available on others** | Filters/sort; PDP reviews with names + size worn; "48 hours delivery" badge; stackable basket offers; app (Play 4.5★, 41.6K reviews — listing crawl 132 days old, dated); Purple Points loyalty; 7-day return, refunds 5–7 working days, COD refunds via NEFT/UPI (secondary source) | Discount addiction (50–85% off trains customers never to pay MRP); plus-size stock-outs; no founder/craft story; no bedsheets/home; no WhatsApp-first commerce (WhatsApp only as support) |
| **Biba** (biba.in) | Legacy ethnic brand (1988), trust, stores, festive/wedding | ₹1,559–₹12,950 (lehenga to ₹45,000); overlaps Vaanijyam only at entry/sale tier | Not found in fetched pages — **UNVERIFIED, needs live check** | Sort + "Only Few Left" scarcity; per-PDP trust strip (Free Shipping / 7 Days Easy Return / Assured Quality / COD Available); pincode delivery check; free shipping on ALL orders; COD (pincode-dependent); refund initiated in 2 business days, credited 4–8 days; free in-store alteration (omnichannel) | FAQ vs policy disagree (10 days vs 7 days); platform fee non-refundable on return; no plus-size destination found; no living founder voice; heavy MRP-then-discount framing; premium pricing leaves ₹1,200–₹2,300 "honest premium cotton suit" space open |
| **W for Woman** (wforwoman.com) | Premium-contemporary / Indo-western fusion, artisan-collaboration story | ₹660–₹4,800 after 39–71% off (MRP ₹1,499–₹7,999) | XS–3XL, thin, often sold out | Size guide + pincode check on PDP; per-size stock visibility; fabric-content detail; craft-story copy (Dabu, Ajrakh, Rogan); **COD + free delivery on all products + easy 7-day returns, stated identically on every PDP** (most consistent ops promise in the set); WhatsApp = support number | No plus-size destination; no bedsheets/home; no visible founder-personal voice; discount depth (up to 71% off) undercuts its own premium story; no Lehariya-led Jaipur identity |
| **Aurelia** (TCNS/ABFRL) | Affordable-contemporary ethnic for the modern working woman | ₹580–₹2,760 via marketplaces (MRP ₹1,199–₹5,999) | **UNVERIFIED** | Marketplace review volume; "Top Brand" badge on Amazon; Nykaa COD, 7-day return & size exchange, dated delivery promise | **Own DTC site shopaurelia.com was NOT fetched — all Aurelia UX/returns/pricing below is via marketplaces; own-site facts UNVERIFIED.** Weakest DTC identity — no founder story, no community, no WhatsApp commerce; price overlaps Vaanijyam's core almost exactly, so differentiation must be story/fit/service |
| **Fabindia** (fabindia.com) | Heritage craft + lifestyle (1960); handloom/hand-block; also home/furnishing/food/beauty | ~₹2,999–₹5,699 women's sets/saris (secondary bands indicative only) | **UNVERIFIED — needs live check** | Bespoke/custom kurta builder (10–12 working-day delivery); **15-day exchange/return/refund — best window in set**; free reverse pickup; strongest trust asset (65-year legacy, artisan livelihoods, craft-authenticity education) | No expedited delivery; delivery usually 7 working days post-dispatch (slowest in set); **huge exclusion list — saris, dupattas, shawls/stoles/scarves non-returnable** (exchange only for manufacturing defect); online purchases cannot be returned in store (secondary); premium pricing + slow delivery; no WhatsApp-first commerce; no Lehariya ownership; no living founder voice |
| **Mahee Jaipur** (maheejaipur.com) | Jaipur D2C, closest direct rival — handcrafted Rajasthan prints (Lehariya, Bandhani, Gota, Bagh, Kalamkari, Ajrakh), muslin/chanderi/dola-silk | **₹3,950–₹8,418 — roughly 2–3× Vaanijyam's core** | **UNVERIFIED — not found in fetched pages** | Rich craft naming on every product (fabric + print + work); celebrity-worn naming as social proof; filter by fabric/size; Nykaa Hidden Gems badge + marketplace distribution (238–243 items, 500+ orders, 100+ ratings per Nykaa brand page) | **7-day EXCHANGE ONLY domestic; store credits only, no refunds; no returns/exchanges on international orders; defects within 2 days; exchanged products cannot be exchanged again** — weakest returns promise in set; several Nykaa listings sold out across all sizes; no bedsheets; no app/loyalty found |
| **Amydus** (amydus.com) | Plus-size ONLY ("Made for Plus Size Only") | Kurtis ₹999/₹1,999, kurta sets ₹1,299/₹2,799, winter variants ₹2,599 (Guardian spot-check) — **the "flat ₹2,599 kurta" claim is REJECTED; ₹2,599 is one variant price, not flat brand pricing** | **2XL–9XL — best range in set** (size chart: 7XL = bust 50", waist 48", hip 56") | Plus-size-first PDP (fit copy, garment measurements, length/sleeve-length in inches, pockets called out); 7-day no-question return; single-issue authority (every product/model/review is plus-size) | Narrow range — winter polyester-blend kurtas dominate fetched pages; no Lehariya/Bandhani festive story; no dupatta suits as hero; no bedsheets; no founder-personal story; prices sit above Vaanijyam's ₹1,195–₹1,895 suits; Gurgaon-based, no Rajasthan craft claim |
| **Meesho / Myntra** (marketplace context) | Price floor + discovery | Meesho ethnic kurtas ₹244–₹433 (3-pc cotton set ₹343 onwards, sizes to 5XL/6XL on one listing); Myntra kurta sets ₹748–₹2,598 | Meesho to 5XL/6XL on some listings | Meesho: COD, 7-day returns, seller ratings (3.5–4.4★). Myntra: **"Easy 14 days returns and exchanges" + "Pay on delivery might be available" + "100% Original Products"** on every PDP; first-purchase coupons cut ~₹300 | Vaanijyam at ₹1,195+ is ~4–5× Meesho's entry price — must never compete on price alone; fabric, 3-pc completeness, and trust must be *shown*, not claimed. **Myntra's 14-day return beats Vaanijyam's own-site 7-day store-credit policy, which customers will notice.** Vaanijyam itself is on Myntra — Myntra is both competitor context and a Vaanijyam channel |

### 4.2 Comparison table — Vaanijyam vs each
|  | Price (selling, kurta set) | Plus-size | Festive | Personal story | WhatsApp commerce | Returns |
|---|---|---|---|---|---|---|
| **Vaanijyam** | ₹1,195–₹2,295 suits; ₹795 dresses; ₹995 bedsheets | S–7XL on some lines; many suits M–3XL in crawl; sampled products only L–3XL live | Tyohaar collection; Lehariya/Bandhani | **"Letters from Vani" — strongest in set** (but blog covers broken, dateless — G13) | +91-7426877067 phone/WhatsApp; OTP login; COD yes, Razorpay (live-confirmed) | 7 days; store credit only; 10–15-day processing; ₹199 repeat-exchange fee |
| Libas | ₹299–₹3,809 (snapshot) | 2XL–6XL; many sizes sold out | Saj Dhaj Ke occasion edit | None found | Support WhatsApp only | 7 days; refund 5–7 working days |
| Biba | ₹1,559–₹12,950 | UNVERIFIED | Strongest: wedding/festive to ₹45,000 | Legacy founder (1988), not a living voice | Phone/email only in fetch | 7 days (FAQ says 10); refund 2 days initiate, 4–8 days credit; free shipping all orders |
| W for Woman | ₹660–₹4,800 | XS–3XL (thin, often sold out) | Rogan/Ajrakh festive; sets to ₹4,800 | Artisan-partnership story (corporate) | WhatsApp = support no. | 7 days; COD + free delivery all products |
| Aurelia | ₹580–₹2,760 (via marketplaces) | UNVERIFIED | Mid festive sets | None found | UNVERIFIED (own site not fetched) | Marketplace: 7–10 days; own site UNVERIFIED |
| Fabindia | ~₹2,999–₹5,699 | UNVERIFIED | Craft festive; custom/bespoke | 65-yr heritage, artisan livelihoods | Not found | 15 days — best window; but dupattas/saris non-returnable |
| Mahee Jaipur | ₹3,950–₹8,418 | UNVERIFIED | Lehariya/Gota festive at premium | Founder story page | WhatsApp for exchanges | 7-day exchange only; store credit only; no intl. returns |
| Amydus | Kurtis ₹999–₹2,599; sets ₹1,299–₹4,999 (not flat) | **2XL–9XL — best in set** | Weak (winter ethnic) | None found | Email returns | 7-day no-question return |
| Meesho / Myntra | Meesho ₹244–₹433; Myntra ₹748–₹2,598 | Meesho to 5XL/6XL on some listings | Full range, marketplace depth | None (seller-led) | — | Meesho 7 days; **Myntra 14 days** |

### 4.3 Top 10 stealable principles (principles only — never copy design/text/images)
1. **Per-size garment measurements on the PDP** (Libas, Amydus): bust/waist/hip/shoulder/length in inches per size, not just "S/M/L". Kills the #1 ethnic return reason (fit).
2. **Show the size the model wears + her height** (Libas: "model 168 cm, wearing XL") — a fit anchor, not a claim.
3. **One-line ops promise repeated identically on every PDP** (W: "COD Available / Free Delivery / Easy 7 days Returns") — consistency *is* the trust signal.
4. **Named-craft PDP copy** (W, Mahee, Fabindia): name the craft (Lehariya, Gota, Ajrakh, Dabu) + fabric + work in the product title area, so craft justifies price vs Meesho's ₹343.
5. **A named plus-size collection with its own philosophy page** (Libas "Extra Love") — plus-size as a *collection*, not a size filter; but stock it (Libas fails here).
6. **Flat pricing across sizes — REJECTED as an Amydus fact** (Guardian: prices vary ₹999–₹2,799). Keep only as a *design idea to propose and validate*, not as a competitor fact. If Vaanijyam adopts it, it removes the "pay more for bigger" insult and is itself a marketing line — but it must be costed against her margins first (margins UNVERIFIED).
7. **Tiered basket offers, not blanket discounting** (Libas ₹100 off ₹2,499+ / ₹200 off ₹2,899+; Amydus coupon ladder) — grows basket without training customers to wait for 70% off.
8. **Occasion edits, not just categories** (Libas "Saj Dhaj Ke" wedding edit; Biba seasonal drops) — a dated, shoppable edit creates urgency a static catalogue cannot.
9. **Returns as a product feature, stated with numbers** (Biba: refund initiated in 2 business days; Fabindia: 15 days + free reverse pickup) — Vaanijyam's 10–15-day processing is the opposite of this and must be fixed or reframed honestly.
10. **Loyalty + app-only value** (Libas Purple Points; Fabindia Fabfamily) — even a simple points/WhatsApp-VIP tier gives repeat buyers a reason to return to *your* site instead of Myntra's 14-day returns. Phase 3 only (needs real repeat data).

### 4.4 Gaps in the competitive set Vaanijyam could own — as UNTESTED POSITIONING IDEAS, not findings
1. **Honest-premium Jaipur Lehariya at ₹1,195–₹2,295, in stock to 7XL.** Mahee/Tingertoli prove Jaipur Lehariya sells at ₹3,600–₹4,495; Libas/Biba/W cap plus-size at 6XL/3XL/unknown and sell out; Amydus goes to 9XL but has no Lehariya. **Guardian verdict: REJECT as a gap finding.** It is a six-attribute composite superlative with no systematic per-attribute audit, stock changes daily, and "honest price" undefined. Present only as "untested positioning idea — needs a same-day, per-attribute check" and a catalogue count (G9).
2. **A living founder voice + craft provenance on every product.** Only Vaanijyam has "Letters from Vani" and named products; Fabindia has heritage but no living founder voice; Biba/W/Aurelia are corporate. Own it properly: who made it, which Jaipur craft, which fabric — on the PDP, not only in a blog. (First fix the broken blog covers and dead Our Story link — G12/G13.)
3. **WhatsApp-first commerce (not WhatsApp-as-support).** Everyone lists WhatsApp as a support number; nobody in the set sells *through* WhatsApp as the primary journey (browse → size help → order → tracking → exchange on WhatsApp). Vaanijyam already has OTP login + a WhatsApp number — make WhatsApp the concierge, not the helpline.
4. **Dupatta suits you can actually return.** Fabindia excludes dupattas/saris from returns; Mahee is exchange-only/store-credit; Vaanijyam's own 7-day store-credit-only + 10–15-day processing is also weak. The gap is a *clearly better* dupatta-suit promise — e.g. a stated refund timeline and a fit-exchange-first flow — which nobody in the set offers on dupatta suits specifically. (Requires her to change policy — her decision, not ours to assume.)
5. **Ethnic + home as one Jaipur story (bedsheets).** Only Fabindia plays lifestyle/home, at a premium with slow delivery. Nobody in the ethnic set pairs ₹995 bedsheets with matching Lehariya suits as a "whole Jaipur home" basket. Vaanijyam already lists bedsheets at a flat ₹995 — bundle/occasion it (festive home + festive wear).

---

## 5. The One-Screen Personal OS — design (RE-SCOPED per Devil's Advocate)

**Design principle:** one screen, phone-first (owner checks on phone), no scrolling through 10 apps. Three zones — left rail (icons), centre "Today's Work Queue" (the only list staff works from — oldest/most urgent on top), right rail (money + customer). One queue, not 12 inboxes. One tap = one job done. Nothing fake-live: a module shows "Not connected — manual" until its integration actually connects. No invented sales, no demo customers.

**Re-scope (Guardian/Devil's Advocate): the OS was designed with zero ground truth about the client's team, volume, or channels. Phase 1 is therefore THREE modules only — Orders, Stock, WhatsApp inbox — and the other nine are Phase 2/3 CONDITIONAL on discovery answers (§9). If she is 1–3 people doing most sales on WhatsApp/Instagram/exhibitions, 12 modules is not "workload down" — it is a second job.**

### 5.1 Wireframe description
```
┌──────────────────────────────────────────────────────────────────┐
│ TOP BAR: Today at a glance  |  Search (order / phone / product) │
│  • Orders needing action: N  • Money in today  • Low stock: N   │
│  • Unreplied WhatsApp/IG: N  • Returns pending: N  • Date       │
├──────────┬───────────────────────────────┬───────────────────────┤
│ LEFT     │ CENTRE — TODAY'S WORK QUEUE   │ RIGHT — MONEY +       │
│ RAIL     │ (the only list staff works    │ CUSTOMER              │
│ (icons)  │  from — oldest / most urgent  │ • Payments due        │
│ Orders   │  on top)                      │ • COD to collect      │
│ Stock    │  1. Pack & ship — with        │ • GST invoice queue   │
│ WhatsApp │     courier label button      │ • Top customers /     │
│ Custom   │  2. Reply — WhatsApp/IG DMs   │   repeat buyers       │
│ Wholesale│     needing reply             │ • Today's sales vs    │
│ Returns  │  3. Custom-order approvals    │   yesterday (no       │
│ Payments │  4. Returns to approve /      │   fake targets)       │
│ GST      │     refund                    │ • Low-stock alerts    │
│ CRM      │  5. Wholesale follow-ups      │ • Staff tasks done /  │
│ Insta    │  Each row: who, what, money,  │   pending             │
│ Reports  │  one-tap action — no opening  │                       │
│ Tasks    │  5 different apps.            │ BOTTOM STRIP:         │
│          │                               │ Alerts only: RTO risk,│
│          │  TABS inside centre:          │ failed payment,       │
│          │  Orders | Messages | Custom  │ out-of-stock best-    │
│          │  | Returns | Wholesale       │ seller, GST due date. │
└──────────┴───────────────────────────────┴───────────────────────┘
```
Rules: phone-first (360–393px, big tap targets, Safari/iPhone safe-area clearance); 2FA for owner/admin login (launch blocker per standing rules); audit log (who changed an order, approved a refund, edited stock); roles (staff cannot approve their own refunds or edit prices); daily backup + one-tap full data export (client owns data, no lock-in).

### 5.2 Per-module workload table (12 modules; Phase 1 = #1–#3 only)
| # | Module | What it shows | Workload it removes (qualitative — NO hours claimed; measure for 1 week before vs after) | Automation possible | Needs client input vs we build connect-ready |
|---|---|---|---|---|---|
| 1 | **Orders** ★ Phase 1 | All website + WhatsApp + Instagram orders in one list, status New → Confirmed → Packed → Shipped → Delivered / RTO / Cancelled. Filter by COD/prepaid, city, collection | Ends copying orders from WhatsApp/DMs into a notebook/sheet; ends "where is my order?" calls — status is one lookup | Auto-confirm prepaid orders; auto-send order + dispatch + delivery WhatsApp messages; auto-flag duplicate/suspicious orders | **Client:** confirm order flow (who confirms COD?), dispatch cut-off time, courier preference. **We build:** unified order list + status engine, connect-ready to gateway + Shiprocket |
| 2 | **Inventory / Stock** ★ Phase 1 | Live stock per product × size (incl. Plus Size to 7XL) × colour. Low-stock and out-of-stock flags; dead-stock list (threshold set by client) | Ends selling what is not in stock; ends manual counting before festive drops; ends overselling on Instagram vs website | Auto-deduct on order; auto-hide out-of-stock sizes; low-stock alert; auto "back in stock" WhatsApp to waitlisted buyers (opt-in only) | **Client:** opening stock count per SKU/size (one-time count), who updates stock on new production, godown vs shop split if any. **We build:** SKU/size matrix, stock ledger, alerts |
| 3 | **WhatsApp orders / DM leads** ★ Phase 1 | One inbox: WhatsApp + Instagram DMs side by side, each thread linked to customer + past orders. Quick replies: price, size chart, COD/prepaid, dispatch time, tracking link | Ends switching between phone WhatsApp, Instagram app and notebook; ends re-typing the same size/price answers; ends losing a buyer because a DM was missed | Auto-reply with size chart / price on keyword; auto-create draft order from a chat; auto-follow-up on abandoned carts (opt-in, template-approved only) | **Client:** approve reply templates + tone; decide who replies and in what hours; WhatsApp number to connect (+91-7426877067 per site — confirm). **We build:** inbox + templates, connect-ready to WhatsApp Business API |
| 4 | Custom orders | Pipeline: Enquiry → Measurements/design agreed → Advance paid → In making → Ready/dispatched. Measurements, fabric/style notes, photos, advance + balance per card | Ends losing measurements in chat scroll; ends "advance paid or not?" confusion; ends missed festive custom delivery dates | Auto-reminder for balance before dispatch; auto-status WhatsApp at each stage; due-date alert | **Client:** custom-order process (advance %, making time, measurement format), whether custom orders continue at all. **We build:** pipeline board + measurement form + payment link |
| 5 | Wholesale | Wholesale enquiries + buyer list, price list per buyer tier, MOQ, pending quotes, dispatch + payment-due per buyer. Separate from retail — no retail price leakage | Ends mixing wholesale chats with retail DMs; ends re-quoting prices from memory; ends chasing wholesale payments without a due list | Auto-send catalogue/price PDF on approved enquiry; payment-due reminders; repeat-order one-tap reorder | **Client:** wholesale price list, MOQ, credit terms (if any), who approves a new wholesale buyer. **We build:** buyer CRM + quote flow, connect-ready |
| 6 | Returns / Exchanges | Return requests with reason + photo, size-exchange picker (new size availability checked live), pickup scheduling, refund status. RTO queue alongside | Ends return chaos at festive time; ends approving an exchange for a size that is also out of stock; ends refund-delay complaints | Auto-approve exchanges within policy (policy set by client); auto-create return pickup via courier; auto-refund trigger after QC pass | **Client:** return/exchange policy (days, condition, who pays return shipping, refund mode/time). **We build:** self-serve return form + approval queue + refund tracker. **OS must encode HER policy as written (store credit), not an ideal policy, until she changes it** |
| 7 | Payments | Money in: prepaid (gateway), COD collected/pending, advances, wholesale dues. Failed payments + COD-verification queue. Daily settlement view | Ends end-of-day "how much came in?" reconciliation from 3 places; ends missed COD remittances; ends chasing failed UPI payments manually | Auto-reconcile gateway settlement vs orders; auto COD-verify call/message before dispatch (RTO reduction); auto-receipt WhatsApp | **Client:** bank/settlement account, COD policy (verify all COD or only above ₹X?), refund account. **We build:** payments ledger, connect-ready to Razorpay (or chosen gateway) |
| 8 | GST / Billing | GST invoice per order (auto-generated, correct CGST/SGST vs IGST by buyer state), monthly GSTR-1-ready export, HSN summary | Ends manual invoice-making per order; ends CA-time fixing invoices at month-end; ends wrong GST on inter-state orders | Auto-invoice on order confirm; auto-export for CA / Zoho Books / Tally; e-invoice only if turnover threshold applies — **do not build until client confirms threshold** | **Client:** GSTIN, HSN codes per category, invoice format approval, CA's preferred export format. **We build:** invoice engine + export, connect-ready to Zoho Books/Tally |
| 9 | Customer CRM | One card per customer: orders, sizes bought (incl. plus-size history), preferences, WhatsApp/IG handle, notes. Segments: new, repeat, festive buyer, wholesale, custom | Ends asking a repeat buyer their size again; ends treating a 5-time buyer like a stranger; ends losing "who buys what" knowledge when staff changes | Auto-tag repeat buyers; auto birthday/festive greeting (opt-in only, no spam); auto "matching dupatta back in stock" (opt-in) | **Client:** what notes staff may keep, consent wording for marketing messages (DPDP — no marketing without consent). **We build:** CRM + segments; marketing sends stay manual-approved |
| 10 | Instagram / DM leads | Instagram comments + story replies + DMs in the same inbox as WhatsApp: which post/reel drove the enquiry, "price?" comment → private reply queue, lead → order conversion | Ends missing buyers who comment but never DM; ends manual "link in bio" chaos; ends not knowing which reel actually sells | Auto private-reply to "price"/"link" comments (one per comment, within Meta's 7-day rule); auto-capture lead from comment keyword; product link auto-sent in DM | **Client:** Instagram account must be Professional (Business/Creator); approve comment keywords + replies; Meta Business verification + App Review needed (days–weeks). **We build:** inbox + comment-to-DM flow, connect-ready to Instagram Messaging API |
| 11 | Analytics | Honest numbers only, from real orders: orders/day, revenue, COD vs prepaid, top products/collections, top sizes, return/RTO rate, repeat-buyer share, channel split (site vs WhatsApp vs Instagram). No targets, no fake benchmarks | Ends guessing what sells; ends re-ordering the wrong sizes; ends festive buying blind | Auto daily/weekly summary WhatsApp to owner; auto-alert when a bestseller goes out of stock; auto size-curve report (which sizes sell out first — critical for 7XL range) | **Client:** which 3 numbers matter most to them; reporting rhythm (daily/weekly). **We build:** dashboard from the same order data — no separate analytics tool needed in Phase 1 |
| 12 | Staff tasks / Reminders | Tasks assigned to a person with a due date: "call X", "pack Y", "shoot Z", "pay courier bill". Done/pending, overdue in red | Ends verbal tasks forgotten; ends owner carrying the whole list in their head; ends "I thought you did it" | Auto-create tasks from events (return approved → "QC + refund" task; low stock → "reorder" task); daily morning task digest | **Client:** team size + who does what (UNKNOWN — must ask, §9); task categories. **We build:** task list + reminders; no staff-monitoring/surveillance features |

**Time-saved note:** no hours-per-day figures are claimed anywhere. The honest form is: *"Estimated, to validate with client — measure for 1 week before vs after on: DMs answered, orders packed, returns closed."* Do not put an invented "saves 3 hours/day" in a client pitch.

### 5.3 OS monitoring list (from the live browser audit — the OS must watch the storefront, not just orders)
The OS should include a daily automated health check that flags: **page load time** (first paint — currently ~8–10 s, must be tracked, not assumed fixed); **404s** (the dead Our Story link must never recur — check every footer/policy link daily); **broken images** (all 6 "Letters from Vani" covers failed — check every product/blog image daily); **OTP popup behaviour** (popup must be dismissible and must not reappear across pages — check after every deploy); **out-of-stock sizes** (filter offers S–7XL while sampled products show only L–3XL — alert when a listed size has zero stock); **price/policy consistency** (footer vs policy email spellings; hours 9am–9pm vs 10am–6pm; policy template lines like "Furniture, Tableware, T-shirts and Fragrances"; MRP vs selling price; store-credit-only wording). Each alert lands in the same "Today's Work Queue" as orders — one queue, not a separate monitoring tool.

### 5.4 Frontend — best list (what the new storefront should do better)
*Status: best practice for a Jaipur ethnic D2C of this shape, informed by the live audit (§1B) and competitor principles (§4.3). Items marked LIVE are confirmed defects from the live browser audit.*
1. **Fix the LIVE defects first:** 8–10 s first paint; intrusive reappearing OTP popup; dead Our Story link; broken blog covers; broken breadcrumb (raw ID); "ShopEase Logo" alt text; duplicate "Styled in Motion" items; duplicate ADD TO CART.
2. **Size confidence first.** Plus Size to 7XL is a differentiator — but also the biggest return driver. Size guide per product (garment measurements, not just S–7XL labels), model height/size worn, "what size do buyers like you pick" — only from real order data, never invented.
3. **Real photos, real fabric truth.** Colour-accuracy note ("colour may vary slightly by screen"), fabric + lining + care on every product page, zoom, video/reel of the garment in motion ("Styled in Motion" already exists — extend it to product pages, de-duplicated).
4. **WhatsApp-first buying, not WhatsApp-as-afterthought.** "Order on WhatsApp" button on every product with product + size pre-filled; COD/prepaid choice shown before checkout, not after.
5. **COD trust flow.** COD is confirmed available (live audit). Show COD availability by pincode before checkout, COD verification step (OTP/confirm) to cut RTO, clear delivery-time estimate by pincode.
6. **Checkout in 2 steps, guest checkout, UPI first.** UPI / cards / netbanking / wallets / COD; no forced account creation; OTP login kept but **never blocking a purchase — and do NOT touch the OTP login flow in Phase 1** (it already runs on WhatsApp; breaking it is a red-line risk).
7. **Festive + collection storytelling.** Lehariya / Tyohaar collections need occasion-led landing pages (festival, wedding guest, daily wear), not just a grid — with "complete the look" (dupatta / co-ord pairing) from real stock only.
8. **Bedsheets kept separate.** Different buying mind from ethnic wear — separate collection landing, separate size logic (single/double/king), so apparel filters never pollute it.
9. **Speed + phone-first.** Fast images (WebP, lazy load), no heavy video autoplay on product lists, sticky "Buy / WhatsApp" bar that never covers price or size selector (safe-area / Safari bar clearance).
10. **Trust without fake claims.** Real reviews only (verified-buyer tag), real dispatch time, real return policy — no "Bestseller" badge without sales data, no fake countdown timers, no fake stock counts ("only 2 left" only if true).
11. **Letters from Vani kept, made shoppable.** Blog already exists — link each story to the products in it; do not rebuild content, extend it. Fix covers/dates first.
12. **SEO hygiene:** unique titles + meta descriptions per page type (product name + price + key attribute); fix JS-rendering/indexing risk (crawler saw "Loading product details…" — needs live check); structured Product data (price/availability) — currently UNVERIFIED.

### 5.5 Backend — best list
1. **Single source of truth for stock.** One stock ledger; website, WhatsApp, Instagram and wholesale orders all deduct from it. No second spreadsheet. Weekly physical-count ritual until counts are verified for 2 weeks — no "in stock" promise on the site until then.
2. **Order state machine, enforced.** New → Confirmed (COD verified if COD) → Packed → Shipped (label + tracking) → Delivered / RTO / Cancelled. No order jumps a state; no dispatch without payment/verification status recorded.
3. **COD + RTO defence (highest-value automation for Indian apparel).** COD confirm message/OTP before packing; pincode risk flag (high-RTO pincodes need prepaid or confirm-call — rule set by client); auto WhatsApp on "out for delivery" + "delivered" to cut "where is my order" + fake-delivery disputes.
4. **Returns as a pipeline, not a chat.** Customer raises return from order page → reason + photo → auto-check vs policy → exchange size availability checked live → pickup booked → QC → refund/replacement. Every step timestamped; owner sees ageing returns at a glance.
5. **Payments reconciled daily, automatically.** Gateway settlement file matched to orders; COD remittance matched to courier statement; unmatched items land in the OS queue — never silently dropped. Refunds tracked to completion (gateway refund ID stored).
6. **GST invoices generated, not typed.** Invoice on order confirmation with correct tax split by buyer state; monthly export for the CA; invoice PDF on WhatsApp automatically. Bake the ₹2,500 GST cliff into pricing guidance.
7. **CRM that remembers sizes.** Size history + preferences auto-attached to every new DM/order from that customer; staff sees it before replying.
8. **Audit + roles.** Who changed an order, approved a refund, edited stock — logged. Owner / staff / accounts roles; staff cannot approve their own refunds or edit prices. 2FA for owner/admin login — launch blocker.
9. **Backups + export.** Daily backup; full data export (orders, customers, stock) in one tap — client owns data, no lock-in.
10. **No fake automation.** Anything not yet connected shows "manual" and creates a task instead of pretending it happened.

### 5.6 Tech stack options (verified bands, Oct–Nov 2026 — re-confirm on the day of decision; ex-GST unless stated)
| Option | What it is | Verified cost band (2026) | Pros | Cons | Fit for Vaanijyam |
|---|---|---|---|---|---|
| **A. Shopify — RECOMMENDED for storefront** | Hosted e-commerce; hosting, SSL, CDN, checkout included | **Basic ₹1,994/mo monthly / ₹1,499/mo yearly; Grow ₹7,447 / ₹5,599; Advanced ₹30,164 / ₹22,680; Plus from ₹1,75,000/mo** (+18% GST). **+ 2% Shopify fee on Basic** on third-party gateway payments (Shopify Payments not available in India). 3-day trial then ₹20/mo for 3 months (intro offer) | Fastest to launch; reliable in festive peaks; Razorpay/UPI/COD built in; huge app ecosystem; no server to maintain; staff can learn it | 2% extra fee on prepaid (on top of ~2% gateway) — at scale this is real money; limited deep customisation (COD/RTO workflows need apps/custom work); the One-Screen OS still needs a custom layer on top (Shopify admin alone is not a personal OS) | **Best fit for the shop itself.** Start Basic; move to Grow when staff accounts/volume need it. OS sits alongside/above Shopify via its API |
| **B. Custom Next.js + Supabase — RECOMMENDED for the OS** | Next.js front-end on Vercel; Supabase = Postgres + Auth + Storage + Realtime in one | **Vercel Pro $20/mo** per deploying seat + $20 usage credit (Hobby $0 is non-commercial only — not usable for a selling business). **Supabase Pro from $25/mo** incl. $10 compute credit (Free: 2 projects, 500 MB DB, pauses after 1 week idle). All-in OS hosting ≈ **$45–60/mo (~₹4,000–5,500/mo)** at small scale, plus usage — **this is OS hosting only, NOT total cost** | Full control — exactly the one-screen OS, COD/RTO logic, custom-order pipeline, wholesale separation; no per-order platform fee on the OS side; Postgres data the client owns; proven pattern in founder's other builds (Neon/Supabase experience in-house) | Needs a developer to build + maintain; slower to first launch than Shopify; hosting/usage bills are metered (watch Vercel overages) | **Best fit for the OS layer.** Build the OS custom; let Shopify (or the custom shop) be the storefront. Do not rebuild checkout from scratch |
| **C. Custom Next.js + Neon (alternative DB)** | Same front-end; Neon = serverless Postgres, scale-to-zero, branching | **No base fee; Launch $0.106/CU-hour + $0.35/GB-month; Free: 100 CU-hours/project/mo, 1 GB/project.** Typical small always-on ≈ $15–25/mo | Cheapest when idle; instant DB branches for staging; no monthly minimum | No bundled Auth/Storage/Realtime — must add those (e.g. Better Auth + S3-style storage); more assembly than Supabase | Viable if the team prefers Neon (founder already uses Neon on Aangan). For Vaanijyam OS, Supabase's bundled Auth+Storage is the simpler pick unless the team standardises on Neon |
| **D. WooCommerce (WordPress)** | Free plugin; you pay hosting + extensions + maintenance | **Plugin ₹0; managed hosting ~₹800–3,500/mo; paid extensions e.g. Product Add-Ons ~₹7,660/yr, Bookings ~₹24,141/yr, Subscriptions ~₹27,050 (Woo Marketplace, Oct 2026); maintenance retainer often ₹5,000–12,000/mo.** Year-1 TCO estimates in 2026 comparisons: ~₹60,000–1,20,000 vs Shopify Basic ~₹35,000–60,000 | No platform transaction fee (only ~2% gateway); full code + data control; deep COD/RTO customisation possible; good for content/SEO-led sites | You own updates, security, backups, festive-traffic crashes; plugin conflicts; needs reliable developer support; slower to a polished phone storefront | **Not recommended as first choice** — the client needs less workload, not a site that needs a developer on call. Only if the client already runs WordPress (UNKNOWN — ask) or insists on zero platform fee at high volume |
| **E. Headless / fully custom shop** | Everything bespoke, no Shopify/Woo | Build cost highest; running cost similar to (B) (~$45–60/mo + gateway ~2%) but with no Shopify fee | Maximum control; no platform fee; exactly the brand experience | Longest build; checkout, tax, shipping, discount logic all hand-built and hand-tested; festive-peak risk carried by the builder | **Not for Phase 1.** Revisit only if monthly GMV grows to where Shopify's 2% fee exceeds the cost of owning checkout — that maths needs real GMV (UNKNOWN — do not estimate) |

**Recommendation (design, not a promise): Shopify Basic for the storefront + custom Next.js + Supabase One-Screen OS on top, on Vercel Pro.** Migration effort: **medium** — product catalogue (with size variants to 7XL), images, and customer/order history need a planned import; the OS is new build, not a migration. Exact effort depends on current platform (UNKNOWN — ask, §9).
**Fallback (always pitch alongside): keep the current site + OS-only** (orders/stock/WhatsApp) with Razorpay payment links + Shiprocket — price both, in case she refuses Shopify (fee shock or already invested in the current site).

**Monthly running-cost shape (sourced bands, to re-confirm; EXCLUDES one-time build cost, which is NOT quoted here):**
- Shopify Basic (yearly) ~₹1,499 + 18% GST ≈ ₹1,769/mo + gateway ~2% (+GST) on prepaid + Shopify 2% on prepaid → **~4.36–4.72% per prepaid order in fees.**
- OS hosting (Vercel Pro $20 + Supabase Pro $25) ≈ $45/mo ≈ ₹4,000/mo at current rates — UNVERIFIED FX, re-check. **This is hosting only — before Shopify, Razorpay, WhatsApp BSP markup, Shiprocket freight, Zoho, domain, SMS/OTP, GST, forex, and maintenance.**
- WhatsApp: Meta per-message (Marketing ₹0.8631, Utility ₹0.1150, +18% GST) + BSP platform fee if used.
- Shiprocket: Lite free → ₹199/₹499/₹799/mo plans; freight extra.
- GST software: Zoho Books free under ₹25L turnover, else from ~₹749–899/mo; Tally Prime Silver ₹22,500 one-time or ₹750/mo rental (+GST).
- **A worked month must be shown before quoting: e.g. 50 orders × ₹1,500 AOV, split COD/prepaid, with every fee line — plus build cost + monthly maintenance retainer, both currently missing.**

### 5.7 Integration table — what connects → what becomes automatic; what stays manual
| Integration | What client must do (connect step) | What becomes automatic after connect | What stays manual (never fake-automated) | Verified cost / rule (2026) |
|---|---|---|---|---|
| **WhatsApp Business API (Meta Cloud API, direct or via BSP e.g. Interakt / Wati / AiSensy / Gupshup)** | Approve Business verification; give the number (+91-7426877067 to confirm); approve message templates; KYC with BSP if used | Order/dispatch/delivery/payment messages; COD confirm; tracking + invoice PDF on WhatsApp; auto-replies for price/size; abandoned-cart nudge (opt-in) | The actual reply tone/decisions; custom-order design talk; complaint handling; any marketing send (owner approves each campaign) | Meta India list rates eff. 1 Oct 2026: **Marketing ₹0.8631/msg; Utility ₹0.1150; Authentication ₹0.1150; Service replies first 1,000/mo free, then ₹0.1150** — all +18% GST. BSPs add platform fee (e.g. Interakt Growth ₹2,799/mo; Gupshup all-in ~₹1.15 marketing / ₹0.145 utility + GST) and/or markup. Direct Cloud API = Meta rates only, needs developer. **Do NOT touch the OTP login in Phase 1 — start on WhatsApp Business App; move to API only after verification passes, with the current flow untouched as fallback** |
| **Instagram Messaging API (Meta)** | Convert to Professional (Business/Creator) account; link Facebook Page (Facebook-Login route) or use Instagram Login route; Meta app + `instagram_business_manage_messages` permission; **Business Verification + App Review (days–~2 weeks)** | DMs + story replies + comment private-replies inside the OS inbox; product link auto-sent; lead captured to CRM | Creative decisions; which comments get a reply; any post/reel content; human reply after 24h window (human-agent tag, support only, no promos) | **API itself free.** Rules: **reply-only — customer must message first; 24h standard window; 7 days for click-to-DM ads; 1 private reply per comment within 7 days; human-agent tag up to 7 days, support only, no promos.** No cold outreach at any price |
| **Payment gateway — Razorpay (recommended default; Cashfree/PhonePe/PayU alternatives ~same)** | KYC (PAN, GSTIN, bank account); activate account; connect to Shopify / OS | UPI/cards/netbanking/wallets at checkout; auto-receipt; auto-reconciliation; refund via gateway with ID tracked | Pricing/negotiation above ₹5L/mo GMV (custom rates need a sales conversation); COD remains offline cash handling | **Razorpay standard 2% + 18% GST (2.36% effective) on domestic methods; 3% on EMI/Amex/corporate/international; no setup/annual fee.** New merchants (activated on/after 1 Jul 2026): **0% platform fee for 90 days or ₹5L GMV, whichever first** (+ ₹199 KYC fee + GST). Shopify adds its 2%/1%/0.6% third-party fee on top (Basic/Grow/Advanced) |
| **Shipping — Shiprocket (aggregator; Delhivery/DTDC/Xpressbees inside it)** | Create account; KYC; set pickup address (Jaipur); connect to Shopify/OS | Cheapest-courier pick per order; label printing; tracking auto-sent; COD reconciliation; RTO queue + alerts | Packing quality; courier exceptions (lost/damaged) — human follow-up; COD cash handling | **Shiprocket Lite free (up to 5 orders/mo as printed) / Business ₹199 / Advanced ₹499 / Pro ₹799 per month; average shipment ₹36–45 (plan-dependent); 500g parcel typically ~₹45 same-city to ~₹65 rest-of-India on Lite; COD ~₹48–56 or ~2.5% whichever higher; COD remittance ~8 working days after delivery (standard D+8; D+2 costs 0.99%).** Delhivery direct = contract rates, usually better only at high volume. Rates + GST extra; re-check rate card on signup |
| **GST software — Zoho Books (recommended for cloud) / Tally Prime (if CA insists)** | Give GSTIN + HSN list; CA confirms export format; connect via export/API | GST invoice per order auto-filed into books; GSTR-1-ready export; ITC / 2B reconciliation view | Filing itself (CA files, or owner files on CA advice); HSN classification decisions; e-invoicing only if threshold applies | **Zoho Books: free under ₹25L turnover (1 user + accountant, 1,000 invoices/yr); Standard ₹899/mo, Professional ₹1,499/mo (+18% GST; annual billing cheaper). Tally Prime Silver ₹22,500 one-time or ₹750/mo rental (+GST); TSS renewal ~₹4,500/yr. Clear (ClearTax) quote-based, ~₹15,000–30,000+/yr — enterprise, not Phase 1.** All +18% GST unless stated. Free-tier conditions/limits not fully stated — re-check |
| **Email (transactional)** | Connect domain email (info@vaanijiyam.in — spelling to confirm) + sender domain auth (SPF/DKIM) | Order emails, invoice PDFs, return updates as backup to WhatsApp | Content/wording approval; marketing emails stay separate + consented | Cost typically bundled with hosting/Shopify or a transactional provider — UNVERIFIED for this client; quote at build time, do not guess |
| **Google / Meta ads (later)** | Ad accounts + pixel/CAPI connect — Phase 2/3 only | Purchase events for optimisation; retargeting pools (consented) | Ad creative, budgets, targeting — human + founder approval; never auto-spend | Not priced here — no ad spend is assumed or promised |

**Connect-ready rule (standing):** every integration above is built so the client only does the connect step (account/KYC/key/tap) and it then works. Nothing is shown as "live" before that connect actually succeeds.

---

## 6. Phased proposal (what Phase 1 sells first)
### Phase 0 — DISCOVERY + LIVE VERIFICATION (before any pitch or build)
1. Live-browser re-check (not fetch): logged-out walkthrough of homepage → every collection → 5 products → cart → **checkout WITH items** → policies (shipping, returns, size guide, privacy) → OTP flow. Screenshots + dates. Settle: login-wall scope, payment methods, shipping/size-guide existence, review presence, email discrepancy, empty-cart black page.
2. Live Instagram check: profile screenshot with follower count, post dates, engagement computed over the last 12 posts with method stated — or drop all IG numbers.
3. Client discovery — the 10 questions in §9, no pitch before answers.
4. Competitor re-crawl, same day, with method: MRP vs selling price separated, n per brand, stock status per size, date stamped. Re-do Amydus and Libas. Drop or source every revenue/store figure.
5. Real cost model: build cost + timeline (quote it — currently absent), monthly TCO worked example at 50 orders × ₹1,500 AOV with every fee + GST, Shopify vs keep-current-site fallback priced side by side.
6. Resolve the flagged contradictions in writing: Diwali −15% vs +10–15%; market-size range (present as a range with scopes); Sanganeri/Bagru GI years (don't state a year).
7. Catalogue audit: count SKUs by category × size — how many reach 7XL?

### Phase 1 — SELL FIRST ("less work from week one")
1. **One-Screen OS core — 3 modules only:** Orders + WhatsApp/Instagram inbox + Stock (size matrix) + Payments view + Tasks. One queue, one login, phone-first.
2. **Storefront fixes that sell:** fix the LIVE defects (§5.4.1); size guide + model-size info; WhatsApp order button; COD pincode check; guest checkout + UPI-first; festive collection pages; speed pass (first paint 8–10 s → target to be set after measurement, not invented here).
3. **Automations with immediate payback:** order/dispatch/delivery WhatsApp (utility templates), COD confirm before packing, low-stock alerts, auto GST invoice per order.
4. **Connect-ready stubs for everything else** (returns, wholesale, custom) — visible as "coming next, manual for now" with a task queue, not hidden.
5. **Measure week:** baseline counts (DMs/day, orders/day, returns open) recorded before go-live so Phase 2 can prove time saved honestly.
6. **OS health monitoring live from day one** (§5.3): load time, 404s, broken images, popup behaviour, out-of-stock sizes, price/policy consistency.

### Phase 2 — AFTER Phase 1 is used daily and stable
1. Returns/exchanges self-serve + pickup + refund tracker (encoding HER policy).
2. Custom-order pipeline (measurements, advance/balance, stage WhatsApps).
3. Wholesale module (buyer list, tier prices, quotes, dues).
4. Instagram comment-to-DM automation (needs Meta App Review — start the application in Phase 1, it takes days–weeks).
5. Analytics: size-curve, top products, repeat-buyer, RTO rate reports; weekly owner summary.

### Phase 3 — ONLY when volume justifies it (do not pre-sell)
1. Loyalty / repeat-buyer programme (only with real repeat data).
2. Festive pre-order / waitlist / back-in-stock automation at scale.
3. Multi-location / godown stock, staff roles + approvals, accounts/CA deep integration (Tally/Zoho sync).
4. Revisit platform maths: if GMV makes Shopify's 2% fee bigger than owning checkout, evaluate headless/custom checkout then — with real numbers.
5. App (PWA first, native only if repeat buyers demand it — never build an app to "have an app").

### What NOT to build first + why
| Do NOT build first | Why |
|---|---|
| Native mobile app | Website + WhatsApp is where the buyers already are; an app adds install friction, store review, and maintenance for no proven demand. PWA later if repeat data supports it |
| AI chatbot that answers everything | Wrong size/fabric answers cause returns. Templates + human reply first; automation only for facts (price, size chart, tracking). AI draft-assist is Phase 3, human-approved |
| E-invoicing (IRN/QR) automation | Mandatory only above ₹5 crore turnover (per 2026 GST guidance). Client turnover UNKNOWN — building it before confirming threshold is wasted work and wrong if below it. GST invoice + export is Phase 1; e-invoicing only on confirmation |
| Loyalty points / referral engine | Needs real repeat-buyer data and a margin check per product. Points given blindly eat margin on a ₹1,295–₹2,295 price band. Phase 3 |
| Multi-warehouse / franchise system | No evidence of multiple locations (UNKNOWN). One stock ledger first |
| Full custom checkout replacing Shopify | Rebuilding payments, tax, shipping and COD logic by hand is the highest-risk, slowest part — and the part that breaks in a festive peak. Shopify checkout first; customise around it |
| Marketing automation / broadcast blasts | WhatsApp marketing costs ₹0.8631/message + GST and needs opt-in consent (DPDP); blasting without consent risks number bans and complaints. Manual-approved campaigns only until consent + templates are proven |
| Marketplace (Amazon/Meesho/Flipkart) sync | Adds a second returns/refund/reconciliation world. Win the own-store OS first; marketplaces are a separate decision with separate fees |
| **Any change to the OTP login flow in Phase 1** | It already runs on WhatsApp; breaking her login flow is a red-line risk. Start on WhatsApp Business App; move to API only after verification passes |

---

## 7. Risks + Devil's Advocate verdict

### Top 5 attacks (ranked) + how resolved
1. **The OS was designed for a client nobody has met — zero ground truth.** No team size, order volume, offline/online split, turnover, GST status, current stack, fulfilment process, WhatsApp volume. A 12-module OS assumes a team and volume that may not exist. **Resolved by:** re-scoping Phase 1 to 3 modules (Orders, Stock, WhatsApp inbox) and making the other 9 conditional on Phase 0 discovery (§6, §9). The report now says this plainly instead of hiding it.
2. **The site audit was a crawler audit, not a site audit.** One stale crawl cache (22 Nov), one category ID, JS-rendered pages, an OTP wall that blocks the crawler exactly where the products are. Every "missing" finding could be "hidden behind OTP/JS" rather than "absent". **Resolved by:** the live browser audit (§1B) now anchors the gaps table — COD/Razorpay confirmed, popup/paint/404/broken-images/breadcrumb confirmed live. Remaining "missing" items (shipping policy, size guide, reviews, identical titles, JS rendering) are explicitly downgraded to "not found in crawl — live check required" (G25–G27, G5).
3. **Numbers laundering — precise figures, no method.** Market sizes, returns/RTO/COD rates, CAIT festive totals, engagement rates, competitor bands: quoted to 2 significant figures with no source, date, sample, or definition, with internal contradictions flagged but not resolved. **Resolved by:** every industry rate is now labelled "industry average — NOT Vaanijyam's rate"; market size is presented as a range with scopes; contradictions are stated as unresolved (Diwali −15% vs +10–15%); the Amydus "flat ₹2,599" error was disproved by the Guardian's spot-check and removed; all IG numbers were vetoed and removed; competitor bands are labelled single-day snapshots.
4. **Competitor price/stock claims are single-day sale snapshots.** MRP vs selling conflated, sale vs regular not separated, stock captured once. "Many plus sizes sold out" and "7XL rare" both flip product-by-product. **Resolved by:** bands labelled snapshots with n/method missing; "7XL rare" downgraded to "rare among sampled mainstream brands on the sampled day"; the "nobody owns…" gap claim rejected as a finding and restated as an untested positioning idea; a same-day re-crawl with method is required in Phase 0.
5. **The cost model hides the real costs and omits the build cost entirely.** Shopify's India trap (no Shopify Payments → 2% Shopify fee on top of 2% Razorpay + GST on both) understated; WhatsApp BSP markup, Shiprocket freight/COD float, GST on SaaS, forex, domain, OTP/SMS, maintenance missing; no build quote, no timeline, no "who maintains this". **Resolved by:** full-fee maths now shown (~4.36–4.72% per prepaid order; ₹1,499 → ~₹1,769/mo with GST); "$45–60/mo" relabelled as OS hosting only, not total cost; a worked-month TCO example and a build-cost quote are required in Phase 0 before any client-facing number is given. **The founder still cannot answer the client's first question ("kitna lagega, kab tak?") from this report — that is stated here, not hidden.**

### Additional Guardian vetoes applied
- **"Zero customer reviews anywhere" — REJECTED.** Replaced with "none found in the searches run" (G5). Absence cannot be proved by a failed search; the vaanijyam/vaanijiyam spelling variant may hide listings.
- **"Two support emails" as a confirmed inconsistency — REJECTED in that form.** Both spellings appear in different fetches (footer vs policy page), but which inbox works is UNVERIFIED. Stated as such (G17).
- **"Identical page title on every page" + "JS-rendered, crawler sees 'Loading…'" — REJECTED as stated.** Downgraded to crawl-cache observations needing live check (G25–G26).
- **"No shipping policy / no size guide" — REJECTED as stated.** Downgraded to "not found in the crawl performed — live check required" (G8, G27).
- **Instagram ~12K followers / 0.15–0.25% engagement / newest post Aug 2026 — REJECTED.** Guardian's own search returned zero relevant results for @vaanijyam. All IG numbers removed from the report; live profile check required (G28).
- **Competitor revenue / store-count figures — REJECTED.** None included; all were secondary listicle figures without filings.
- **"Biba cut prices to ₹2,500" — NOT verified.** Not claimed.
- **OS cost "$45–60/mo" as total — REJECTED as a total.** Relabelled as OS hosting only.

### OS failure modes + mitigations
| Failure mode | Why it bites Vaanijyam | Mitigation (before pitching) |
|---|---|---|
| 1-person / 2-person team | 12 modules = 12 inboxes to feed. She will use WhatsApp + a notebook and abandon the OS in week 2 | Phase 0 discovery: headcount + hours/week she can give. Ship 3 modules first — prove value before adding the other 9 |
| Most sales offline / exhibitions / Instagram DM | An online-orders OS solves the minority channel. Stock/returns logic built for website orders misfires on exhibition cash sales | Ask channel split first. If offline >50%, the OS must start with exhibition/stock + WhatsApp-order capture, not Shopify orders |
| She refuses Shopify (fee shock, or already invested in current site) | Whole stack recommendation collapses; custom Next.js + Supabase alone leaves payments/shipping/returns to be rebuilt | Always pitch Shopify *and* the fallback in the same breath: keep current site + OS-only with Razorpay payment links + Shiprocket. Price both |
| WhatsApp API / Meta App Review delays | Business verification, display-name approval, template approval, number migration can take days–weeks; OTP login already runs on WhatsApp. Breaking her login flow is a red-line risk | Do NOT touch the OTP login in Phase 1. Start on WhatsApp Business App; move to API only after verification passes, with the current flow untouched as fallback |
| 7XL only on dresses, not suits / only a few SKUs | The "to 7XL" pitch promise becomes a returns/refund problem if customers order 7XL suits that don't exist or fit differently | Catalogue audit first: count SKUs by category × size. Promise only what the count supports. Per-size garment measurements before any "7XL" marketing |
| Store-credit-only refunds + 10–15 day processing | An OS that issues refunds faster than her policy allows creates conflict; COD + high RTO makes "one-screen" returns look easy but cash reconciliation hard | OS must encode *her* policy as written, not an ideal policy. Returns module = store-credit ledger, not refund automation, until she changes policy |
| Inventory accuracy | If stock counts are manual/approximate, the OS will show "in stock" for sold-out sizes — the exact gap the pitch claims to fix | Weekly physical-count ritual + low-stock alerts; no "in stock" promise on the site until counts are verified for 2 weeks |
| Cost creep / fee shock | ₹1,499/mo headline becomes ~₹1,769 with GST, + ~4.4% per prepaid order, + freight, + WhatsApp, + BSP markup. At low volume the fees exceed the saving | Show a worked month: 50 orders × ₹1,500 AOV, split COD/prepaid, with every fee line. Include build cost + monthly maintenance retainer — both currently missing |
| Adoption / training | Founder Vani is the brand; if she won't do daily OS use, nobody will | One-screen means one screen: if a task needs 3 clicks in the OS vs 1 WhatsApp message, she will WhatsApp. User-test with her, not with us |
| GST/e-invoicing | ₹2,500 cliff means pricing architecture matters; e-invoicing above ₹5 cr turnover is a different build | Bake the ₹2,500 cliff into pricing guidance (verified rule); confirm her turnover/GST registration before promising Zoho/GST automation |
| Live-site regressions after deploy | The live audit found a dead link, broken images, a reappearing popup, and a black checkout page — all things that return silently after a deploy | OS health monitoring (§5.3) from day one: load time, 404s, broken images, popup behaviour, out-of-stock sizes, price/policy consistency |

### Devil's Advocate final verdict
**Not fit to present to the founder as "checked options" yet — fit to present as "desk research + live browser audit, with named gaps to close before pitching".** The GST cliff, WhatsApp rates, Shiprocket plans, Shopify headline prices, the category-page OTP wall, and the live-audit defects (slow paint, intrusive popup, dead Our Story link, broken blog covers, broken breadcrumb, template leftovers) are genuinely verified and can stay. But the pack's load-bearing claims — the crawl-only audit items, the Instagram numbers, the market/returns figures, the competitor bands, the "nobody owns…" gap, and the OS cost — were crawler artifacts, single-day snapshots, or unsourced averages, and the OS was designed without a single fact about the client's team, volume, or channels. Phase 0 (§6) is the work that closes that gap. Until Phase 0 items 1–3 are done, the honest label for the whole pack is **"desk research — unverified against the live site checkout and the client"** — and it must not be shown to the client as checked.

---

## 8. Possible mistakes list (make these before the work, not after)
1. Pitching the OS before knowing team size / order volume / channel split — building for a team that doesn't exist.
2. Quoting any market, returns, RTO, COD, or IG number to the client without its source, date, and sample — being corrected on the first one she checks.
3. Presenting "$45–60/mo" or "₹1,499/mo" as the cost — hiding GST, the 2%+2% fee stack, freight, WhatsApp, BSP markup, and the missing build quote.
4. Touching the OTP login flow in Phase 1 — breaking the one login her customers already use.
5. Marketing "to 7XL" before the catalogue count — promising sizes that exist only on dresses or only on a few SKUs.
6. Claiming Lehariya is GI-tagged — it is not; Sanganeri/Bagru are.
7. Pricing SKUs just above ₹2,500 without accounting for the 18% GST cliff.
8. Treating crawl absence as site absence (reviews, shipping policy, size guide, payment info) — the OTP wall hides content from crawlers.
9. Copying competitor design/text/prices — learn principles only; re-crawl same-day before quoting any competitor band.
10. Building a native app, AI chatbot, loyalty engine, or marketplace sync first — all Phase 3 or never, per §6.
11. Showing anything as "live" before its integration actually connects — connect-ready means the connect step is the client's only step, and nothing is live until it succeeds.
12. Putting Deekshant's personal name on any client-facing surface — never.
13. Using Hindi/Hinglish in client-facing proposal language — professional English on the product surface; simple Hindi/Hinglish only when explaining to the founder.
14. Inventing client revenue, order volume, team size, tech stack, follower counts, or sales — check live or mark UNVERIFIED.
15. Shipping the OS without the health-monitoring list (§5.3) — the same defects the live audit found (dead links, broken images, reappearing popup, black checkout) will return silently.

---

## 9. Questions for the client (DO NOT guess these answers)
1. How many orders per day / per week, and how does that split across website / WhatsApp / Instagram / offline shop / exhibitions / marketplaces? (Festive vs normal week?)
2. How many people work on orders, packing, replies, accounts — and who does what today?
3. What tools are used today — notebooks, Excel/Google Sheets, Tally, any existing software, courier panel, WhatsApp Business app?
4. What is the current platform — Shopify, WooCommerce, custom, or something else? Who has the logins?
5. What share of orders is COD vs prepaid, and what is the RTO / return rate today? (No number assumed.)
6. What is the return/exchange policy today — days, condition, who pays return shipping, refund time/mode? (Policy page says store credit only, 10–15 days — confirm this is current and intended.)
7. Custom orders: still offered? Advance %, making time, how are measurements taken today?
8. Wholesale: active today? Price list, MOQ, credit terms, how many wholesale buyers?
9. Stock: where is stock kept (shop / godown / both)? Who counts it, and how often? Is there an opening stock list per size? How many SKUs actually reach 7XL, in which categories?
10. GSTIN + HSN codes per category; who is the CA, and what export format do they want (Zoho / Tally / Excel)? What is the turnover (for the e-invoicing ₹5 crore threshold)?
11. Which phone number is the official WhatsApp Business number, and is the Instagram account already Professional? Who owns the Meta Business account?
12. Courier today — Shiprocket, Delhivery direct, India Post, or other? Any courier contract / negotiated rates?
13. What are the 3 most painful daily tasks the owner would most like to disappear? (Rank: replies, packing, returns, accounts, stock?)
14. Dispatch cut-off time, delivery promise by city, and festive blackout / closure dates?
15. Any existing payment gateway account (Razorpay / other), and whose bank account receives settlements?
16. Which email inbox actually works — info@vaanijiyam.in or contact@vaanijiyam.in — and is the "vaanijiyam" spelling intentional?
17. Is the OTP popup ("Unlock Superior Discounts") intentional, and is login required to browse categories or only to buy?
18. What is the monthly budget the client will accept for SaaS + per-order fees, and who will use the OS daily?
19. Does the client want to keep the current site (OS-only fallback) or move to Shopify?
20. Who owns the current site's code/logins, and is there an existing developer or agency relationship to respect?

---

## 10. Coverage checklist (14 dimensions)
| # | Dimension | Covered? |
|---|---|---|
| 1 | What / types & variants | ✅ Yes — kurtis, suits, co-ords, dresses, Lehariya, bedsheets, festive/wedding; plus-size to 7XL |
| 2 | Who — customers / roles | ✅ Yes — 6 personas, age/occasion, Tier-II/III, 25–35 digital core; staff roles are UNKNOWN (client question §9) |
| 3 | Pricing / economics | ✅ Yes — bands, medians, GST cliff, brand ladders, fee maths; Vaanijyam margin/cost/build cost UNVERIFIED (no data — Phase 0) |
| 4 | Demand proof | ⚠️ Partial — Flipkart/Myntra/CAIT/wedding data; Google Trends + bestseller ranks NOT retrieved — gap |
| 5 | Competitors | ✅ Yes — 8 competitors + marketplace context, comparison table, stealable principles, gaps as untested ideas |
| 6 | Sell / deliver method | ✅ Yes — D2C site, marketplaces, Instagram→WhatsApp, COD/prepaid, RTO, exhibitions, offline shop |
| 7 | Tools / stack | ✅ Yes — Shopify vs Next.js+Supabase vs Neon vs WooCommerce vs headless, with verified cost bands; integration table |
| 8 | Legal / rules | ✅ Yes — GST 5%/18% @ ₹2,500 (verified); GI tags (Sanganeri/Bagru yes, Lehariya no); DPDP consent; Meta API rules; e-invoicing ₹5 cr threshold |
| 9 | Risks / failure reasons | ✅ Yes — returns/RTO, GST cliff, fit failure, unorganised competition, festive volatility, OS failure modes (§7) |
| 10 | Why-not / opposite case | ✅ Yes — contradictions flagged and unresolved (Diwali, market size, D2C totals); Devil's Advocate verdict (§7) |
| 11 | Global benchmark | ⚠️ Partial — global ethnic $93.17 bn (2024, MRFR, global scope) noted; no deep global-brand benchmark (out of scope) |
| 12 | Gaps / opportunities | ✅ Yes — 7XL gap (conditional on stock count), sub-₹2,500 line, co-ord+Lehariya, Tier-II/III, gifting/bedsheet add-on, WhatsApp-first commerce |
| 13 | Possible mistakes list | ✅ Yes — §8 (15 items) |
| 14 | Sources + dates | ✅ Yes — source list below; every number sourced or marked UNVERIFIED |

**Coverage result: 11/14 fully covered, 2 partial (demand proof — Trends/bestseller ranks missing; global benchmark — shallow), 1 with a hard dependency (pricing/economics — build cost + client facts missing until Phase 0 discovery).**

---

## 11. Sources (all accessed 7 Dec 2026 unless stated)
**Live evidence (strongest):**
- Live browser audit, desktop, 12:27–12:30 IST, 7 Dec 2026 (no buy, no sign-in) — §1B, findings L1–L19.
- https://www.vaanijyam.in/ — homepage direct fetch, 7 Dec 2026 (crawl cache 22 Nov 2026): 12 New Arrivals ₹1,295–₹2,295, 8 collections, phones, email, hours, price range.
- https://www.vaanijyam.in/pages/exchange-and-return-policy — return/exchange policy (fetched 7 Dec 2026).
- https://www.vaanijyam.in/pages/the-vaanijyam-story — 404 dead link (live audit).
- https://www.vaanijyam.in/category/6a05ed4d30dfa379f245d2a0 — OTP-only screen in crawl; reproduced by Guardian.

**Verified rules & prices:**
- https://sansad.in/getFile/loksabhaquestions/annex/186/AU2509_91dkFJ.pdf — Lok Sabha Q.2509, GST Council 56th meeting, apparel 5% to ₹2,500 / 18% above, eff. 22 Sep 2025.
- https://taxguru.in/goods-and-service-tax/gst-garments-rs-2500-raised-18-percent-rationalise-tax-structure.html — GST garments above ₹2,500 raised to 18%.
- https://www.shoopy.in/blog/is-shopify-worth-it-for-d2c-brands — Shopify India pricing, Oct 2026 checks (Basic ₹1,994/₹1,499, 2% fee, no Shopify Payments in India).
- https://cartwhizz.com/blogs/best-shopify-alternatives-india — platform comparison, prices checked 27 Oct 2026.
- Meta WhatsApp India rate card eff. 1 Oct 2026 (via Nov–Dec 2026 sources citing Meta): Marketing ₹0.8631, Utility/Auth ₹0.1150, +18% GST.
- Shiprocket plans/pricing, Nov 2026 sources: Lite free / ₹199 / ₹499 / ₹799.

**Market & niche:**
- https://www.firstresort.in/blogs/research/india-ethnic-wear-market-2026 — FirstResort, India Ethnic Wear Market 2026 (Wazir, Motilal, CRISIL, CMAI/GST, Flipkart, Vedant Fashions).
- https://couponzania.com/blog/ethnic-wear-statistics — Couponzania, Ethnic Wear Statistics India 2026, checked Aug 2026.
- https://www.vyansaintelligence.com/industry-report/india-ethnic-wear-market-analysis — VYANS, India Ethnic Wear Market 2026–2032.
- https://www.firstresort.in/blogs/research/online-wedding-shopping-india-2026 — FirstResort, Online Wedding & Occasion Wear 2026.
- https://tkc.in/tracking-the-triumphs-trials-of-indias-womens-apparel-categories/ — TKC, Women's Apparel Market 2025–2032.
- https://www.financialexpress.com/life/lifestyle-xl-sizes-out-in-west-india-sizing-up-issue-4363977/ — Financial Express, plus-size/GLP-1 sizing (Snitch 3XL–6XL +15–20% YoY).
- https://pluss.in/blogs/inclusive-fashion-news/the-best-plus-size-tops-for-every-occasion — Pluss.in (FICCI $1.25 bn / 11% CAGR — weak source, flagged).
- https://www.accio.com/business/indian-xxl — Accio, Indian XXL Fashion Trends 2026 (weak source, flagged).
- https://texmandi.com/jaipur/textile-market/ and Johari Bazaar / Maniharon Ka Rasta sub-pages — TexMandi Jaipur textile directories.
- https://experiencemyindia.com/experiences/craft-textile-trails/jaipur/block-printing-jaipur/ , https://tayari24.com/study-material/handicrafts-gi-tags-and-textiles-of-rajasthan , https://bharatsangraha.com/regions/marwar-thar/dress-and-textiles — GI status.
- https://www.financialexpress.com/business/industry-retailers-see-late-diwali-recovery-but-volumes-remain-under-pressure-4381771/ — FE, 11 Nov 2026 (Diwali ethnic +10–15%).
- https://www.firstresort.in/blogs/research/indian-wedding-fashion-statistics-2026 , https://www.financialexpress.com/life/lifestyle-india-to-see-15-fatter-weddings-this-year-4388173/ , https://www.ndtv.com/lifestyle/india-set-for-biggest-ever-wedding-economy-boom-worth-rs-7-5-lakh-crore-12348133 — wedding economy (CAIT ₹7.5 lakh cr Nov–Dec 2026 — forecast).
- https://zoutons.com/news/womens-kurta-price-myntra-vs-ajio-november-2026 — Zoutons, 29 Nov 2026 live price read.
- https://amazonblogger.in/2026/11/25/best-kurtis-under-%e2%82%b9999-in-india-2026-top-5-kurtis-for-daily-wear-office-festive-looks/ — AmazonBlogger, 25 Nov 2026.
- https://juniperfashion.com/blogs/news/top-brands-offering-cord-sets-for-women-in-india — Juniper Fashion, co-ord brand price/size ladder.
- https://thejaipurstudio.com/blogs/blog/ethnic-wear-trends-india-2026-whats-in-and-whats-out , https://www.cottonculture.co.in/blogs/ethnic-wear/ethnic-wear-trends-in-india-2026 , https://www.cottonculture.co.in/blogs/co-ord-sets/co-ord-sets-ethnic-2026-style-guide-outfit-ideas-best-picks — 2026 ethnic/co-ord/Lehariya trends.
- https://www.firstresort.in/blogs/research/fashion-ecommerce-returns-rto-india-2026 , https://www.clickpost.ai/blog/fashion-ecommerce-returns-statistics-india , https://aaadigital.marketing/blog/fashion-d2c-benchmarks-india/ — returns/RTO/COD benchmarks.
- https://thed2cpulse.com/market-industry-d2c/impact-social-commerce-d2c-india/ , https://www.clickpost.ai/blog/social-commerce-statistics-india , https://unicommerce.com/blog/social-commerce-india/ , https://www.exchange4media.com/digital-news/from-feeds-to-dms-how-private-chats-are-becoming-indias-new-commerce-engine-150121.html — social/Instagram/WhatsApp commerce.
- https://www.clickpost.ai/blog/india-d2c-statistics , https://www.researchandmarkets.com/reports/5996961/india-d2c-e-commerce-market-share-analysis , https://www.mordorlabs.com/industry-reports/india-d2c-ecommerce-market — D2C totals (Inc42 $65 bn vs Mordor $108.76 bn — contradiction flagged).
- https://www.custommarketinsights.com/report/india-bedsheet-market/ — India Bedsheet Market (single-firm, indicative).
- https://jmsr-online.com/article/download/pdf/86/ , https://www.jimmr.com/article/download/pdf/99/ , https://ajmjournal.com/HTML_Papers/Asian Journal of Management__PID__2022-13-4-9.html — online clothing decision factors (fit #1, 84.5% report difficulties).

**Competitors (fetched 7 Dec 2026; bands are single-day snapshots):** libas.in, biba.in, wforwoman.com, shopaurelia.com (NOT fetched — marketplace listings only), fabindia.com, maheejaipur.com, amydus.com, Meesho/Myntra/Amazon listings, nykaa.com (Aurelia/Mahee brand pages).

**NOT used (rejected by Guardian):** 6Wresearch "$411m" ethnic market figure; BusinessResearchInsights "$250 bn" ethnic figure; all competitor revenue/store-count figures from secondary listicles; Instagram follower/engagement figures from search snippets (unverifiable — live profile check required).

---

## 12. Next step needs founder haan — 3 options for Deekshant to pick
**No build, no price quote to the client, no contact with the client, and no design-direction lock until the founder says haan.**

**Option 1 — Do Phase 0 first (RECOMMENDED):** Live-browser re-check (logged-out walkthrough incl. checkout WITH items) + live Instagram profile check + client discovery (the 20 questions in §9) + same-day competitor re-crawl + real cost model with build quote. Then come back with a checked pitch. *Cost: time only, no build.*

**Option 2 — Fix the live defects first, pitch the OS second:** Offer the client a small, fast "fix round" (OTP popup, 8–10 s paint, dead Our Story link, broken blog covers, breadcrumb, logo alt, email/hours cleanup) as a trust-building first job, and run Phase 0 discovery in parallel. *Needs founder haan on scope + a price for the fix round (not quoted in this report).*

**Option 3 — Pitch the Phase 1 OS now (NOT recommended):** Present the 3-module OS (Orders, Stock, WhatsApp inbox) + Shopify Basic storefront as the proposal, with the honest label that team size, volume, channel split, and build cost are still unknown. *Risk: the founder cannot answer "kitna lagega, kab tak?" and the client may correct our numbers on day one — Devil's Advocate advises against this option.*

**Next step needs founder haan.** Pick 1, 2, or 3 — or tell Muse what to change — and the work continues from there.
