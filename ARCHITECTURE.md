# Architecture (Phase 1)
Modular monolith: Next.js + TypeScript, PostgreSQL + Prisma, server-side sessions
(hashed tokens, Argon2id), pg-boss jobs on Postgres (no Redis), S3-compatible private storage,
Paystack for payments. Single VPS or Railway/Render: roughly USD 10-25/month at 100 members.
Rules: membership changes only via server-verified payment; payouts disabled (PAYOUTS_ENABLED=false);
no wallet; referral single-level, one reward per payment (DB-enforced).
Needs legal confirmation: guardian-consent age threshold, minors' data handling, promotional rules.
Status: schema WRITTEN, not migrated or tested (no network/DB in this sandbox).
