# Admin guide (rules implemented, screens not built)
Roles: SUPER_ADMIN, ADMIN, FINANCE_ADMIN, CONTENT_EDITOR, OPPORTUNITY_VERIFIER, CHALLENGE_JUDGE, MODERATOR, SUPPORT (see src/lib/rbac.ts).
Opportunities: editor submits -> a different verifier checks the official source and approves -> admin publishes. Re-verify when marked stale (30 days).
Rewards: finance admin approves ELIGIBLE rewards that have no fraud flags; payouts are disabled. Payments are never edited by hand; use refund and reconciliation tools.
