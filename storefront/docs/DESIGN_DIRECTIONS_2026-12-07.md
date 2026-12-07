# Vaanijyam — Design Directions (Round 2)
## Craft N Build | Design Lead (Agent B) | Directions only — no build, no repo, no client contact
**Date:** 7 December 2026
**Client:** Vaanijyam — Premium Indian Ethnic Wear, Jaipur — https://www.vaanijyam.in/
**Sources:** `VAANIJYAM_RESEARCH_2026-12-07.md` (esp. §4 competitor principles — principles only, never copy — and §5 One-Screen OS wireframe) and `VAANIJYAM_AUDIT_IMPROVEMENTS_2026-12-07.md` (esp. §2 AI-LOOK HUNT and §3 P0 fixes). Skills read: `ecommerce_uiux`, `typography_craft`.
**Status: DIRECTION TO CONFIRM — FOUNDER PICKS.** Nothing here is locked. The previous demo (`vaanijyam-one-screen-os`, maroon + cream + Playfair) is reference only; its palette is deliberately NOT carried forward silently — each direction below re-earns its palette from scratch.

---

## Shared foundations — all three directions

These are non-negotiable in every direction. A direction that breaks one of these is not a direction, it is a defect.

- **Professional English on every product surface.** Owner-facing admin chrome, storefront headings, buttons, trust copy and quick replies are in English. Customer messages may stay in the customer's own words; the interface never speaks Hinglish.
- **Phone-first, 360 / 393 / 430 px.** Designed at phone width first; desktop is the expansion. Real iPhone Safari fold (viewport minus browser chrome) is the fold that counts. Sticky bars never cover price, size selector, or the primary action; safe-area insets on every sticky element.
- **Tap targets ≥ 44 px** on every interactive element — buttons, chips, steppers, nav items, size pills, reply/send. Minimum body text 16 px on inputs (no iOS zoom trap). No `user-scalable=no`.
- **Real photos only.** Only Vaanijyam's own product photos, with her permission. One product = one distinct photo set; the same photo never stands in for two different products at two different prices. No competitor photos, no AI-generated garments presented as real products, no stock-photo stand-ins. Where a real photo does not exist yet, a clearly labelled neutral placeholder ("Photo coming soon — your photo goes here") is used, never a borrowed image.
- **No invented claims, ever.** No "S to 7XL" until the catalogue count proves it per style — the honest line until then is "Sizes S–3XL on most styles; 7XL availability to be confirmed per style". No "ships in 1–2 days", no unconditional "Free shipping", no "7-day easy exchange" without the real terms (7-day exchange, refunds as store credit, 10–15 days processing, ₹199 repeat-exchange fee — as stated in her policy, to be confirmed with her). No "Bestseller" without sales data, no fake countdowns, no invented stock counts, no fake reviews or ratings.
- **One product list, one truth.** The same product looks identical in the grid, the product page, the hero and the bag — same name, same verified price (e.g. Palash ₹1,595, Mithas ₹2,295 — verified prices only; Saakhi/Zaya/Gulnaar/Meera prices remain UNVERIFIED until checked live), same available sizes. No alternate version invented for a prettier slot.
- **Fonts self-hosted.** Every direction below names a Google-Fonts pair AND a self-hosted plan: download the OFL-licensed woff2 files, serve them from the site's own domain with `@font-face` + `font-display: swap`, and ship a system fallback stack. The Round 1 demo's Playfair failed to load in the audit (`ERR_SOCKS_CONNECTION_FAILED`, screenshots fell back to Georgia) — that failure mode is designed out, not repeated. No `@import` from Google Fonts in production.
- **Performance budget (from the audit):** total page weight under 1.5 MB; hero image WebP with `srcset`, displayed size matched; no heavy video autoplay on listing pages; first-paint target LCP ≤ 2.5 s (to be measured, not claimed).
- **Contrast:** body text ≥ 4.5:1, large text / UI accents ≥ 3:1. Gold/bronze is never body text on cream; it is a border, a rule, or large display text only.
- **Admin honesty rule:** anything not yet connected shows "Not connected — manual" and creates a task; nothing is shown as live before its integration actually connects. Every order/chat/stock change is attributable (who, when) with an undo where the action is destructive.
- **Operating principle (from the brief):** the admin is not a set of click-buttons. It is a command centre: the owner opens one screen and can see — what needs doing today, in what order; how much money came in and what is still to collect; what is running low or out of stock; and what is wrong (alerts). Every direction below is judged on that, not on how pretty its buttons are.

