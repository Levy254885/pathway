export type NoteType = "security" | "payment_receipt" | "membership" | "opportunity_digest" | "deadline_reminder" | "challenge" | "announcement";
const TRANSACTIONAL: NoteType[] = ["security", "payment_receipt", "membership"];
export interface NoteCtx { type: NoteType; emailConsent: boolean; prefOptIn: boolean; guardianConsentOk: boolean; sentLast24h: number; sentLast7d: number }
// Transactional mail always allowed. Everything else needs consent + preference + guardian consent for minors, and is rate-capped.
export function shouldSend(c: NoteCtx): { send: boolean; reason?: string } {
  if (TRANSACTIONAL.includes(c.type)) return { send: true };
  if (!c.guardianConsentOk) return { send: false, reason: "guardian consent missing" };
  if (!c.emailConsent || !c.prefOptIn) return { send: false, reason: "no opt-in" };
  if (c.sentLast24h >= 1) return { send: false, reason: "daily cap" };
  if (c.sentLast7d >= 3) return { send: false, reason: "weekly cap" };
  return { send: true };
}
export const deadlineReminderDays = [7, 1];
export const reminderDue = (deadline: Date, now: Date) => deadlineReminderDays.includes(Math.ceil((deadline.getTime() - now.getTime()) / 864e5));
