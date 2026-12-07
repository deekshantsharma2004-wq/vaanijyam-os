# Vaanijyam One-Screen OS — Admin: Top-2% Benchmark Record
**Date:** 7 Dec 2026 · **Rule applied:** TOP-2% PERSONA + BENCHMARK RULE (founder order, 2026-12-07, locked)
**Scope:** the admin dashboard only (Direction 2: Futuristic Admin). No live browser was
available to this builder, so visual/phone checks are marked honestly below.

## 1. Domain identified
Operational command-centre dashboard for a 1–3 person ethnic-wear D2C shop:
what needs doing today, in what order; money in vs money to collect; stock by size;
customer chats linked to orders. The user is the owner, on her phone, between other jobs.

## 2. Top-2% personas + skills used (each verified, not named on trust)

| # | Persona / benchmark | What was taken from them | How verified (real source, 7 Dec 2026) |
|---|---|---|---|
| 1 | **Stephen Few** — dashboard-design authority, author of *Information Dashboard Design* | Fit the primary view on one screen; most important information top-left; highlight exceptions with pre-attentive attributes; minimise non-data pixels; progressive disclosure; consistent visual encoding; give every number context/comparison | Web search, 7 Dec 2026: multiple sources summarising Few's principles (clarity over decoration, information density, pre-attentive highlighting, grid layout, comparison over isolated numbers). Sources include staging.themdc.org PDF guide and marketplace.agentscli.com data-visualisation skill codifying Few's 8 principles. |
| 2 | **Edward Tufte** — *The Visual Display of Quantitative Information* (1983) | Data-ink ratio (maximise ink that is data, erase the rest); maximise data density; small multiples; graphical integrity — a number shown must equal the number in the data (lie factor ≈ 1) | Web search, 7 Dec 2026: cjlm.ca notes on Tufte (data-ink ratio definition, data density = entries / area), guypursey.com principles summary ("Above all else show the data", "Erase non-data-ink", "Revise and edit"), tuftesrazor.scienceux.org interactive guide. |
| 3 | **Linear** (design team, ex-Uber/Airbnb; Jori Lallo, co-founder) — modern dark-first ops UI | Dark-first primary experience; high density without clutter (8pt/4px grid, muted palette, one accent); keyboard-first command palette (Cmd+K) as the real product; optimistic UI (instant local update); "one really good way of doing things" | Web search, 7 Dec 2026: blakecrosley.com Linear guide (Cmd+K palette, density beats whitespace, dark-first), uigrammer.com teardown (2–3× Jira/Asana density, 8pt grid, glass palette), 925studios.co breakdown (sub-100ms transitions, optimistic UI), soidesmax.com teardown (Jori Lallo quote, "one really good way"). |
| 4 | **Stripe Dashboard** — payments/ops console | Trust through clarity: show what the user needs to act, not everything that exists; navigation by jobs-to-be-done, not by data model; microcopy carries the trust work; empty/loading states designed with the same care; tabular numbers; WCAG 2.1 AA | Web search, 7 Dec 2026: 925studios.co Stripe breakdown (actionable over comprehensive, jobs-based nav, honest microcopy, designed empty states), illustration.app Stripe payment-UX case study (Inter + SF Mono, WCAG 2.1 AA, skeleton loading), grasp.study module (summary homepage + drill-down paths). |
| 5 | **Nielsen Norman Group** — dashboard usability research (Page Laubheimer, 2017; Kate Kaplan, 2020) | Operational dashboards must answer "what needs attention now" in seconds on one screen; layout = title → metrics → records → interpretation; every number clicks through to the records behind it, already filtered; colour for status only, never colour alone (WCAG 1.4.1); a number without comparison says little | Web search, 7 Dec 2026: better-design.com dashboard guide (NN/g definition, 4-layer layout, status colours quiet), spaceberry.foundation guide (NN/g operational vs analytical, hierarchy, comparison), cannyworx.com enterprise dashboard UX (decisions-per-role, click-through numbers, colour+text status, WCAG target size). |

## 3. Side-by-side benchmark check (this build vs the benchmarks)