---

## Direction 1 — Premium Jaipur Heritage
**One line:** Warm, craft-led storefront — the Jaipur workshop, not a template shop.
**Feels like:** Handloom, sunlight, cotton, Gota Patti, a founder's letter. The store you walk into, not the app you scroll past.

### Palette (2 base + 1 accent)
| Role | Colour | Hex | Use |
|---|---|---|---|
| Base 1 — Warm ivory | Ivory paper | `#F7F0E3` | Page background, cards |
| Base 2 — Deep maroon | Heritage maroon | `#5C1A24` | Headings, header, primary buttons, footer (white/ivory text on it: contrast ≈ 10:1) |
| Accent — Antique brass | Brass | `#9A6B1F` | Rules, borders, eyebrows, large display numerals only — never small body text on ivory (contrast ≈ 3.9:1, fails 4.5:1 for body) |

Texture, not decoration: a fine woven-thread hairline, a single hand-drawn-style rule under section titles, generous white space. No gradients over photos, no black gradient hero wash.

### Type
- **Display:** Fraunces (serif, optical sizes, SemiBold 600 for headlines) — editorial, craft, premium. Fallback if the font fails: `Georgia, 'Times New Roman', serif`.
- **Body:** Inter (Regular 400 / Medium 500 / SemiBold 600) — plain, highly legible for prices, sizes, policy. Fallback: `system-ui, -apple-system, 'Segoe UI', sans-serif`.
- **Scale:** Display 32 / 28 / 24 px on phone (one headline per screen, 2–4 words per line, tight leading); body 16 px; labels/eyebrows 12 px uppercase, letter-spacing +12%.
- **Self-host note:** Fraunces + Inter woff2 self-hosted; licence files kept in the brand kit. Devanagari (e.g. "वाणिज्यम्" wordmark) set in Noto Sans Devanagari, never in a Latin-only face.

### Layout principles
- Editorial rhythm: one hero, one story block, then the shop. Sections are separated by space and a brass rule, not by coloured bands.
- One job per screen (per `ecommerce_uiux`): home invites browsing, grid helps choosing, product page answers doubts, bag confirms.
- Product-first: the garment photo is the largest element on every card and page. No label or text burned onto a product photo; notes live in the caption below.
- Rounded, soft shapes throughout (12 px cards, 8 px buttons, 16 px hero) — one radius scale, not four.
- Bedsheets live on a separate landing with their own size logic (Single / Double / King) — apparel filters never pollute them.

### Hero treatment
- One large real photograph, full-width on phone, of a single Vaanijyam garment worn by a real model — no gradient overlay, no white serif headline floating on a dark wash.
- Headline in Fraunces, specific to Vaanijyam, not interchangeable with any ethnic brand — e.g. "Lehariya, hand-tied in Jaipur." (final wording with the founder; the point is it names the craft and the place).
- One line of promise beneath it, in verified words only, plus ONE primary action ("Shop New Arrivals") and a quiet secondary link ("Read Vani's story" — only once the dead Our Story link is fixed).
- Below the hero, a short honest trust line in plain words — COD available, 7-day exchange (store credit, 10–15 days), Razorpay/UPI — each exactly as the policy states, or omitted.

### Product-card system
- **Anatomy (identical on every card):** photo (4:5, same crop/grading across the grid) → product name → craft + fabric line (e.g. "Lehariya · Mul cotton") → price (single verified price; MRP/strikethrough only where a real MRP exists) → size availability line ("Sizes S–3XL in stock" — per-style truth, never a range the style does not carry) → one action ("Add" / "Order on WhatsApp").
- Grid sequenced like a shelf: neighbours colour-harmonised, no bright red directly against purple; festive edits ("Tyohaar", "Rangeelo Lehariya") as dated, shoppable occasion rows, not static categories.
- Per-size garment measurements on the product page (bust/waist/hip/shoulder/length in inches — the Libas/Amydus principle, not their design), model height + size worn as a fit anchor, and an exchange-eligibility note where the policy marks the item eligible.

