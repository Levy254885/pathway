// Pure rules, unit-testable. The ONLY path to activation is activateFromVerifiedPayment (Phase 3).
export const ACTIVATION_AMOUNT_MINOR = 10000; // KES 100
export const ACTIVATION_CURRENCY = "KES";

export function isQualifyingPayment(p: { amountMinor: number; currency: string; status: string }) {
  return p.status === "success" && p.amountMinor === ACTIVATION_AMOUNT_MINOR && p.currency === ACTIVATION_CURRENCY;
}

export function requiresGuardianConsent(ageBand: "UNDER_13" | "AGE_13_17" | "ADULT") {
  return ageBand !== "ADULT"; // exact Kenya DPA age threshold needs legal confirmation
}
