import { isQualifyingPayment, ACTIVATION_AMOUNT_MINOR, ACTIVATION_CURRENCY } from "../lib/membership.ts";
export interface Verification { status: string; amountMinor: number; currency: string; reference: string; providerId?: string }
export interface PaymentRow { id: string; userId: string; reference: string; status: string; amountMinor: number; currency: string }
export type Decision =
  | { kind: "noop"; why: string }
  | { kind: "mark"; status: "FAILED" | "ABANDONED" | "PENDING" }
  | { kind: "review"; why: string }
  | { kind: "activate"; rewardFor: string | null };

// Pure rule: given what OUR server verified with the provider, decide what to write. Never uses webhook body claims.
export function decideSettlement(p: PaymentRow, v: Verification, hasMembership: boolean,
  referrerId: string | null, referrerIsActiveMember: boolean): Decision {
  if (p.status === "SUCCESSFUL") return { kind: "noop", why: "already settled" };
  if (v.reference !== p.reference) return { kind: "review", why: "reference mismatch" };
  if (v.status === "failed") return { kind: "mark", status: "FAILED" };
  if (v.status === "abandoned") return { kind: "mark", status: "ABANDONED" };
  if (v.status !== "success") return { kind: "mark", status: "PENDING" };
  if (!isQualifyingPayment({ amountMinor: v.amountMinor, currency: v.currency, status: v.status }) ||
      p.amountMinor !== ACTIVATION_AMOUNT_MINOR || p.currency !== ACTIVATION_CURRENCY)
    return { kind: "review", why: "amount or currency mismatch" };
  if (hasMembership) return { kind: "review", why: "duplicate payment for an active member; consider refund" };
  const eligible = referrerId && referrerId !== p.userId && referrerIsActiveMember;
  return { kind: "activate", rewardFor: eligible ? referrerId : null };
}
