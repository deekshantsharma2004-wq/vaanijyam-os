# Vaanijyam — Audit + Improvements Report
## Craft N Build | Audit only — no build, no edit, no client contact, no quote
**Date:** 7 December 2026
**Subject:** Everything built so far — Research report + Live browser audit + One-Screen OS demo (`vaanijyam-one-screen-os`)
**Prepared by:** Coordinator + 5 independent teams: Resource Hunter, Visual + Phone Auditor, Owner-Workflow Auditor, Frontend + Backend Technical Auditor, Devil's Advocate + Guardian (veto power)
**Status label (honest): NOT FIT TO SHOW THE CLIENT YET.** All five teams agree independently. The demo is a well-labelled clickable mockup, not a proposal. It has no build cost, no timeline, no monthly total cost — so the client's first questions ("kitna lagega, kab tak, monthly kitna?") have no answer anywhere in it. Showing it now risks the founder opening a conversation he cannot close, and the client recognising another brand's photo as the hero of "her" new storefront.

---

## 1. Resources found — what the founder shared

### Verdict: NONE FOUND — Vaanijyam-specific
**No Vaanijyam-specific resource, link, reel, screenshot, prompt, idea, tool or skill shared by the founder exists anywhere searched.** Do not claim otherwise.

### Search method (exact)
- Chats listed: `chat.list(include_archived=true)` — 30 chats (Main `dae47eb0-811c-4017-946f-55bda609e0f4`, WhatsApp `b3f94e7c-fb00-4de9-810b-d7315d806ff4`, Vaanijyam `1c07d408-b4c8-403d-8d38-58df8e3481ef`, Website Development System `517a875d`, Aangan, Pink Wall, Dental OS ×3, ClothLab, Craft N Build, Ebook system, etc.).
- Chats read in full: Vaanijyam chat — all turns, has_more=false (only 4 user turns exist); WhatsApp chat — all 20 turns; Main chat — newest 20 turns (Dec 6–7; chat has 76,000+ messages, older turns NOT read turn-by-turn).
- Memory searched: `muse.memory_search` ("Vaanijyam resources", "Vaanijyam ideas", "ethnic wear OS website chatbot", "ChatbotX comment-to-DM", "founder shared ChatGPT ideas chatbot", "reels resources shared index"). Read `~/MEMORY.md`, `~/memory/2026-12-07.md`, `~/memory/2026-12-06.md`, `~/memory/2026-12-05.md`, `~/memory/groups/vaanijyam.md`.
- Workspace grepped: `grep -rni 'vaanijyam|vani'` and `grep -rni 'chatbot|reel|instagram.com|youtu'` under `~/workspace/vaanijyam-research/`; full-workspace `vaanijyam` file listing; read `~/workspace/website-development-system/REELS_AND_RESOURCES_INDEX.md` (full) and `CROSS_CHAT_WEBSITE_AUDIT_2026-12-05.md` (309 lines, 92 shared items).
- Negative evidence: memory states verbatim — "No prior Vaanijyam memory existed before this chat" (`memory/2026-12-07.md:454`). Workspace `vaanijyam` hits outside staging are only the 2026-12-07 research report, the goal file, `ts-spaces/vaanijyam-one-screen-os/DATA-PLAN.md`, and proactivity snapshots — all products of this Vaanijyam work itself, not founder-shared resources.
- Limitation: Main chat alone has 76k+ messages; coverage of older chats relies on the 2026-12-05 cross-chat audit (10 website chats + memory) and daily memory files. If the founder names the exact chat/chatbot, a targeted re-read can close this gap.

### What the Vaanijyam chat itself contains (complete, 4 user turns, 2026-12-07)
1. "https://www.vaanijyam.in/ this is my clint we have to make the website fro them , research about them adn neash as well , what we can provide better and best in every domain , i mean frontend and backend as well , i have to decrease their work loads , in one screan , we can make a personal os type thing for them , u have to research every possibilities , with proper team and independent checker , and devils advocate must"
2. "n o right now we done need to discuss anything from clint first we need to provide a solid thing"
3. "take the data from net"
4. "हाँ, ये सारी चीजें जो तुमने बनाई है और इस पे डिस्कस करो और इनमें कमियां निकालो, इम्प्रूवमेंट्स देखो and uses लो अपने स्किल्स वगैरह, मैंने एक चैट में, चैटबॉट में तुमको कुछ रिसोर्सेस और काफी चीजें आइडियाज वगैरह शेयर कर रखी हैं, तो उनका यूज़ लेके ये सारा तुम करो।"
Turn 4 is the ONLY mention of shared resources anywhere in the Vaanijyam work. It names no chat, no link, no reel, no tool.

