import { newToken, hashToken, isExpired } from "../lib/tokens.ts";
import { hashPassword, validatePasswordStrength } from "../lib/password.ts";
export interface ResetRepo {
  findUserIdByEmail(email: string): Promise<string | null>;
  saveResetToken(userId: string, tokenHash: string, expires: Date): Promise<void>;
  findResetToken(tokenHash: string): Promise<{ userId: string; expires: Date; usedAt: Date | null } | null>;
  // ONE transaction: set password, mark token used, revoke every session of the user.
  completeReset(tokenHash: string, userId: string, passwordHash: string): Promise<boolean>;
}
export const RESET_TTL_MS = 60 * 60_000;
export async function requestReset(r: ResetRepo, send: (email: string, raw: string) => Promise<void>, email: string, now = new Date()) {
  const id = await r.findUserIdByEmail(email.trim().toLowerCase());
  if (id) { const raw = newToken(); await r.saveResetToken(id, hashToken(raw), new Date(now.getTime() + RESET_TTL_MS)); await send(email, raw); }
  return { ok: true as const };                                   // identical response either way
}
export async function resetPassword(r: ResetRepo, raw: string, newPassword: string, now = new Date()) {
  const weak = validatePasswordStrength(newPassword); if (weak) return { ok: false as const, error: weak };
  const t = await r.findResetToken(hashToken(raw));
  if (!t || t.usedAt || isExpired(t.expires, now)) return { ok: false as const, error: "invalid or expired link" };
  return (await r.completeReset(hashToken(raw), t.userId, await hashPassword(newPassword))) ? { ok: true as const } : { ok: false as const, error: "invalid or expired link" };
}