| Benchmark rule | This build | Verdict |
|---|---|---|
| Few: primary view fits one screen | 6 KPI tiles + queue header visible first screen on desktop; on phone the KPI block fills ~2/3 of the first screen and the work queue (a scrolling list, as in Linear) begins below it | PASS with note — glance layer fits; the queue is a working list by design, not a static dashboard |
| Few: most important top-left | First KPI tile is "Orders needing action"; queue is oldest/most-urgent first with an "Oldest first" label | PASS |
| Few/Tufte: highlight exceptions, erase non-data ink | One card style, 1 px hairlines, no gradients/decoration; blocked (red), low (amber), unread (pill) states carry text labels, never colour alone | PASS |
| Few/NN/g: every number has context/comparison | "Money in today ₹3,790" shows "₹2,295 on 6 Dec" — a real comparison computed from the demo seed, no invented target | PASS (demo-scoped) |
| Tufte: small multiples + lie factor ≈ 1 | Stock size-cells repeat one clean cell per size; every figure is computed from the seed (no invented totals, volumes or targets) | PASS |
| Linear: dark-first, dense, 8 px grid | Ink #0E141B / slate #182230 / teal #2DD4BF; strict 8 px grid; one accent | PASS |
| Linear: Cmd+K command palette | Cmd/Ctrl+K focuses the global search (order / phone / product); hint shown in the search box; tested | PASS (scoped — one shortcut, not Linear's full mnemonic set; recorded as a deliberate limit) |
| Linear: optimistic UI, one good way | All actions update local state instantly; one queue, one confirm path per order | PASS |
| Stripe: show what you need to act | Every queue row carries who / what / money / next step + one ≥44 px action | PASS |
| Stripe: jobs-to-be-done nav | Today / Orders / Stock / Inbox / Payments / Returns / Tasks / Site Health — jobs, not tables | PASS |
| Stripe: microcopy + empty states | Specific honest copy ("Verify COD first, then confirm"); "All clear" and no-match empty states in English | PASS |
| Stripe: tabular numbers | JetBrains Mono for order codes, money, timestamps, stock counts | PASS |
| NN/g: every number clicks through to filtered records | KPI tiles open their filtered list (Low stock → low-only, Unreplied → unread-only); tested | PASS — fixed during this round (was a gap: tiles opened the view unfiltered) |
| WCAG 2.1 AA contrast (measured, not claimed) | Body 15.66:1, muted 7.64:1, teal 9.94:1, amber 8.62:1, red 6.69:1, green 9.63:1 on ink; teal on slate 8.61:1 — all ≥ 4.5:1 | PASS |
| WCAG: tap targets ≥ 44 px, input font ≥ 16 px | Enforced in CSS on every button, stepper, chip, nav item and input | PASS by construction — **not measured in a real browser (see §4)** |

## 4. What is BELOW benchmark — stopped, not shipped as verified

1. **No real-phone visual check.** This subagent has no live browser. Layout at 360/393/430 px and the real iPhone Safari fold are by CSS construction only. The build is **not** claimed visually verified on a phone. Needs a live-browser/phone check before any client showing.
2. **Cmd+K only.** Linear's full mnemonic shortcut set is not implemented. Deliberate scope limit for a 1–3 person shop OS; not presented as parity with Linear.
3. **Demo data only.** No live connections (WhatsApp, Instagram, Razorpay, courier). Every money/chat/stock figure is labelled DEMO. Nothing here sends a real message, payment or shipment.
4. **Few "one screen" on phone is partial** (see row 1 above) — accepted because the queue is a working list, but recorded honestly rather than claimed as full compliance.

## 5. Fixes made by the benchmark check (this round)
- KPI click-through now applies the matching filter (was: opened the view unfiltered).
- Money KPI now shows a real yesterday comparison from demo data (was: no comparison).
- Cmd/Ctrl+K global-search shortcut added (was: search box only, no shortcut).
- COD-to-collect excludes exchange orders (they are tracked under Returns) so the Payments total and the KPI agree exactly.

## 6. Pre-delivery font fix (7 Dec 2026, Agent F — independent checker)
The 8 `@font-face` rules originally pointed at 3 unique files (Inter 400/500/600/700
identical, JetBrains Mono 500/600 identical, Space Grotesk 500/700 identical — md5
verified). All 8 files were replaced with genuine per-weight woff2 files (Fontsource /
Google Fonts, SIL OFL 1.1): Inter 400/500/600/700, JetBrains Mono 500/600,
Space Grotesk 500/700. Verified after the fix by md5 (8 distinct hashes) and by
fontTools `OS/2.usWeightClass` (400/500/600/700 as declared). The type-hierarchy
claims in §3 are therefore true as rendered, not only as declared.

## 7. Tap-through test evidence
`/tmp/admin-test/test.js` (jsdom, no browser): **47 passed, 0 failed** — including:
COD confirm blocked before verification; verify → confirm deducts stock (Palash XL 4→3);
zero-stock confirm blocked; exchange approval keeps "Exchange in progress" and deducts
replacement stock only on ship; mark-read on SEND not on open; draft order for a
zero-stock size blocked; queue count = list count; KPI filter click-through; Cmd+K focus;
47 products, 7 orders, 19 health findings, 5 tasks render.