### General founder-shared pool that DOES apply (not Vaanijyam-specific)
30 items tabled by Resource Hunter — **Yes: 7, Partial: 19, No: 4**. The items marked Yes (use as-is) are:
| # | Item | Source | How to use for Vaanijyam |
|---|---|---|---|
| 1 | 20-Fixes Website Gate — @krishanu.builds reel instagram.com/reels/Dfl4YKdA0NX | Aangan chat 2026-12-05 | Run as-is on rebuilt storefront; covers Our Story 404, 6 broken blog images, raw-ID breadcrumb, "ShopEase Logo" alt, missing trust strip |
| 2 | 31 app-speed fixes — samigpt.ai reel Dgh8EpMzzrx | Website System chat 2026-12-06/07 | Attacks #1 live defect: 8–10s first paint. Skeleton screens, parallel requests, image compression; benchmark LCP ≤2.5s, CLS ≤0.1, INP ≤200ms |
| 3 | 20 AI-tells + 6 premium steps — bolidesol reel DgZgELsiI9g | Website System chat 2026-12-06 | Design audit before "done": 0 AI-tells without a written brand reason |
| 4 | 4 UX fixes — vadimship.dev reel (one headline, spacing, one alignment edge, one button) | Website System chat 2026-12-06 | Hero/landing audit: 1 headline, 1 primary CTA, 4/8 spacing scale |
| 5 | 12 integrations before taking orders (payment, delivery, Maps, WhatsApp updates, Email, SMS/DLT, OTP, Domain+SSL, GA4, Search Console, Heatmaps, Meta Pixel) | Aangan chat 2026-12-05 | Connect-ready checklist for OS/storefront go-live (Razorpay already on site; delivery, WhatsApp, SMS/DLT, OTP to add) |
| 6 | Connect-Ready Integrations rule — "backend me sab ready rahe, main bas connect karu" | Aangan chat 2026-12-05 | Every integration code-ready; client only does connect step; nothing shown live before connect succeeds |
| 7 | Cloudflare Free pre-launch layer — @i_m_pradyut reel | Website System chat 2026-12-07 | Domain behind Cloudflare Free at launch (already in Launch Gate) |
| — | ChatbotX — github.com/ChatbotXIO/ChatbotX (1,291★, MIT, verified 2026-11-30) | Memory 2026-11-30 | PARTIAL — matches OS Inbox (comment-to-DM, WhatsApp/IG automation). Candidate engine only; re-verify, official Meta route + Vaanijyam's own number required |
| — | Dashboard V63/V64 — code.xr reels (burgundy+cream premium dashboard; 14 pages, ⌘K search) | Website System chat 2026-12-06 | PARTIAL — inspiration ONLY, never copy, for OS admin panels. V64 price ₹230 paid — do NOT buy |
| — | "Sab Clickable + Redirect" + Client Profile directives (Pink Wall admin review) | Pink Wall chat 2026-12-06 | PARTIAL — every queue/order/chat row clickable to full customer profile + full conversation timeline |
| — | AI Dashboard Fix — 7 prompts (buildwithomar reel) | Website System chat 2026-12-06 | PARTIAL — actions up top, one card style, one accent, fold secondary content, Action Items prominent |
| — | Speed-to-lead + comment-to-DM concept (Shivaaye research) | Memory 2026-12-06 | PARTIAL — lead → 1–2 min WhatsApp reply → follow-up; no cold outreach; auto-send needs Meta verification |
| — | ChatGPT outputs pasted by founder — "7 Mascot-Led Homepage Hero Concepts" + creative capabilities list | Aangan chat 2026-12-05 | NO — most likely meaning of "chatbot" in his message, but Aangan-specific (Saathi mascot, 88 pots). NOTHING transfers to Vaanijyam. Techniques only (3 options before build; critique = Guardian/DA) already standing process |
| — | 10 UI style names, colour palette rule (2 base + 1 accent), services-section techniques, micro-interactions, 30 UI libraries, 21st.dev, 3D scroll-camera / grounding rules, unslop-anything, Chrome P-256 distrust (15 Mar 2027), PentAGI, BLA tool, 17 vibe-coding lists, 7-step Claude Code workflow | Various, see Resource Hunter report | PARTIAL / NO — use per-item guardrails in the full Hunter table; verify each on its real page before use; paid parts only on founder haan; BLA/PentAGI do NOT apply to Vaanijyam |

