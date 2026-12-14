# Database
PostgreSQL via Prisma (prisma/schema.prisma). Key constraints: unique payment reference and provider event id, one membership per user, one reward per payment,
one referrer per referee, no self-referral and positive amounts (checks.sql), one challenge submission per student, append-only audit log.
Not yet produced: ER diagram (generate with `npx prisma-erd-generator` after install), retention schedule, indexes review under real load.
