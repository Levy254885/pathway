import { randomBytes, createHash } from "node:crypto";
// Raw token goes to the user (cookie/email); only the SHA-256 hash is stored.
export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
export const GUARDIAN_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export function isExpired(expiresAt: Date, now = new Date()) { return expiresAt.getTime() <= now.getTime(); }
export function sessionIsValid(s: { expiresAt: Date; revokedAt: Date | null }, now = new Date()) {
  return !s.revokedAt && !isExpired(s.expiresAt, now);
}