**Most likely reading (Hunter's read, not a fact):** his standing order (2026-12-06/07) is "jo reels main bhejta ja raha hun unko store karte raho, jahan best use hogi wahan benchmarks ke saath use karo" — i.e. use the stored general pool wherever each best fits. Second possibility is the ChatGPT/Aangan outputs — but those transfer nothing to Vaanijyam. **One question for the founder (see §7): which chat/chatbot, and was it Vaanijyam-specific or general website reels?**

---

## 2. Shortcomings — grouped High / Med / Low

### Method note (limits the verdict honestly)
- `artifact.inspect` was NOT available to the subagents in this round (namespace load returned only restore/share/unshare). Auditors therefore inspected source directly (`client/src/App.tsx` 1,148 lines, `server/src/actions.ts` 661 lines, `server/src/schema.ts`, `client/src/theme.css`, `DATA-PLAN.md`, builder audit `audits/latest/report.json` + screenshots) — in several ways stronger evidence than screenshots. Flows marked "code-traced" were traced in code + builder captures, not live-tapped by these auditors.
- Builder's "verification passed" is FALSE as coverage: all 3 audit runs only ever rendered Today + Inbox thread. Orders, Stock, Store, Health tabs were NEVER screenshotted; `screenshot-full.png` is just the desktop viewport. Those 4 sections are visually UNVERIFIED from screenshots. Only width tested was 390px — 360/430 UNVERIFIED. Real iPhone Safari fold UNVERIFIED.
- All orders/stock/chats are DEMO seed data (12 products, 7 orders, 4 chats). No real volume/team/revenue invented anywhere.

### HIGH — must fix before any client showing
| # | Shortcoming | Evidence |
|---|---|---|
| H1 | **Storefront hero is a direct competitor's photo** — Mahee Jaipur (`maheejaipur.com/cdn/shop/files/DSC_1916.jpg`), the report's own §4.1 "closest direct rival". Other collection photos also other brands': plus-size Curvisha, dupatta Peachmode, co-ord CottonVistaJaipur, bedsheets UrbanJaipur, dress Amazon. Violates Real-Assets-Only rule. | `DATA-PLAN.md` accept list; `client/src/assets/` bytes copied in. Hero alt text claims it is a Vaanijyam garment ("Model wearing a pink Lehariya suit set…"), disclaimer is 12px grey small print under the grid. If Vani recognises Mahee's suit, credibility dies in 10 seconds. |
| H2 | **Demo contradicts itself on 7XL — its core differentiator.** Store hero/trust strip/Plus Size tile/quick reply all say "S to 7XL (54)", but NO seeded product offers above 3XL (Palash/Jhilmil/Kasturi/Zaya L–3XL; Mithas/Saakhi/Gulnaar/Meera S–3XL). Seeded chat Ananya asks "Saakhi set me 4XL milega? Site par 3XL tak hi dikh raha hai" — demo stages the question its own copy answers falsely. Live crawl confirms sampled products show only L(40)/XL(42)/2XL(44)/3XL(46). | `actions.ts` seed + `App.tsx` StoreView; live crawl. |
| H3 | **Seed order for a zero-stock size is confirmable.** Order VJ-1042 Palash · 2XL × 1, "New", with "Confirm order" — directly above queue row "Palash · size 2XL — out of stock". (Source seed now says Palash · XL × 1 — live DB and source disagree, cause UNVERIFIED.) OS headline promise is "ends selling what is not in stock" — its own demo breaks it. | Desktop screenshot + `actions.ts` (Palash 2XL qty = 0). |
| H4 | **4 of 12 "real verified" catalogue products are not in the research at all.** Zaya ₹995, Saakhi ₹2,295, Gulnaar ₹1,595, Meera ₹1,595 — zero hits each in the 570-line research report. Verified: Palash/Jhilmil/Kasturi ₹1,595, Mithas ₹2,295, Panchrang ₹1,895, Valencia ₹795, Maharaja/Inayat ₹995. Zaya ₹995 also contradicts report band (suits ₹1,195–₹2,295; ₹995 is bedsheet price). Header claims "Catalogue, prices… are real" — false for 1/3 of catalogue. | Grep of research report vs `actions.ts` SEED_PRODUCTS. |
| H5 | **Same photo reused across different products.** Only 6 imageKeys for 12 products: `coord` ×4, `dupatta` ×3, `lehariya` ×2, `bedsheet` ×2. Same `lehariya.jpg` appears 4× on one Store screen (hero + tile + Saakhi + Meera). Four different products at different prices show the identical picture. | Seed data; StoreView. |
| H6 | **Order advance has no integrity checks; stock never deducts.** `advanceOrder` moves status only. No stock check, COD-verification, payment confirmation, exchange-size check. Advancing never deducts stock — Palash XL stays 4 after confirming VJ-1042. No courier/label/tracking/packing-slip/dispatch message anywhere in code (grep courier/label/tracking/RTO/cancel returns only footnote promises). | `actions.ts` `advanceOrder`; `App.tsx`. |
| H7 | **COD and prepaid treated identically; no COD verification.** VJ-1042 Priya COD ₹1,595 and VJ-1041 Ananya Prepaid ₹2,295 both get one button "Confirm order". No COD confirm call/OTP, collectable amount, pincode/RTO flag. Research §5.5 calls COD confirmation the highest-value automation; demo does the opposite. | OrdersView/TodayView. |
| H8 | **Exchange flow destroys the exchange.** VJ-1036 Farah (Kasturi 3XL → 2XL, COD ₹1,595) — "Approve exchange" maps via NEXT_STATUS to plain "Confirmed". No size-availability check, pickup, QC, store-credit entry, reason/photo, ₹199 fee, or "Exchange in progress" state. After one tap the exchange is untrackable. Live policy (7-day, store-credit-only, 10–15 days) appears only as Health text. | `NEXT_STATUS["Exchange requested"]="Confirmed"`; no returns UI. |
| H9 | **Queue hides the pack/ship work it counts.** Only New + Exchange-requested orders enter the queue. The 2 "To pack / ship" orders (VJ-1040 Kavita Confirmed, Maharaja ×2 COD ₹1,990; VJ-1039 Ritu Packed, Panchrang ₹1,895) appear NOWHERE in "Aaj ka kaam". Stat says 2, queue shows 0. Hero promise "if it needs doing, it is on this list" is false for the day's packing. | `App.tsx` TodayView; seed counts recomputed (11 = 3 chats + 3 orders + 4 out-of-stock + 1 low-stock group). |
| H10 | **Storefront trust claims are invented/unqualified.** "In stock — ships in 1–2 days" on every in-stock product (no dispatch/delivery timeline exists in any verified source; G27). "Free shipping · ships worldwide" unconditional (no minimum/threshold/exclusions found; G10). "7-day easy exchange" omits store-credit-only + 10–15 days + ₹199 fees. "Almost the whole range sits at or under ₹2,500" false (schema price range ₹500–₹10,000). "Designed and made in Jaipur" UNVERIFIED as manufacturing claim. | StoreView; research G10/G27. |
| H11 | **Quick replies put false promises in the owner's mouth.** "Dispatch kal 5 PM tak ho jayega" (dispatch cut-off UNKNOWN, Q14 unanswered). "S (36) se 7XL (54) tak sizes hain" (false per H2). "Ye size abhi out of stock hai — wapas aate hi sabse pehle aapko yahin message karungi" (no waitlist/opt-in/mechanism; DPDP issue). | Quick-reply chips in `App.tsx`. |
| H12 | **No auth, roles, 2FA, or audit log — structurally absent.** Anyone with the link can advance orders, change stock, send replies. No login, user/role table, `audit_log` table, `updated_by`. Research requires 2FA (launch blocker), roles, audit log. "+5 stock" lets anyone add stock with no actor/reason/log. "Approve exchange" is one tap by anyone. | `schema.ts` grep; research §5.1/§5.5. |
| H13 | **First visit shows an empty OS, not the demo.** Seeding is a manual "Load demo data" button, not automatic on first load. First paint for a client who doesn't tap is "The demo is not loaded yet". Seed is also not safely idempotent (skips everything if any product row exists; no reseed/reset; half-seeded DB = stuck demo). | `seedDemoData`; builder audit. |
| H14 | **Queue text truncated on phone (390px) — owner cannot read the work.** Builder's own `report.json`: 7 clipped `<p>` elements, overflow 56–316px. Chat previews cut mid-question ("Aur COD hoga? Main Jaipur s…", "Mumbai kitne di…"); order line 2 cut ("Palash · 2XL × 1 · via Website · Today, 11:20 AM", 156px overflow; Kasturi exchange line 316px). | Mobile 390px screenshots, own-eyes. |
| H15 | **Hinglish on a client-facing surface — English-Professional rule breach.** "Aaj ka kaam", "Sab clear hai.", all 4 quick replies in Hinglish, chip "COD hai?", shop reply "Namaste Kavita ji…". Customer messages in Hinglish are defensible (real speech); owner-facing UI chrome must be English. | `App.tsx:403,434,889` + quick replies. |
| H16 | **Simulated actions presented as working functions.** "Confirm order", "Approve exchange", "Reply/Send", "+5 stock" write only to a demo DB — nothing reaches a customer/courier/WhatsApp. Header says "In the live version this screen connects…", but a client tapping "Send" will reasonably believe she replied to Priya. No login/role/2FA anywhere. | `actions.ts` mutations; demo behaviour. |
| H17 | **Demo invents the client's current workflow and volume.** "Why one queue?" says work is split across "website panel, WhatsApp phone, Instagram DMs and a stock notebook" — ZERO evidence she uses a notebook (Q3 unanswered; current tools UNKNOWN). Seed implies ~7 orders/2 days, 3 new today, 4 unread chats, 18 sizes "running low" — volume/channel/stock all invented. Low threshold (qty ≤2) arbitrary and undocumented. | `App.tsx` copy; seed data. |
| H18 | **Chat and order are separate jobs for the same customer.** Priya = chat row AND order VJ-1042; Ananya = chat AND VJ-1041; Kavita = chat AND VJ-1040. Threads carry no order link; no "create draft order from chat" button despite footnote promising both. Owner answers Priya twice, in two tabs. | `ThreadView`; `actions.ts`. |
| H19 | **Store preview cannot sell anything.** Hero, trust strip, 6 collection tiles (plain `<div>`s, not clickable), 12 product cards — NO size selector, add-to-cart, buy button, WhatsApp-order button, cart, checkout, pincode check, size guide, review, or exchange badge. Cards list all sizes even when 2XL = 0. "Out of stock — notify me" is static text with no button and no waitlist record. | StoreView; code grep. |
| H20 | **Opening a chat marks it read before any reply.** `openChat` calls `markChatRead` immediately. Peeking clears "2 new" badge even if owner closes without replying. Unread state — the queue's main triage signal — is destroyed by reading. (Also: Inbox badge 4 = unread *messages*, queue shows 3 unread *threads*.) | `actions.ts` `openChat`/`markChatRead`. |

### MEDIUM
| # | Shortcoming | Evidence |
|---|---|---|
| M1 | **Data model missing everything the OS must track.** Schema has only products/orders/stock/chats/messages. Missing: GST rate/amount, HSN, GSTIN/invoice no.; customer phone/address/pincode; courier/tracking/label; gateway ref, COD-collected flag/amount; refund/store-credit ledger (policy is store-credit-only — demo has NO refund state); statuses Cancelled/RTO/Returned/Refunded (enum only New/Confirmed/Packed/Shipped/Delivered/"Exchange requested"); timestamps are free-text labels ("Today, 11:20 AM", "Just now") so sorting/ageing cannot be computed; `orders.items` is free-text ("Palash · XL × 1") with no product/size/qty linkage; no foreign keys/indexes; no unique constraint on `orders.code`. | `schema.ts` grep. |
| M2 | **No search or filters anywhere.** Research wireframe promises top-bar search (order/phone/product). Demo has none — no search, no order filter by status/channel/payment, no date filter. With 7 demo orders invisible; with real volume the queue is unusable. A phone's WhatsApp search is faster than this screen. | `App.tsx` grep; research §5.1. |
| M3 | **No money view; no Tasks module.** No Payments tab, COD-to-collect total, prepaid received, "today's sales", settlement view. Research §6 Phase 1 explicitly lists Payments view + Tasks alongside the 3 modules — demo has 6 tabs and none is Payments or Tasks. Owner cannot answer "aaj kitna aaya, COD kitna baki hai". | Tab list; research §6. |
| M4 | **Stock adjustment is ±1 taps with no set-to, bulk, or ledger.** Receiving 12 pieces = 12 taps; correcting 6→0 = 6 taps; setting an exact counted quantity impossible. No bulk receive, godown/shop split, colour dimension, SKU, cost, history/audit, undo. "+5" in queue is a guessed quantity with no confirmation — one accidental tap invents 5 units of phantom stock. | StockView; `adjustStock`. |
| M5 | **Low stock is one collapsed row for 18 sizes.** "18 sizes running low — View stock" = 1 tap to Stock tab, then manual scroll/find across 12 products and 54 size-rows. No per-size action from queue, no "only low/out" filter, no per-product threshold, no dead-stock view. | Queue grouping; seed (54 size-rows). |
| M6 | **Health is a static snapshot, not a monitor.** 13 checks (6 fail / 5 warn / 2 ok, dated 7 Dec 2026) are hardcoded constants; no re-check button, no daily run, health never feeds the queue. Also a SUBSET: omits black-page empty-cart checkout (L11), "Styled in Motion" duplicates (L4), duplicate ADD TO CART (L10), no-pincode-check (L10). Client shown "6 losing sales / 5 costing trust / 2 healthy" will think that is the complete audit. | `actions.ts` HEALTH_CHECKS; live audit L1–L19. |
| M7 | **Performance overweight + external font is a live failure.** Built bundle JS 273 KB + CSS 25 KB + images 1.38 MB = 1.7 MB total, over skill budget (<1.5 MB). Hero `lehariya.jpg` 506 KB JPEG 1400×2100 displayed ~390–800px, no srcset, no WebP (other images are WebP). Playfair Display via Google Fonts `@import` — builder audit recorded it FAILING (`ERR_SOCKS_CONNECTION_FAILED`, 2 console errors); screenshots render Georgia fallback, so the premium typography seen is not the intended font. Real-phone/4G first paint UNVERIFIED (no Lighthouse, no throttled test). | `client/dist/`; `theme.css`; `report.json`. |
| M8 | **Accessibility failures, measured.** 4 failing contrast pairs light mode, 4 dark (builder telemetry); gold `#d97706` on surface 3.13:1 (fails AA 4.5:1); dark-mode maroon `#8c2f47` on dark surface 2.13:1; `theme.css` sets 32px minimum tap height (house rule ≥44px); stock −/+ buttons 24×24px; reply input 14px (iOS zoom risk, <16px); `index.html` has `user-scalable=no` (blocks pinch-zoom — WCAG failure); 7 mobile text-clipping instances; no `:focus-visible` styling. Positives: nav aria-label, stock buttons aria-labels, reply input screen-reader label, no horizontal overflow at 390px. | `report.json` telemetry + computed ratios. |
| M9 | **Header sand banner eats the phone fold.** 5 lines of 12px text ≈115px (header total ≈213px before content). At 390×844 headless first queue row is just visible; with real Safari chrome (~120px) it sits on/below the fold edge. | Mobile screenshots; measurement. |
| M10 | **Order title wraps to 2–3 lines at 390px.** "VJ-1036 · Farah, Surat · ₹1,595 COD" wraps to 3 lines; "VJ-1041 · Ananya, Delhi · ₹2,295 Prepaid" to 2 lines. Title has no truncation while line 2 does — inconsistent; action button vertically centred against a 3-line block. At 360px worse (UNVERIFIED — never tested). | Observe-002/003 frames. |
| M11 | **Quick replies cover 4 questions; the demo's own chats need others.** Chips: Size chart / COD hai? / Dispatch time / Out of stock. Missing: price, per-size availability, delivery-days-by-city (Kavita: "Mumbai kitne din me aayega?" — Dispatch reply says "dispatch kal 5 PM" + promises a tracking link that does not exist), exchange/return policy, payment link/UPI, tracking, GST invoice, custom/wholesale. | Inbox threads vs chips. |
| M12 | **Instagram treated as WhatsApp.** Ananya's Instagram thread has identical UI/timing/replies. No 24-hour reply window, 7-day rule, comment/story-reply queue, "price?" comment handling — all of which research §5.2/#10 and §5.7 say govern Instagram messaging. A reply sent late would silently fail in real life with no warning. | ThreadView; research §5.7. |
| M13 | **Pitch/explainer text inside the product, in every section.** "Why one queue?" (Today); "In the live OS, confirming a prepaid order…" (Orders); "Quantities above are sample counts…" (Stock); "In the live OS this inbox connects…" (Inbox); GST note + photo disclaimer (Store); "In the live OS this check runs daily…" (Health). Demo-script copy, not OS UI. | All sections. |
| M14 | **DEMO labelling duplicated and inconsistent.** "Demo" tag in header PLUS beside every section H1; Store uses different "Preview" tag. | Header + section H1s. |
| M15 | **Money handling absent; scale risks untested.** No payments view (see M3); `getState` fetches ALL products + stock + orders + chats + ALL messages in one call, no pagination/limit, then filters in JS per product/chat — 500-order behaviour UNVERIFIED and will degrade linearly; single SQLite file, no concurrent multi-staff writes, backup/restore, one-tap export; no offline/failed-network handling beyond Retry on initial load; no rate limiting or idempotency keys — double-tap "Confirm order" fires two advances (guarded only by client-side `advancing` disable); no 24h window/template IDs/opt-in field — live inbox built on this schema would violate Meta rules. | `api.ts` `getState`; schema; research §5.5.8–9. |
| M16 | **Empty/loading states missing or bare.** Orders, Stock, Inbox have NO empty state at all (zero items = blank list under a heading). Health error state has no Retry button (main error state does). All loading states are bare text ("Loading your one screen…") — no skeleton. | `App.tsx` states. |
| M17 | **Queue sort/urgency invisible.** Research says "oldest/most urgent on top", but rows show no timestamp on mobile and no sort label; chats-first-then-orders ordering unexplained. | TodayView; research §5.1. |

### LOW
| # | Shortcoming | Evidence |
|---|---|---|
| L1 | No undo / no audit trail. Confirm, +5 stock, mark-read cannot be undone; no log of who changed what. | Mutations; schema. |
| L2 | Spacing roughly 8pt-compatible (8/12/16/24px) but corner radii mixed: 12px cards, 8px buttons, 16px hero, full pills. Unify to one radius scale. | `theme.css`. |
| L3 | Desktop clean (1440px: no overlap, sticky nav works) but single-column queue leaves large empty space right of action buttons. Optional two-column density on wide screens. | Desktop screenshots. |
| L4 | Active-tab gold indicator at top of nav button on phone, bottom on desktop — trivial inconsistency. | Nav CSS. |
| L5 | Demo data drift: audit screenshots show VJ-1042 as "Palash · 2XL × 1" but seed code says "Palash · XL × 1". Re-seed before showing. | Screenshots vs seed. |
| L6 | Queue count understates: "11 waiting" counts the 18-size low-stock group as one item. | Queue count logic. |
| L7 | `index.html` title "Vaanijyam One-Screen OS", favicon empty data URI, no meta description/OG tags — fine for demo, must not ship as storefront metadata. | `index.html`. |
| L8 | Dark mode exists via `prefers-color-scheme` but never audited (builder audit `color_scheme.dark_frame: false`); dark-mode maroon contrast (M8) suggests never checked. | `report.json`. |
| L9 | No date, no dispatch cut-off, no hours on Today screen. "Aaj ka kaam" shows no date; 5 PM dispatch promise lives only inside a quick-reply string. | TodayView. |
| L10 | Bedsheets share apparel size UI. Inayat/Maharaja use King/Queen chips in same S–3XL matrix with same ≤2 low-stock rule; research §5.4.8 says bedsheets need separate size logic. | StockView. |
| L11 | One `TODO`-style marker in App.tsx (empty favicon comment); no placeholder/lorem text found — good. | Grep. |

### What is GOOD (for balance — observed, not assumed)
- DEMO labelling consistent (header, Today, Orders, Stock, Inbox) and footnotes honestly say what is NOT yet live instead of faking it. No invented revenue/ratings/reviews; health findings correctly dated 7 Dec 2026.
- Queue concept works as a list: 11 items, 4 stat cards, tab badges arithmetically consistent with seed (verified by recomputation); mobile layout has no horizontal overflow at 390px (overflow 0).
- Real catalogue names/prices used where verified (Palash ₹1,595, Saakhi ₹2,295, bedsheets ₹995) with the research's real Health findings.
- One-tap status advance and ±1 stock are genuinely fast for the narrow demo day — the problem is what those taps don't do, not their speed.
- Strongest screen: Today on laptop. Weakest: Store (duplicated photos + invented shipping line).
- No horizontal overflow at 390px; nav aria-labels, stock-button aria-labels, reply-input screen-reader label present.

### AI-LOOK HUNT (Visual Auditor)
- Generic hero: black gradient + white serif headline "Jaipur craft, worn everywhere" over a photo — standard D2C template hero; headline could belong to any ethnic brand.
- Uniform cards everywhere: identical white `rounded-xl` rows with pastel icon circles; 4 identical stat cards; 6 identical collection tiles; 12 identical product cards — flat, template-like rhythm with no brand texture beyond maroon/gold.
- Stock-photo feel: 6 photos doing the work of 18 image slots (H5) — the single most AI/stock-looking thing on screen.
- Generic copy: "Everything that needs attention — in one queue. One tap finishes one job."
- What saves it from looking fully generic: real product names/prices, genuinely specific Health findings (raw breadcrumb ID `6abdfbe335d2f9bc9e6a094d`, "ShopEase Logo" alt text, two-email conflict), and the maroon + cream + Playfair palette, which is ownable when the font actually loads.

---

## 3. Improvements — prioritised P0 / P1 / P2

### P0 — before this is shown as a working OS or to the client (all fixes inside the 3 Phase-1 modules, not new modules)
| # | Improvement | Effort | Fixes |
|---|---|---|---|
| P0-1 | Replace ALL storefront photography with Vaanijyam's own product photos (from her site/Instagram, with her permission) or remove Store photography entirely and show wireframe/grey placeholders clearly marked "photo placeholder — your photos go here". Do NOT show the Store tab in its current form. | Medium — needs real photos; if unavailable, placeholder swap is Small | H1, H5, AI-look |
| P0-2 | Verify or delete Zaya/Saakhi/Gulnaar/Meera (prices + existence) against live vaanijyam.in product pages; complete the catalogue count (which SKUs reach 7XL, in which categories?). Until then remove every 7XL claim and use honest line "Sizes S–3XL on most styles; 7XL availability to be confirmed per style". | Small–Medium (live check + seed edit) | H2, H4 |
| P0-3 | Fix seed consistency (no order for a zero-stock size) + add the guard: an order for an out-of-stock size must be impossible/flagged, not confirmable in one tap. Add stock check + COD-confirm step to `advanceOrder`, and deduct stock on confirm/pack. | Medium | H3, H6, H7 |
| P0-4 | COD orders need a verification step before "Confirm" (call/OTP confirm, collectable amount shown); prepaid and COD must not share one blind button. | Medium | H7, Owner H3 |
| P0-5 | Exchange approval must keep the exchange visible: check requested size's live stock before approving, keep "Exchange in progress" state with pickup/QC/store-credit steps. Do NOT map it to plain "Confirmed". | Medium | H8 |
| P0-6 | Queue must include Confirmed/Packed ("to pack/ship") work — count and list must agree. | Small | H9 |
| P0-7 | Qualify every trust claim exactly as the policy states ("7-day exchange · refunds as store credit in 10–15 days", "Free shipping — threshold to confirm", "Ships in X days — to confirm") or drop the claim. Delete "ships in 1–2 days", "whole range ≤ ₹2,500", unconditional "Free shipping". | Small | H10 |
| P0-8 | Rewrite quick replies to verified facts only (price, COD availability, policy as written) or label them as drafts the owner must edit. Remove invented "Dispatch kal 5 PM", 7XL claim, back-in-stock promise. Label every simulated button "Demo — sends nothing" or disable misleading ones during a showing. | Small | H11, H16 |
| P0-9 | Convert headings/copy to professional English throughout ("Today's work", "All clear."). Customer messages may stay in their own words; owner-facing chrome must be English. | Small | H15 |
| P0-10 | Pre-seed the demo before any showing; fix seed idempotency (reseed/reset path); fix VJ-1042 source/DB divergence. First impression must never be "The demo is not loaded yet". | Small | H13, L5 |
| P0-11 | Fix mobile truncation: 2-line clamp (`line-clamp-2`) for message previews; structured 2-line order row (line 1: code + total only; line 2: customer, city, payment, truncate 1 line). Re-test at 360/393/430. | Small–Medium | H14, M10 |
| P0-12 | 44px minimum on every interactive element; stock steppers 44×44; chips min-height 44px; Reply/Confirm/Send buttons ≥44px; back link padded. Change `theme.css` comment + base rule from 32px to 44px. | Small | Visual H4, M8 |
| P0-13 | Link chats to orders (show customer's open order inside thread and thread inside order) + add "create draft order from chat". Mark read on SEND, not on open. | Medium | H18, H20 |
| P0-14 | Store preview: either make ONE product buyable end-to-end (size select → WhatsApp order with prefilled product/size) or label it plainly "lookbook — buying not wired yet". | Medium | H19 |
| P0-15 | Add a build-cost + timeline + worked-month TCO before any client showing — otherwise founder cannot answer the client's first questions. Complete Phase 0 items 1–3 (live logged-out checkout-with-items walkthrough, live Instagram check, 20 discovery questions) or explicitly list them as "to ask Vani first". | Medium (needs quoting work, not just demo edit) | DA A10, Research §7.5 |

### P1 — needed for a real week (after P0)
| # | Improvement | Effort | Fixes |
|---|---|---|---|
| P1-1 | Returns / Exchanges module (4th most urgent) with store-credit ledger — self-serve return form, reason + photo, live size-availability check, pickup scheduling, QC, refund tracker encoding HER policy (store credit, not an ideal policy). Reason: already appears day one (Farah's exchange is 1 of 3 order queue items) and current handling loses it; policy is the biggest "where is my refund?" WhatsApp generator. | Large | Owner H5, M4 |
| P1-2 | Payments view: COD to collect, prepaid received, today's total, failed-payment queue, settlement reconciliation. Close second: COD-verify + Payments together with Returns if two things are added. | Medium–Large | M3, M15, Owner M4 |
| P1-3 | Stock: set-to quantity, bulk receive, per-product low threshold, godown/shop split, change ledger + undo, colour dimension, SKU. | Medium | M4, M5 |
| P1-4 | Search + filters on Orders/Inbox/Stock (order/phone/product, status, channel, payment, unread). | Medium | M2 |
| P1-5 | Waitlist: capture "notify me" against a size with a real list + one-tap notify action (opt-in only, DPDP). | Medium | Owner H9 |
| P1-6 | Quick replies: add price, per-size availability, delivery-days-by-city, exchange/store-credit policy, tracking, payment link; remove invented "kal 5 PM + tracking link" until dispatch cut-off and tracking exist. | Small | M11 |
| P1-7 | Health: make it a real daily re-check whose alerts land in the queue, or remove the tab and keep the snapshot in the proposal doc. Label current tab "Audit snapshot — 7 Dec 2026, not a live monitor" and include ALL 19 live findings or state it is a selection. | Medium | M6, H11 (DA) |
| P1-8 | Fix accessibility: gold/maroon contrast (gold 3.13:1 → ≥4.5:1; dark maroon 2.13:1), remove `user-scalable=no`, input font ≥16px, fix 390px queue-row clipping, add `:focus-visible`, self-host Playfair Display (remove Google Fonts `@import`), convert hero JPG to WebP with srcset, get total page weight under 1.5 MB. | Medium | M7, M8 |
| P1-9 | Add schema fields as "planned, not live" — GST/HSN, tracking, refund/store-credit, Cancelled/RTO states, real timestamps, product/size/qty linkage, foreign keys — or explicitly scope the demo to "queue + stock + inbox only, no money/returns". | Medium | M1 |
| P1-10 | Tasks module (research §6 Phase 1) — call customer, shoot product, pay courier bill, follow up return — otherwise those jobs stay in memory/notebook. | Medium | Owner M5 |

### P2 — polish / consistency (after P1)
| # | Improvement | Effort | Fixes |
|---|---|---|---|
| P2-1 | Expand queue chat previews to two lines; collapse provenance banner after first view (header 213px → 1 line: "Demo — sample orders, stock & chats. Catalogue & prices are real."); add date + dispatch cut-off to Today; show time on each row + "Oldest first" label. | Small | M9, M17, L9 |
| P2-2 | Remove pitch copy from product: "Why one queue?" box, all four "In the live OS…" footnotes, Store GST note / photo disclaimer (by using real photos). Keep one demo note (header, shortened) + put the rest in the founder's demo script. One Demo badge in header only; same word everywhere. | Small | M13, M14 |
| P2-3 | Unify radius scale (one scale, not 12px cards / 8px buttons / 16px hero / full pills); align active-tab gold indicator (top on phone, bottom on desktop — pick one). | Small | L2, L4 |
| P2-4 | Per-tab empty states (English), Retry on Health error, skeleton rows instead of bare "Loading…" text. | Small | M16 |
| P2-5 | Separate bedsheet size logic (King/Queen, not S–3XL matrix); separate low-stock rule for bedsheets. | Small | L10 |
| P2-6 | Undo + audit log (who changed an order, approved a refund, edited stock); roles + 2FA design (launch blocker) — design in live build, not demo. | Large (live build) | L1, H12 |
| P2-7 | Instagram window warnings (24h / 7-day rules, comment/story-reply queue, "price?" comment handling). | Medium | M12 |
| P2-8 | Pagination/limits + server aggregation for `getState` (500-order path), idempotency keys on mutations, offline/failed-network handling, backup/restore + one-tap export design. | Large (live build) | M15 |
| P2-9 | Apply the Yes/Partial resources from §1 where they fit: 20-Fixes Gate as the storefront launch checklist; 31 speed fixes for 8–10s paint; AI-tells audit (0 tells without a written brand reason); ChatbotX as the Inbox automation candidate (re-verify); V63/V64 + AI Dashboard Fix as OS layout references (inspiration only, never copy); "Sab Clickable" — every row clickable to a full customer profile + timeline. | Varies | §1 |

### What Phase 1 scope vs real need means
Research §6 Phase 1 is "3 modules + Payments view + Tasks + automations (order/dispatch/delivery WhatsApps, COD confirm, low-stock alerts, auto GST invoice)". The demo has the 3 shells WITHOUT Payments, WITHOUT Tasks, WITHOUT any of the automations — and inside the 3 shells the load-bearing mechanics are missing (no stock deduction, no COD verification, no real WhatsApp send, no courier, no search). **Scope direction correct, depth insufficient for a real day.** The extra Store preview and Health tabs add scope OUTSIDE Phase 1 while Phase 1's own Payments/Tasks/automations are absent — scope was added in the wrong place. If only one thing is added next, add Returns; if two, add Returns + COD-verify/Payments together.

---

## 4. What to REMOVE / simplify (Element-Necessity Question per element)
| Element | Keep? | Why |
|---|---|---|
| Sand banner (5 lines, ~115px) | NO — collapse to 1 line | Header Demo badge + "sample data" already say it; it eats the phone fold |
| 2nd Demo tag beside each H1 | NO — remove | Header badge suffices |
| "Why one queue?" box | NO — move to demo script | Pitch copy, not OS UI |
| Per-section "In the live OS…" footnotes (×4) | NO — remove | Same reason, ×4 repetition; footnotes describe 7 capabilities as if around the corner while code contains zero of them |
| Stat cards | YES | Glanceable core; they already link to tabs |
| Nav badges duplicating stat numbers | Borderline keep | Redundant but useful on phone; consider dropping on desktop where stats are visible |
| Trust strip (COD / free shipping / 7-day exchange / S–7XL) | YES — but qualified | Real verified facts once qualified per P0-7; as written it over-promises |
| "Letters from Vani" maroon block | YES | Brand's real differentiator |
| Store GST note | Borderline — move to Health or drop | Useful for founder, not for daily shop use |
| Health section | YES — strongest content | Specific, verified, client-relevant — once labelled as a dated snapshot, not live monitoring |
| Quick-reply chips | YES, rewritten | Real time-saver; must be English + 44px + verified facts only |
| "+5 stock" button | YES, resized + confirmed | Correct one-tap action once it asks for confirmation and logs the change |
| Grouped low-stock row ("18 sizes running low") | YES | Prevents 18 identical rows |
| Store tab as a 12-card grid on 5 photos | NO — cut or placeholder | 12 cards on 6 photos is the single most fake-looking thing; cut to products with distinct real photos or use neutral placeholders |
| "Ships in 1–2 days" / "Free shipping" unconditional lines | NO — remove until verified | Invented; see H10 |
| 6 tabs for 3 working modules | SIMPLIFY | Store + Health are read-only; they add navigation without completing any daily job. Keep Health (strongest content) as a snapshot; Store stays only as a labelled lookbook or one buyable product |

---

## 5. Skills used
| Skill | Used by | What it changed |
|---|---|---|
| `web_quality_audit` | Technical Auditor | 7-step SOP + gates: budgets (total <1.5 MB, images above-fold <500 KB, LCP ≤2.5s, CLS ≤0.1), WCAG 2.2 numbers (4.5:1 / 3:1, 44px targets), evidence-type labelling, UNVERIFIED rule. Drove performance + accessibility findings (M7, M8). |
| `ecommerce_uiux` | Technical Auditor | One-list rule, no-fake-trust rule, mobile-first, "click every flow" gates. Drove duplicate-photo, invented-trust-claim, catalogue-accuracy findings (H1, H4, H5, H10). |
| `frontend_craft` | Technical Auditor | Semantic/responsive/performance-budget discipline (360px gate, font discipline, safe-area, deploy-and-verify). Drove font, image-weight, `user-scalable=no`, tap-target findings. |
| `backend_best_stack_saas` | Technical Auditor | Benchmarks: multi-tenancy leak test, protected-page test, money-in-paise, payment-fail case, backup-restore, no-secrets. Drove auth/roles/audit-log + schema-gap findings (H12, M1, M15). Shopify/Razorpay integration skill search returned no dedicated skill — Razorpay/Shopify facts used are from research §5.6/§5.7 only, not re-verified. |
| Standing rules as skills (auto-apply) | All teams | Guardian + Devil's Advocate (veto), Design-First Benchmark Workflow, 5-Thing Agent Pack, Measured Visual Gate / Phone Visual Auditor, 20-Fixes + Launch Gates, Real-Assets-Only (generalized), Internal-Notes-Never-On-Customer-Surface, Feature-Toggle OFF = Fully Absent, 5-Audit Pre-Delivery Set, Animation-Round Regression, Element-Necessity Question. These governed the audit, not a single skill file. |
| Resource Hunter method | Resource Hunter | `chat.list` + `chat.read_messages`, `muse.memory_search`, memory files, workspace grep, REELS_AND_RESOURCES_INDEX.md + CROSS_CHAT_WEBSITE_AUDIT_2026-12-05.md. No new skill file was created; the hunt method is recorded in §1. |

---

## 6. Devil's Advocate — top 5 attacks + resolution
| # | Attack | Evidence | Resolution / status |
|---|---|---|---|
| DA-1 | Storefront hero is a direct competitor's photo (Mahee Jaipur) — Real-Assets-Only breach; credibility dies in 10 seconds if Vani recognises it. | `DATA-PLAN.md`; hero `maheejaipur.com/cdn/shop/files/DSC_1916.jpg` | VETOED. Fix is P0-1: replace all photos with Vaanijyam's own or neutral placeholders. Do NOT show Store tab to client in current form. |
| DA-2 | Demo contradicts itself on 7XL — hero/trust strip/quick reply promise S–7XL, seed maxes at 3XL, live crawl shows L–3XL only. | Seed data; live crawl "Options: L(40), XL(42), 2XL(44), 3XL(46)" | VETOED. Fix is P0-2: remove 7XL claims until catalogue count proves them. Honest line: "Sizes S–3XL on most styles; 7XL availability to be confirmed per style". |
| DA-3 | Seed order VJ-1042 for a zero-stock size is confirmable — OS's own headline promise broken by its own data. | Palash 2XL qty 0 + "Confirm order" in same queue | VETOED. Fix is P0-3: fix seed + add stock-check guard; order for out-of-stock size must be impossible/flagged. |
| DA-4 | Trust strip + quick replies invent facts: "ships in 1–2 days", unconditional "Free shipping", "7-day easy exchange" (omits store-credit-only + 10–15 days + ₹199), "Dispatch kal 5 PM", back-in-stock WhatsApp with no waitlist/opt-in. | StoreView; quick replies; policy page | VETOED (5 separate vetoes). Fix is P0-7/P0-8: qualify every claim exactly as policy states or drop it; quick replies to verified facts only. |
| DA-5 | No money anywhere — no build cost, timeline, monthly TCO, maintenance owner. Demo looks finished, so the gap is easier to miss. Founder still cannot answer "kitna lagega, kab tak?" | Research §7.5; demo has no cost screen | NOT RESOLVED by this audit. Fix is P0-15: Phase 0 cost band (build + worked-month TCO) before any client showing. Showing the demo without it risks opening a conversation the founder cannot close. |

**Other vetoes applied (15 total by Devil's Advocate):** one-tap "Approve exchange" with no size/policy check; "+5 stock" with no audit log/actor/reason; Saakhi/Zaya/Gulnaar/Meera prices presented as verified (UNVERIFIED); "One tap finishes one job" + Send/Confirm buttons implying working function (demo DB only); Hinglish headings/copy on client surface; implied order volume (~7 orders/2 days) + invented "stock notebook" workflow; Health tab presented as monitoring (static 7-Dec snapshot, subset of 19 findings); "zero reviews anywhere" → "none found in searches run" (research, retained); IG numbers vetoed/removed (research, retained); competitor revenue/store counts excluded (research, retained).
**Devil's Advocate final verdict: NOT FIT to show the client yet.** Conditions for showing (ALL must hold): (1) replace all storefront photography; (2) remove/fix 7XL, "ships in 1–2 days", unconditional "Free shipping", "7-day easy exchange"; (3) fix seed consistency, rewrite quick replies, label simulated buttons demo-only; (4) English headings/copy; (5) verify Saakhi/Zaya/Gulnaar/Meera prices + complete catalogue count; (6) complete Phase 0 items 1–3 + add build-cost/timeline/worked-month TCO; (7) pre-seed demo + fix mobile truncation; re-run an independent check after fixes — builder self-check is not sufficient.

### Guardian re-verification (coordinator, 7 Dec 2026 — 5+ claims)
1. GST ₹2,500 cliff (5% ≤ ₹2,500, 18% above, eff. 22 Sep 2025) — CONFIRMED (Lok Sabha Q.2509; Notification 9/2025-Central Tax (Rate); HSN 61/62).
2. Shopify India Basic ₹1,994/mo monthly / ₹1,499/mo yearly, 2% third-party fee, no Shopify Payments in India; ₹1,499 → ~₹1,769 with 18% GST — CONFIRMED (Shoopy/CartWhizz, Oct–Nov 2026 checks).
3. Palash ₹1,595; Jhilmil ₹1,595; Kasturi ₹1,595; Mithas ₹2,295 — CONFIRMED (live vaanijyam.in crawl, 7 Dec 2026).
4. "Our Story" footer link dead 404 (`https://www.vaanijyam.in/pages/the-vaanijyam-story`) — CONFIRMED (HTTP 404 on fetch).
5. WhatsApp number +91-7426877067 — CONFIRMED (live homepage fetch).
6. Bedsheets flat ₹995 (Maharaja/Inayat) — CONFIRMED (research §1A).
7. Saakhi ₹2,295; Zaya ₹995; Gulnaar ₹1,595; Meera ₹1,595 as "real verified prices" — UNVERIFIED (appear in neither research §1A verified list nor 7 Dec live crawl excerpt; may exist on site, could not be confirmed — do not present as verified).
8. Demo "sizes S to 7XL" — CONTRADICTED (demo seed maxes at 3XL; live crawl shows L–3XL only on sampled products).

---

## 7. What the founder must answer (one question, from Resource Hunter)
**"Resources kis chat/chatbot me share kiye the — WhatsApp wali, main chat, ya ChatGPT wali? Aur Vaanijyam ke liye tha ya general website wale reels/lists?"** His answer decides whether a targeted re-hunt is needed. Until then, proceed with the Yes/Partial pool in §1 and do NOT claim any Vaanijyam-specific founder resource exists.

## 8. Possible mistakes to avoid in the fix round (from research §8 + this audit)
1. Showing the Store tab to the client before replacing competitor photos — credibility loss in 10 seconds.
2. Marketing "to 7XL" before the catalogue count — promising sizes that exist only on a few SKUs or not at all.
3. Quoting any market/returns/RTO/COD/IG number to the client without source, date, sample — being corrected on the first one she checks.
4. Presenting "$45–60/mo" or "₹1,499/mo" as the cost — hiding GST, 2%+2% fee stack, freight, WhatsApp/BSP markup, and the missing build quote.
5. Touching the OTP login flow in Phase 1 — breaking the one login her customers already use.
6. Claiming Lehariya is GI-tagged — it is not; Sanganeri/Bagru are.
7. Pricing SKUs just above ₹2,500 without accounting for the 18% GST cliff.
8. Treating crawl absence as site absence (reviews, shipping policy, size guide) — the OTP wall hides content from crawlers.
9. Copying competitor design/text/prices — principles only; re-crawl same-day before quoting any competitor band.
10. Building a native app, AI chatbot, loyalty engine, or marketplace sync first — all Phase 3 or never.
11. Showing anything as "live" before its integration actually connects.
12. Putting Deekshant's personal name on any client-facing surface — never.
13. Using Hindi/Hinglish in client-facing proposal language — professional English on the product surface.
14. Inventing client revenue, order volume, team size, tech stack, follower counts, or sales — check live or mark UNVERIFIED.
15. Shipping the OS without health monitoring — the same defects the live audit found (dead links, broken images, reappearing popup, black checkout) will return silently.
16. Treating the builder's "verification passed" as proof — this audit shows it covered only 2 of 6 sections and missed mobile truncation, empty first load, and seed/data contradictions.

## 9. Next step needs founder haan — 3 options
**Option 1 (RECOMMENDED): Fix P0 only, then re-audit independently.** Replace competitor photos with Vaanijyam's own (or neutral placeholders), remove/fix 7XL + invented trust/quick-reply claims, fix seed + stock/COD guards, English copy, 44px targets + mobile truncation, pre-seed demo, and add a build-cost/timeline/worked-month TCO band. Then a fresh independent check (all 6 tabs, 360/393/430 + laptop, tap-proof) before any client showing. No new modules in this round.
**Option 2: Fix P0 + add Returns + Payments (P1-1 + P1-2).** Same as Option 1, plus the 4th module (Returns with store-credit ledger) and a Payments view — the two things a real day needs most after the 3 core modules. Longer round, but the demo then covers a real week, not just a demo day. Still no client showing until the re-audit passes.
**Option 3 (NOT recommended): Show the demo to the client as-is, with the flaws disclosed.** The demo is honest about being DEMO, but the Mahee Jaipur hero, 7XL contradiction, zero-stock confirmable order, and missing cost/timeline would be visible in the first minutes. Only pick this if the founder explicitly wants a "rough direction" conversation and accepts the credibility risk in writing.

No rebuild/edit, no price/quote, no client contact until the founder picks one option.
