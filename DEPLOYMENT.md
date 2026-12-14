# Deployment (draft, untested)
Hosting option A (cheapest): one VPS (2 GB RAM) + managed or local PostgreSQL, Caddy for HTTPS, systemd or Docker for the app.
Option B: Railway/Render for app and Postgres. Object storage: Cloudflare R2 (private bucket). Email: any transactional provider.
Environments: dev, staging, production each with their own database, Paystack keys (test keys outside production) and secrets.
Steps: set env vars from .env.example -> `npx prisma migrate deploy` -> run checks.sql and prisma/sql/fks.sql once -> `npm run db:seed` -> `npm run build && npm start`
-> point Paystack webhook to https://DOMAIN/api/v1/payments/webhook -> check /api/health.
Migrations: take a backup first; apply to staging; apply to production in a quiet hour. Rollback: restore the backup (additive migrations preferred).
Backups: daily `pg_dump` to private storage, keep 14 days; test a restore monthly. Restore: create empty DB, `pg_restore`, run the app against it.
Rough monthly cost (estimates, not quotes): 100 members about USD 10-25; 1,000 about USD 25-60; 10,000 about USD 100-300 (bigger DB, email volume, monitoring). Paystack fees are per transaction and excluded.