### Admin command centre (same brand, working clothes)
- **Top bar:** "Today at a glance" — date, orders needing action, money in today, low stock, unreplied WhatsApp/Instagram. One search box (order / phone / product). Warm ivory surface, maroon text, brass rule — the same brand, calmer and denser than the storefront.
- **Work queue (centre, the only list staff work from):** oldest / most urgent on top, each row showing who, what, money, and one-tap action — no opening five apps. Rows are grouped by job type (Pack & ship with courier-label action; Reply to WhatsApp/Instagram; Custom-order approvals; Returns to approve), each with a visible timestamp and an "Oldest first" label. Confirmed/Packed work is IN the queue (the Round 1 demo hid it — this direction fixes that by construction).
- **Money rail (right on desktop, a swipeable strip on phone):** payments due, COD to collect (with verification state — COD and prepaid never share one blind "Confirm" button), today's sales vs yesterday (real numbers only, no fake targets), GST invoice queue.
- **Alerts (bottom strip, always visible):** RTO risk, failed payment, out-of-stock bestseller, GST due date, and the daily storefront health check (load time, 404s, broken images, reappearing OTP popup, out-of-stock sizes) — each alert lands in the queue as a task, not in a separate monitoring tool.
- **Operating extras:** every queue row, chat and order is clickable through to a full customer profile + full conversation timeline; chats link to their orders (no answering the same customer twice in two tabs); opening a chat does NOT mark it read — sending a reply does. Stock is a size matrix with set-to quantity and a change ledger (who changed what, undo available).

### What it fixes from the audit AI-look list
- **Generic hero** → a single real garment, a craft-and-place headline, no gradient wash, no interchangeable copy.
- **Uniform cards** → identical anatomy but varied editorial rhythm (story block, occasion edit, founder letter) breaks the flat template grid; brass rules and Fraunces display type give the page a hand, not a theme.
- **Stock-photo feel** → one-photo-per-product rule + real model/size anchor; the grid can only look real because every slot is a different real garment.
- **Generic copy** → "Everything that needs attention — in one queue" is replaced by specific, verifiable lines (craft names, fabric, real policy terms, real prices).

### Risk
- **Warmth can read as old-fashioned to a 25–35 digital buyer** if the heritage styling is overdone (too much ornament, too slow a page). Mitigation: the warmth lives in type, photography and one brass rule — the layout, speed and checkout stay modern and fast; ornament is rationed, never structural.

---

## Direction 2 — Futuristic Admin (dark / glass, data-dense, calm)
**One line:** A calm mission-control room — the OS is the product, the storefront is its shop window.
**Feels like:** Night-mode control centre, glass panels, live numbers, everything visible at a glance, nothing shouting.

### Palette (2 base + 1 accent)
| Role | Colour | Hex | Use |
|---|---|---|---|
| Base 1 — Deep ink | Ink navy-black | `#0E141B` | App background (admin + dark storefront hero) |
| Base 2 — Glass slate | Slate glass | `#182230` | Panels, cards, rails (with a 1 px `#2A3A4D` hairline and soft blur where supported) |
| Accent — Signal teal | Teal | `#2DD4BF` | Live states, primary actions, key numbers, focus rings (on ink: contrast ≈ 7:1 for large text/numbers; body text stays `#E6EDF3` on ink, ≈ 13:1) |

Status colours are a separate, restrained set (amber `#F59E0B` for attention, red `#F87171` for blocked, green `#34D399` for done) — used only as small pills/dots, never as large fills. Light mode is not a second design: the admin is dark-first; the storefront product pages use a light reading surface (`#FFFFFF` cards on `#0E141B` chrome) so garment colours stay true.

### Type
- **Display:** Space Grotesk (Medium 500 / Bold 700) — modern, technical, distinctive without being gimmicky. Fallback: `system-ui, -apple-system, 'Segoe UI', sans-serif`.
- **Body:** Inter (Regular 400 / Medium 500 / SemiBold 600) — same workhorse as Direction 1, so numbers and policy text stay plain. Fallback: `system-ui, -apple-system, 'Segoe UI', sans-serif`.
- **Data (third face, mono, allowed only for numbers/codes):** JetBrains Mono (Regular 500) for order codes, money, timestamps, stock counts — tabular figures that line up in a dense table. Fallback: `ui-monospace, 'SF Mono', Menlo, monospace`.
- **Scale:** Display 30 / 26 / 22 px; body 16 px; data/mono 14 px for figures, 13 px minimum for metadata (never below 12 px for anything tappable or readable).
- **Self-host note:** Space Grotesk + Inter + JetBrains Mono woff2 self-hosted; `font-display: swap`; mono is never used for prose.

