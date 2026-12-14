export interface FinInput { payments: { amountMinor: number; status: string }[]; refundsMinor: number;
  rewards: { amountMinor: number; status: string }[]; processingFeesMinor: number; expensesMinor: number; sponsorshipMinor: number }
// Customer-owed rewards are liabilities, never profit. Fees/expenses are supplied by finance (not guessed).
export function financeSummary(f: FinInput) {
  const sum = (xs: { amountMinor: number }[]) => xs.reduce((a, x) => a + x.amountMinor, 0);
  const gross = sum(f.payments.filter((p) => p.status === "SUCCESSFUL" || p.status === "REFUNDED"));
  const liab = (s: string[]) => sum(f.rewards.filter((r) => s.includes(r.status)));
  const approvedLiability = liab(["APPROVED"]), pendingLiability = liab(["PENDING", "ELIGIBLE"]);
  const net = gross - f.refundsMinor - f.processingFeesMinor - approvedLiability - f.expensesMinor + f.sponsorshipMinor;
  return { grossActivationMinor: gross, refundsMinor: f.refundsMinor, processingFeesMinor: f.processingFeesMinor,
    approvedRewardLiabilityMinor: approvedLiability, pendingRewardExposureMinor: pendingLiability,
    sponsorshipMinor: f.sponsorshipMinor, expensesMinor: f.expensesMinor, netOperatingResultMinor: net };
}
