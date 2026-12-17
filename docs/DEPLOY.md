# Deploy

## Kahan kya live hai

- Storefront + admin: Cloudflare Pages project `vaanijyam`
  (https://vaanijyam.pages.dev/, admin `/admin/`)
- Backend: Cloudflare Worker `vaanijyam-api` + D1 `vaanijyam-db`

## Admin ke do build

- `site/admin/` — production build, owner login wala. Launch /
  client handover par yahi deploy hoga.
- `demo-admin/` — bina-login sample-data build. Working phase me
  live /admin/ par yahi hai taaki ek click me panel dikhe.
  Asal data isse public nahi hota (backend connection hi nahi).

Dono build me fix hamesha ek jaise lagte hain.

## Env naam (value kabhi repo/chat me nahi)

Worker `vaanijyam-api` par:

- `CASHFREE_APP_ID` — plain var
- `CASHFREE_SECRET_KEY` — Worker secret
- `CASHFREE_ENV` — `sandbox` ya `production`
- Turnstile site key + secret (connect ke samay)

Cashfree webhook URL:
`https://vaanijyam-api.vaanijyam.workers.dev/api/webhooks/cashfree`

Poore connect steps aur rollback:
`docs/MASTER_STATE_2026-12-18.md`.
