# BLEUSIM API on a VPS

The website (www.bleusim.com) is static and stays on Hostinger web hosting. The API (checkout, accounts,
credits, eSIM delivery) needs a server with a database: a small VPS (e.g. Hostinger KVM 1, Ubuntu 24.04).

## One-time setup
1. Create the VPS (Ubuntu 24.04) and note its IP address.
2. DNS (Hostinger → Domains → bleusim.com → DNS): add `A  api  <VPS IP>`.
3. On the VPS: install Docker (`curl -fsSL https://get.docker.com | sh`), then get this repository onto it
   (git clone of the private repo with a deploy key, or copy it).
4. `cd deploy/vps && cp .env.example .env`, fill in `.env` (see comments), then `docker compose up -d --build`.
5. First time only, load the catalog: `docker compose exec api pnpm --filter @bleusim/database seed`
   (sandbox fixture until the supplier catalog exists).
6. Check: `curl https://api.bleusim.com/health` → `{"ok":true}`.

## Updating
`git pull && docker compose up -d --build` (migrations run automatically when the API starts).

## Backups
`docker compose exec db pg_dump -U bleusim bleusim | gzip > backup-$(date +%F).sql.gz`, daily, kept off the server.
Keep a copy of `ESIM_ENC_KEY`: without it, stored eSIM activation codes can't be read.

## Then
- App builds use `https://api.bleusim.com` (apps/mobile/eas.json).
- Website: rebuild with `NEXT_PUBLIC_API_URL=https://api.bleusim.com` so checkout on the site works too.
- Stripe: add the webhook endpoint `https://api.bleusim.com/v1/webhooks/stripe` (events: payment_intent.succeeded,
  payment_intent.payment_failed) and put its signing secret in `STRIPE_WEBHOOK_SECRET`.