### Layout principles
- Density with calm: a strict 8 px spacing grid, one card style, one accent, one radius (10 px panels, 8 px controls). No competing colours, no decorative gradients.
- Information hierarchy is the design: what needs doing first is biggest and highest; everything else is smaller, dimmer, lower.
- Phone-first still rules: on a phone the command centre stacks as Top bar → Money strip → Work queue → Alerts, in that order; nothing is desktop-only. Desktop expands to three columns; it never invents a fourth.
- Motion is subtle and functional only (a panel settling, a number updating) — no autoplay video, no parallax, no motion controls shown to the customer.

### Hero treatment
- Dark editorial hero: a single real garment photograph on the ink background, lit like a studio shot, with the product name and price set in Space Grotesk beside it — the garment is the hero, the interface is the frame.
- Headline is a fact, not a slogan — e.g. "New Arrivals — Cotton suits, ₹1,295–₹2,295." (verified band; final wording with the founder). One primary action ("Shop New Arrivals"), one secondary ("Order on WhatsApp").
- Below the hero, a live-feeling but honest strip: "New this week: N styles" (real count only), collections as clean chips, and the same qualified trust line as Direction 1. No fake urgency, no countdown.

### Product-card system
- **Anatomy:** dark card, photo on top (4:5, identical crop/grading), product name in Space Grotesk, craft/fabric line in Inter, price in JetBrains Mono tabular figures, availability as a small status pill ("In stock — S–3XL" / "Only 2XL left" only where true / "Notify me" where out of stock, with a real waitlist behind it), one action.
- The grid is a system, not a mood board: identical anatomy, generous gutters, colour-harmonised sequencing, and a "complete the look" pairing row (dupatta / co-ord from real stock only) on the product page.
- Product page carries the same discipline as Direction 1 — per-size garment measurements, model height + size worn, exchange eligibility, COD-by-pincode check, WhatsApp order button with product + size pre-filled — presented in dense, scannable panels rather than long prose.

### Admin command centre (this direction's home ground)
- **Top bar:** "Today at a glance" as five live KPI tiles — Orders needing action · Money in today · COD to collect · Low stock · Unreplied WhatsApp/Instagram — each tile tappable to its filtered list, each number in mono tabular figures. Search (⌘K / tap) for order / phone / product sits in the centre of the bar. Date and dispatch cut-off are shown, not hidden inside a reply string.
- **Work queue (centre, the working surface):** a dense, scannable list — oldest/most urgent on top, with a visible "Oldest first" label, a timestamp on every row, and a status pill (New / COD — verify / Pack / Ship / Exchange / Reply). Each row: order code + customer + city in mono, total in mono, channel + payment, and ONE action button (≥ 44 px) that does the next real step — Confirm (COD-verified), Pack, Print label, Reply, Approve exchange (only after a live size-availability check, and the exchange stays visible as "Exchange in progress" with pickup / QC / store-credit steps, never collapses to plain "Confirmed"). Pack/ship work is in the queue by design.
- **Money rail (right on desktop, a horizontal strip on phone):** COD to collect (with verification state per order), prepaid received, today's total vs yesterday, failed payments, settlement reconciliation status, GST invoice queue. Every figure is a real number from real orders; no targets, no fake benchmarks.
- **Alerts (bottom dock, always visible):** RTO risk, failed payment, out-of-stock bestseller, GST due date, storefront health (load time, 404s, broken images, OTP popup behaviour, out-of-stock sizes) — each alert is a task in the queue with an owner and a due time. Instagram rules are visible where they bite: a 24-hour reply-window warning on Instagram threads, so a late reply never fails silently.
- **Operating extras:** Payments view and Tasks view exist (the Round 1 demo had neither) — Tasks are assigned to a person with a due date ("Call X", "Pack Y", "Shoot Z", "Pay courier bill"), overdue in red. Returns/Exchanges is a pipeline with a store-credit ledger encoding her policy as written. Stock is a size matrix with set-to quantity, bulk receive, per-product low threshold, godown/shop split, and a full change ledger + undo. Search + filters on Orders / Inbox / Stock (status, channel, payment, unread). Empty states are written in English with a next action; loading states are skeletons, never bare text.

