export interface Challenge { startsAt: Date; endsAt: Date; memberOnly: boolean; budgetMinor: number; rewardMinor: number; maxWinners: number; minAge?: number; maxAge?: number }
export interface Student { id: string; isMember: boolean; suspended: boolean; ageBand: "UNDER_13" | "AGE_13_17" | "ADULT"; consentOk: boolean }
const AGE = { UNDER_13: [0, 12], AGE_13_17: [13, 17], ADULT: [18, 120] } as const;
export function canSubmit(c: Challenge, s: Student, alreadySubmitted: boolean, now = new Date()): { ok: true } | { ok: false; error: string } {
  if (s.suspended) return { ok: false, error: "account suspended" };
  if (now < c.startsAt || now > c.endsAt) return { ok: false, error: "challenge is not open" };
  if (c.memberOnly && !s.isMember) return { ok: false, error: "members only" };
  if (!s.consentOk) return { ok: false, error: "guardian consent required" };
  const [lo, hi] = AGE[s.ageBand]; if (hi < (c.minAge ?? 0) || lo > (c.maxAge ?? 120)) return { ok: false, error: "not eligible by age" };
  if (alreadySubmitted) return { ok: false, error: "duplicate submission" };
  return { ok: true };
}
export interface LedgerEntry { amountMinor: number; status: "RESERVED" | "APPROVED" | "PAID" | "CANCELLED" }
// Rewards are NON-CASH records; marking payable is blocked unless payouts are enabled AND budget holds.
export function canApproveChallengeReward(c: Challenge, ledger: LedgerEntry[], approvedWinners: number, payoutsEnabled: boolean): { ok: boolean; error?: string } {
  const committed = ledger.filter((l) => l.status !== "CANCELLED").reduce((a, l) => a + l.amountMinor, 0);
  if (approvedWinners >= c.maxWinners) return { ok: false, error: "max winners reached" };
  if (committed + c.rewardMinor > c.budgetMinor) return { ok: false, error: "challenge budget exceeded" };
  if (!payoutsEnabled) return { ok: true, error: "recorded as non-withdrawable (payouts disabled)" };
  return { ok: true };
}
export const budgetReport = (c: Challenge, ledger: LedgerEntry[]) => { const s = (st: string[]) => ledger.filter((l) => st.includes(l.status)).reduce((a, l) => a + l.amountMinor, 0);
  return { budgetMinor: c.budgetMinor, reserved: s(["RESERVED"]), approved: s(["APPROVED"]), paid: s(["PAID"]), remaining: c.budgetMinor - s(["RESERVED", "APPROVED", "PAID"]) }; };
