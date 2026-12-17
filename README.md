# Vaanijyam OS

Jaipur premium Indian ethnic-wear label (vaanijyam.in) ke liye bana
storefront + Admin OS. Ek hi system me website, orders, advance/COD
paisa, stock, customers, leads, support, finance aur growth.

- Live website: https://vaanijyam.pages.dev/
- Live admin: https://vaanijyam.pages.dev/admin/
  (abhi working phase me bina-login demo build, sample data —
  asal data public nahi hai; launch par login wapas lagega,
  dekho `docs/MASTER_STATE_2026-12-18.md`)
- Backend API: Cloudflare Worker `vaanijyam-api` + D1 database

## Paisa model (locked)

**10% advance website checkout par, 90% delivery par.**
Advance aaye bina pack/dispatch nahi hota. Payment gateway Cashfree
connect-ready hai (code taiyaar, account connect hona baaki —
connect steps master state file me hain). Jab tak connected nahi,
checkout imaandaar line dikhata hai, jhootha pay button nahi.

## Repo structure

| Folder | Kya hai |
|---|---|
| `site/` | Storefront + production admin (`site/admin/`, login wala build) — 154 products, asal photos/prices ka data `site/data/products.json` me |
| `demo-admin/` | Bina-login demo admin (sample data, backend se koi connection nahi) — abhi live /admin/ par yahi hai |
| `backend/` | Cloudflare Worker API, D1 schema, API contract, tests/harness |
| `docs/BRAND_DNA.md` | Brand ka poora DNA — rang, type, bhasha, kya banned hai |
| `docs/MASTER_STATE_2026-12-18.md` | Aaj ki asal haalat, deploy/rollback, launch checklist, client se kya chahiye |
| `docs/DEPLOY.md` | Deploy ka tareeka aur env naam (value kabhi repo me nahi) |

Purane `admin/`, `storefront/`, `v3/` folder December ke shuru ke
version hain — asal current code upar wale folders me hai.

Note: product photos (binary) is snapshot me nahi hain, live site
par hain; code aur data yahan poora hai.

## Brand ek line me

Burgundy sidebar, ivory/blush canvas, serif heading, pastel KPI
cards, simple paisa-bhasha (Money received / Advance still to come /
To collect on delivery). Poora DNA: `docs/BRAND_DNA.md`.

## Tests

- Admin core: `node site/admin/core.test.js` (140/140)
- Backend harness: `backend/local_harness.mjs` (463/463)
