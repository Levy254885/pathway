import type { RewardStatus } from "./rewards.ts";
export interface RefundInput { paymentStatus: string; paymentAmountMinor: number; alreadyRefundedMinor: number; requestedMinor: number; reward: RewardStatus | null }
export type RefundDecision = { ok: true; newPaymentStatus: "REFUNDED"; revokeMembership: boolean; rewardAction: "reverse" | "clawback_review" | "none" } | { ok: false; error: string };

// Policy assumption (needs the published refund terms): a full refund ends the membership.
export function decideRefund(i: RefundInput): RefundDecision {
  if (i.paymentStatus !== "SUCCESSFUL") return { ok: false, error: "only successful payments can be refunded" };
  if (i.requestedMinor <= 0) return { ok: false, error: "invalid amount" };
  if (i.alreadyRefundedMinor + i.requestedMinor > i.paymentAmountMinor) return { ok: false, error: "exceeds paid amount" };
  const full = i.alreadyRefundedMinor + i.requestedMinor === i.paymentAmountMinor;
  const rewardAction = !full || !i.reward || i.reward === "REVERSED" || i.reward === "REJECTED" ? "none" : i.reward === "PAID" ? "clawback_review" : "reverse";
  return { ok: true, newPaymentStatus: "REFUNDED", revokeMembership: full, rewardAction };
}
