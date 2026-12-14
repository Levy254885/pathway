# Pathway (working name)
Student opportunity, learning and innovation platform. Kenya first.

## Status (honest)
- TESTED (unit, 51 passing; also uploads, resource access, challenge budgets, community safety, referral attribution, `npm test` equivalent via node --test): passwords, sessions, RBAC, registration and guardian-consent rules,
  auth service, payment settlement rules, webhook signature and replay handling, reward state machine, refunds,
  reconciliation, finance summary, opportunity workflow and age eligibility, audit hash chain, password reset.
- WRITTEN, NOT RUN: Prisma schema and repos, Next.js routes, Paystack client, security headers. Needs `npm install` and a database.
- NOT STARTED: Knowledge Vault screens and file download streaming, Skills Academy, Innovation Arena screens, community UI, showcase, summit, student dashboard widgets, email provider, object storage and scanning, background jobs, e2e/load tests.
  email provider, file storage and upload scanning, analytics, notification jobs, CI, e2e/load tests.
- Homepage preview exists as a design artifact only (not yet in the Next.js app).

## Setup
1. Node 22+, PostgreSQL 15+. `cp .env.example .env` and fill in values (never commit `.env`).
2. `npm install && npx prisma migrate dev && psql "$DATABASE_URL" -f prisma/sql/checks.sql`
3. `npm run db:seed`, then `npm run dev`.
4. Tests: `node --experimental-strip-types --test tests/*.test.ts`
