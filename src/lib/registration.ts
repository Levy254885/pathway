import { requiresGuardianConsent } from "./membership.ts";
export type AgeBand = "UNDER_13" | "AGE_13_17" | "ADULT";
export interface RegistrationInput { email: string; password: string; fullName: string; ageBand: AgeBand;
  guardianEmail?: string; acceptTerms: boolean; referralCode?: string; }

export function validateRegistration(i: RegistrationInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.email) || i.email.length > 254) e.email = "Enter a valid email.";
  if (i.fullName.trim().length < 2 || i.fullName.length > 100) e.fullName = "Enter your full name.";
  if (!["UNDER_13", "AGE_13_17", "ADULT"].includes(i.ageBand)) e.ageBand = "Select an age range.";
  if (!i.acceptTerms) e.acceptTerms = "You must accept the terms and privacy notice.";
  if (requiresGuardianConsent(i.ageBand)) {
    if (!i.guardianEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.guardianEmail)) e.guardianEmail = "A parent or guardian email is required.";
    else if (i.guardianEmail.toLowerCase() === i.email.toLowerCase()) e.guardianEmail = "Guardian email must differ from yours.";
  }
  return e;
}
// Minors stay unable to pay or take part until guardian consent is GRANTED via emailed token.
export function mayProceedToPayment(ageBand: AgeBand, consent: "NOT_REQUIRED" | "PENDING" | "GRANTED" | "REVOKED") {
  return requiresGuardianConsent(ageBand) ? consent === "GRANTED" : true;
}
