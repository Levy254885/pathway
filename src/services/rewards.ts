import { canApproveReward } from "../lib/rbac.ts";
export type RewardStatus = "PENDING" | "ELIGIBLE" | "APPROVED" | "PAID" | "REVERSED" | "REJECTED";
export type RewardAction = "mark_eligible" | "approve" | "reject" | "mark_paid" | "reverse";

export interface FraudInput { referralsLast24h: number; sharedGuardianEmail: boolean; sharedPhone: boolean; refereePaidWithinMinutesOfSignup: number }
export function fraudFlags(f: FraudInput): string[] {
  const out: string[] = [];
  if (f.referralsLast24h > 10) out.push("burst_of_referrals");
  if (f.sharedGuardianEmail) out.push("shared_guardian_email");
  if (f.sharedPhone) out.push("shared_phone");
  if (f.refereePaidWithinMinutesOfSignup < 1) out.push("instant_payment_after_signup");
  return out;
}
export interface Ctx { actorId?: string; actorRoles?: string[]; referrerId: string; paymentSuccessful: boolean; flags: string[]; payoutsEnabled: boolean; holdElapsed: boolean }

// Returns the new status, or an error string. Money-adjacent: every transition is explicit.
export function transitionReward(cur: RewardStatus, action: RewardAction, c: Ctx): { ok: true; status: RewardStatus } | { ok: false; error: string } {
  const no = (error: string) => ({ ok: false as const, error });
  const yes = (status: RewardStatus) => ({ ok: true as const, status });
  switch (action) {
    case "mark_eligible":
      if (cur !== "PENDING") return no("only PENDING can become ELIGIBLE");
      if (!c.paymentSuccessful) return no("payment not verified");
      if (!c.holdElapsed) return no("refund hold period not elapsed");
      return yes("ELIGIBLE");
    case "approve":
      if (cur !== "ELIGIBLE") return no("only ELIGIBLE can be approved");
      if (!c.actorId || !c.actorRoles || !canApproveReward(c.actorRoles, c.actorId, c.referrerId)) return no("not permitted");
      if (c.flags.length) return no("fraud flags need review: " + c.flags.join(","));
      return yes("APPROVED");
    case "reject":
      if (cur === "PAID" || cur === "REVERSED" || cur === "REJECTED") return no("already final");
      if (!c.actorRoles || !(c.actorRoles.includes("FINANCE_ADMIN") || c.actorRoles.includes("SUPER_ADMIN"))) return no("not permitted");
      return yes("REJECTED");
    case "mark_paid":
      if (!c.payoutsEnabled) return no("payouts are disabled pending legal and provider confirmation");
      if (cur !== "APPROVED") return no("only APPROVED can be paid");
      return yes("PAID");
    case "reverse":
      if (cur === "REVERSED" || cur === "REJECTED") return no("already final");
      return yes("REVERSED");
  }
}
