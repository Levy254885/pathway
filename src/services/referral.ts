import { randomInt } from "node:crypto";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
export const generateReferralCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
export const normalizeCode = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
export function canAttribute(i: { refereeId: string; referrerId: string | null; referrerIsMember: boolean; refereeAlreadyAttributed: boolean; refereeHasPaid: boolean }): { ok: boolean; error?: string } {
  if (!i.referrerId) return { ok: false, error: "unknown code" };
  if (i.referrerId === i.refereeId) return { ok: false, error: "self-referral" };
  if (i.refereeAlreadyAttributed) return { ok: false, error: "already attributed (single referrer only)" };
  if (i.refereeHasPaid) return { ok: false, error: "attribution window closed" };
  if (!i.referrerIsMember) return { ok: false, error: "referrer is not an active member" };
  return { ok: true };
}
