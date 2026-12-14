import { test } from "node:test";
import assert from "node:assert/strict";
import { transitionReward, fraudFlags, type Ctx } from "../src/services/rewards.ts";
import { decideRefund } from "../src/services/refunds.ts";
import { reconcile } from "../src/services/reconcile.ts";
import { financeSummary } from "../src/services/finance.ts";

const base: Ctx = { actorId: "fin1", actorRoles: ["FINANCE_ADMIN"], referrerId: "u1", paymentSuccessful: true, flags: [], payoutsEnabled: false, holdElapsed: true };
test("reward lifecycle: pending -> eligible -> approved; cannot skip steps", () => {
  assert.deepEqual(transitionReward("PENDING", "mark_eligible", base), { ok: true, status: "ELIGIBLE" });
  assert.ok(!transitionReward("PENDING", "approve", base).ok);
  assert.deepEqual(transitionReward("ELIGIBLE", "approve", base), { ok: true, status: "APPROVED" });
});
test("eligibility needs verified payment and elapsed hold", () => {
  assert.ok(!transitionReward("PENDING", "mark_eligible", { ...base, paymentSuccessful: false }).ok);
  assert.ok(!transitionReward("PENDING", "mark_eligible", { ...base, holdElapsed: false }).ok);
});
test("approval: editors/admins refused, flagged rewards blocked, self-approval blocked", () => {
  assert.ok(!transitionReward("ELIGIBLE", "approve", { ...base, actorRoles: ["CONTENT_EDITOR"] }).ok);
  assert.ok(!transitionReward("ELIGIBLE", "approve", { ...base, actorRoles: ["ADMIN"] }).ok);
  assert.ok(!transitionReward("ELIGIBLE", "approve", { ...base, flags: ["shared_phone"] }).ok);
  assert.ok(!transitionReward("ELIGIBLE", "approve", { ...base, actorId: "u1" }).ok);
});
test("payouts stay disabled even for approved rewards", () => {
  const r = transitionReward("APPROVED", "mark_paid", base); assert.ok(!r.ok);
  assert.ok(transitionReward("APPROVED", "mark_paid", { ...base, payoutsEnabled: true }).ok);
});
test("final states cannot be reversed again", () => {
  assert.ok(!transitionReward("REVERSED", "reverse", base).ok);
  assert.ok(!transitionReward("PAID", "reject", base).ok);
});
test("fraud flags", () => {
  assert.deepEqual(fraudFlags({ referralsLast24h: 1, sharedGuardianEmail: false, sharedPhone: false, refereePaidWithinMinutesOfSignup: 30 }), []);
  assert.equal(fraudFlags({ referralsLast24h: 11, sharedGuardianEmail: true, sharedPhone: true, refereePaidWithinMinutesOfSignup: 0 }).length, 4);
});
test("refund: validates amount, handles rewards and membership", () => {
  const b = { paymentStatus: "SUCCESSFUL", paymentAmountMinor: 10000, alreadyRefundedMinor: 0, requestedMinor: 10000, reward: "APPROVED" as const };
  assert.deepEqual(decideRefund(b), { ok: true, newPaymentStatus: "REFUNDED", revokeMembership: true, rewardAction: "reverse" });
  assert.equal((decideRefund({ ...b, reward: "PAID" }) as any).rewardAction, "clawback_review");
  assert.ok(!decideRefund({ ...b, requestedMinor: 10001 }).ok);
  assert.ok(!decideRefund({ ...b, paymentStatus: "FAILED" }).ok);
  assert.ok(!decideRefund({ ...b, alreadyRefundedMinor: 10000 }).ok);
  assert.equal((decideRefund({ ...b, requestedMinor: 5000 }) as any).revokeMembership, false);
});
test("reconciliation finds each mismatch type", () => {
  const L = [{ reference: "a", amountMinor: 10000, currency: "KES", status: "SUCCESSFUL" }, { reference: "b", amountMinor: 10000, currency: "KES", status: "SUCCESSFUL" },
    { reference: "c", amountMinor: 10000, currency: "KES", status: "SUCCESSFUL" }];
  const P = [{ reference: "a", amountMinor: 10000, currency: "KES", status: "success" }, { reference: "b", amountMinor: 5000, currency: "KES", status: "success" },
    { reference: "d", amountMinor: 10000, currency: "KES", status: "success" }];
  const m = reconcile(L, P).map((x) => x.reference + ":" + x.issue).sort();
  assert.deepEqual(m, ["b:amount_mismatch", "c:missing_at_provider", "d:missing_locally"]);
});
test("finance: rewards are liabilities, not profit", () => {
  const s = financeSummary({ payments: [{ amountMinor: 10000, status: "SUCCESSFUL" }, { amountMinor: 10000, status: "SUCCESSFUL" }, { amountMinor: 10000, status: "FAILED" }],
    refundsMinor: 0, rewards: [{ amountMinor: 1000, status: "APPROVED" }, { amountMinor: 1000, status: "PENDING" }], processingFeesMinor: 600, expensesMinor: 2000, sponsorshipMinor: 0 });
  assert.equal(s.grossActivationMinor, 20000); assert.equal(s.approvedRewardLiabilityMinor, 1000);
  assert.equal(s.pendingRewardExposureMinor, 1000); assert.equal(s.netOperatingResultMinor, 20000 - 600 - 1000 - 2000);
});