### What it fixes from the audit AI-look list
- **Generic hero** → dark studio framing + a factual headline + a real garment; the look is a system, not a slogan on a gradient.
- **Uniform cards** → the uniformity is deliberate and dense (a control room is supposed to repeat), but it is broken by real data: mono figures, status pills, real timestamps and real money make every row different — a template repeats shapes; this repeats a system around different facts.
- **Stock-photo feel** → one-photo-per-product + dark framing makes a borrowed photo *more* obvious, so the rule is enforced by the design itself; placeholders are neutral and labelled, never photographic.
- **Generic copy** → every headline is a number or a fact (counts, totals, cut-off times); there is no room for "One tap finishes one job" because the button labels say what the tap actually does ("Verify COD & confirm", "Print label", "Send reply").

### Risk
- **Dark can feel cold and techy for a warm ethnic-wear buyer, and dark storefronts can suppress trust on a first visit** (especially for older/festive buyers who expect a bright shop). Mitigation: the dark is the frame, not the product — garment photos stay true-colour on light product-page surfaces, the founder's voice ("Letters from Vani") is kept as a warm editorial module, and the storefront is user-tested on phone with real buyers before any launch claim. If the test says cold, the admin keeps this direction and the storefront lightens — the two surfaces are allowed to differ in temperature while sharing type, spacing and the money/queue logic.

---

## Direction 3 — Clean Modern Storefront
**One line:** Light, airy, fast — the shop that gets out of the way and lets the clothes sell.
**Feels like:** A bright Jaipur morning, white walls, one beautiful suit at a time, checkout in two steps.

### Palette (2 base + 1 accent)
| Role | Colour | Hex | Use |
|---|---|---|---|
| Base 1 — White | Pure white | `#FFFFFF` | Page background, cards |
| Base 2 — Warm stone | Stone | `#F5F2ED` | Section backgrounds, secondary surfaces, footer |
| Accent — Bottle green | Deep green | `#1B5E4B` | Primary buttons, headings, links, active states (white text on it: contrast ≈ 7:1; green text on white: ≈ 6:1, passes body text) |

No gold, no maroon, no decoration for its own sake. Colour comes from the garments themselves — the interface is deliberately quiet so the Lehariya, Bandhani and Gota do the talking.

### Type
- **Display:** Sora (Bold 700 for headlines, SemiBold 600 for section titles) — geometric, modern, friendly without being playful. Fallback: `system-ui, -apple-system, 'Segoe UI', sans-serif`.
- **Body:** Inter (Regular 400 / Medium 500 / SemiBold 600). Fallback: `system-ui, -apple-system, 'Segoe UI', sans-serif`.
- **Scale:** Display 30 / 26 / 22 px, one headline per screen; body 16 px; price 17 px SemiBold; labels 12 px uppercase, letter-spacing +10%.
- **Self-host note:** Sora + Inter woff2 self-hosted; `font-display: swap`. Devanagari in Noto Sans Devanagari where needed.

### Layout principles
- Speed is a design feature: fewest sections, fastest path to a product. Home = hero (one product) → New Arrivals → two occasion edits (Tyohaar, Lehariya) → Letters from Vani (shoppable) → footer. Anything that does not help choosing is removed (Element-Necessity Question applied per section).
- Generous air: 24 px section gaps on phone, 16 px card gutters, one alignment edge per screen (the "4 UX fixes" principle: one headline, one primary CTA, one alignment edge).
- Conversion-led but honest: guest checkout, UPI first, COD choice shown before checkout, pincode delivery check on the product page, WhatsApp order button with product + size pre-filled. No forced account creation; OTP login never blocks a purchase.
- One radius scale (12 px cards, 8 px buttons), one button style, one accent — the whole site reads as one shop, not assembled templates.

### Hero treatment
- One product, large, on white: a single real photograph (4:5 on phone, full-bleed on desktop) of the newest arrival, with its name, verified price and available sizes visible in the first screen — the shopper can decide without scrolling.
- Headline in Sora, short and specific — e.g. "New: Lehariya co-ords." One primary action ("Shop New Arrivals"), one secondary ("See all sizes S–3XL" — honest range, per-style truth). No carousel, no auto-rotating slider, no gradient wash.
- Trust line directly under the hero in plain words (COD available · 7-day exchange, store credit · Razorpay/UPI), each exactly as the policy states.

