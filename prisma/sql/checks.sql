-- Applied after the generated migration (Prisma cannot express CHECKs)
ALTER TABLE "Payment" ADD CONSTRAINT payment_amount_pos CHECK ("amountMinor" > 0);
ALTER TABLE "ReferralAttribution" ADD CONSTRAINT no_self_referral CHECK ("refereeId" <> "referrerId");
ALTER TABLE "ReferralReward" ADD CONSTRAINT reward_amount_fixed CHECK ("amountMinor" = 1000);
-- Audit log is append-only
CREATE RULE audit_no_update AS ON UPDATE TO "AuditLog" DO INSTEAD NOTHING;
CREATE RULE audit_no_delete AS ON DELETE TO "AuditLog" DO INSTEAD NOTHING;