### Product-card system
- **Anatomy (lightest of the three):** photo (4:5, identical crop/grading) → name → fabric line → price → size pills showing only sizes actually in stock for that style (out-of-stock sizes shown disabled, with "Notify me" behind a real waitlist) → one action ("Add" / "WhatsApp order").
- Cards are intentionally quiet — white, stone gutters, green price/action — so a grid of 12 reads as a clean shelf, not a noisy marketplace. Colour-harmonised sequencing applies here most of all, because there is no brand colour to hide behind.
- Product page is the best page on the site (per `ecommerce_uiux`: rebuild one product page perfectly first): large photo with zoom, fabric + lining + care, per-size garment measurements, model height + size worn, exchange eligibility, delivery estimate by pincode, reviews only when real verified-buyer reviews exist (none invented).

### Admin command centre (light, same logic as Direction 2, calmer skin)
- **Top bar:** white surface, green text, same five "Today at a glance" figures as Direction 2 (orders needing action · money in today · COD to collect · low stock · unreplied) — as plain numbers with labels, no tiles competing for attention. Search (order / phone / product) in the bar.
- **Work queue (centre):** a clean single-column list on phone, two-column on desktop — oldest/most urgent on top, timestamp on every row, one action per row (≥ 44 px). Pack/ship, replies, custom approvals and returns all in the same queue; nothing that needs doing lives outside it.
- **Money rail (right on desktop, a simple totals strip on phone):** money in today, COD to collect, prepaid received, failed payments, GST invoice queue — plain totals, no charts for their own sake. Charts appear only in the Analytics view (Phase 2), and only from real order data.
- **Alerts (inline, not a dock):** RTO risk, failed payment, out-of-stock bestseller, GST due date and storefront-health flags appear as a short alert list at the top of the queue — visible on opening, dismissible only by resolving or assigning, never by swiping away.
- **Operating extras:** same as Direction 2 (Payments + Tasks views, returns pipeline with store-credit ledger, stock matrix with set-to + ledger + undo, chat↔order linking, read-on-send, search + filters, English empty states, skeleton loading). The difference from Direction 2 is skin and density, not capability.

### What it fixes from the audit AI-look list
- **Generic hero** → one real product with its real price and sizes in the first screen; the hero is a product, not a slogan.
- **Uniform cards** → the cards stay uniform (that is the point — a clean shelf), but the sameness is broken by real content: only in-stock sizes shown as pills, real fabric lines, real prices, and a shoppable "Letters from Vani" block that no template has.
- **Stock-photo feel** → white background + identical 4:5 crops make a reused or borrowed photo immediately visible; the one-photo-per-product rule is the fix, and the light grid enforces it visually.
- **Generic copy** → the shortest copy of the three directions; every line is a fact (price, size, fabric, policy) because there is nowhere for filler to hide.

### Risk
- **Clean can read as plain — the "same as every modern D2C shop" risk.** Without maroon/brass (Direction 1) or dark glass (Direction 2), the brand has to live in photography, type and Vani's voice alone. Mitigation: the photography and the founder story carry the brand (they are the only assets no competitor can copy), and the green accent + Sora display type are held consistently everywhere; if the founder test says "too plain", Direction 1's heritage skin can be layered onto this layout without rebuilding the shop or the OS.

---

## Comparison — the three directions at a glance

| | 1 — Premium Jaipur Heritage | 2 — Futuristic Admin | 3 — Clean Modern Storefront |
|---|---|---|---|
| **Storefront feel** | Warm, craft-led, editorial | Dark, studio-framed, factual | Light, airy, fast |
| **Admin feel** | Warm paper ledger | Dark glass mission control | Light, calm, plain totals |
| **Palette** | Ivory `#F7F0E3` + maroon `#5C1A24` + brass `#9A6B1F` | Ink `#0E141B` + slate `#182230` + teal `#2DD4BF` | White `#FFFFFF` + stone `#F5F2ED` + green `#1B5E4B` |
| **Display type** | Fraunces (serif) | Space Grotesk (+ JetBrains Mono for data) | Sora |
| **Body type** | Inter | Inter | Inter |
| **Hero** | One real garment, craft + place headline | Dark studio frame, factual headline | One product, price + sizes in first screen |
| **Strongest for** | Brand feeling, festive/founder story | Operating the business daily (the OS) | Speed, conversion, first-time buyers |
| **Weakest at** | Can feel old-fashioned if overdone | Can feel cold on the storefront | Can feel plain / template-like |
| **Anti-AI-look move** | Craft-specific headline + brass-rule editorial rhythm | Real data (mono figures, pills, timestamps) makes every row different | Shortest copy; every line is a verifiable fact |

---

## Recommendation — Direction 2, Futuristic Admin
**Recommended direction: (2) Futuristic Admin — dark / glass, data-dense, calm.**

**Why:**
1. **It answers the founder's explicit order.** The brief for this round is that the Admin Dashboard must be good, a bit futuristic, with all data visible — when-what-work accessible, not just click-buttons. Direction 2 is the only one designed admin-first; Directions 1 and 3 design the storefront first and dress the admin in the same skin. The OS is the product the client will live in every day; the storefront is where her customers visit. Designing from the daily-use surface outward is the right order for this client.
2. **It fixes the audit's deepest problem, not just its surface.** The audit's AI-look findings (generic hero, uniform cards, stock-photo feel, generic copy) are symptoms; the load-bearing failures were operational — a queue that hid pack/ship work, COD and prepaid sharing one blind button, an exchange that vanished into "Confirmed", no money view, no search, no stock ledger. Direction 2's command-centre layout (KPI tiles, dense timestamped queue, money rail, alert dock, Payments + Tasks views) is built around those exact failures. The other directions adopt the same operating logic, but Direction 2's density and mono-data discipline make the operating logic visible rather than implied.
3. **It is the most distinguishable from the Round 1 demo and from competitors.** The demo was maroon + cream + Playfair with uniform white cards — Direction 1 risks reading as a polish of that demo (the founder has already rejected "same design again" on other work). Libas/Biba/W are all light, bright, discount-led storefronts; a dark, calm, data-led system looks like nothing in the competitor set, while the garments themselves — photographed true-colour — still carry the warmth.
4. **It scales with the business.** When order volume grows, a dense queue, filters, money rail and alert dock are what keep a 1–3 person team from drowning. Directions 1 and 3 would need the same machinery added later; Direction 2 ships with it as the design.

**What is carried over from the other directions (not lost by picking 2):** the heritage content — "Letters from Vani", craft naming (Lehariya, Gota, Sanganeri/Bagru GI where true, never Lehariya-as-GI), Jaipur provenance — lives in editorial modules inside Direction 2's storefront; and Direction 3's speed discipline (fewest sections, guest checkout, UPI first, no carousel) is adopted as the build rule for all three.

**This is a direction to confirm — the founder picks.** If the founder picks Direction 1 or 3 instead, the admin keeps Direction 2's command-centre layout (top bar, work queue, money rail, alerts, Payments + Tasks) and only the skin changes — that layout is recommended regardless of palette. No code is built and no repo is created until the pick is made.

---

## What needs the founder's pick (for the coordinator)
1. **Pick one direction:** 1 Heritage, 2 Futuristic Admin (recommended), or 3 Clean Modern — or "admin in Direction 2's layout, storefront in Direction 1/3's skin" (the allowed hybrid, stated above).
2. **Confirm the storefront temperature question for Direction 2:** dark-framed hero + light product pages (as specified), or a fully light storefront with a dark admin only? This is the one real trade-off in the recommendation and it should be his call, by seeing.
3. **Nothing else is asked here.** No build, no repo, no client contact, no cost/timeline in this file — those belong to the next round, after the pick.

## Evaluation checklist (self-check against the brief)
- [x] 3 complete, distinguishable directions — not 3 shades of the same (warm heritage / dark futuristic / light modern).
- [x] Each has palette (2 base + 1 accent, hex), type (display + body, fallback + self-host note), layout principles, hero treatment, product-card system, admin command-centre layout (top bar, work queue, money rail, alerts).
- [x] Each names what it fixes from the audit AI-look list and one risk.
- [x] Clear recommendation with reasons, stated as "direction to confirm — founder picks".
- [x] Professional English throughout; tap targets ≥ 44 px; phone-first 360/393/430; anti-AI-look move named per direction.
- [x] No competitor design/text/images copied; no competitor or AI-generated garment photos; no 7XL / "ships in 1–2 days" / unconditional free-shipping promises; no invented client data; no direction locked silently.
