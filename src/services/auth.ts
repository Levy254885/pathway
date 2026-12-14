import { hashPassword, verifyPassword, validatePasswordStrength } from "../lib/password.ts";
import { newToken, hashToken, SESSION_TTL_MS, GUARDIAN_TOKEN_TTL_MS, sessionIsValid, isExpired } from "../lib/tokens.ts";
import { validateRegistration, type RegistrationInput } from "../lib/registration.ts";
import { requiresGuardianConsent } from "../lib/membership.ts";
import { createThrottle } from "../lib/throttle.ts";

export interface Repo {
  findUserByEmail(email: string): Promise<{ id: string; passwordHash: string; status: string } | null>;
  createUser(d: { email: string; passwordHash: string; fullName: string; ageBand: string;
    guardian?: { email: string; tokenHash: string; tokenExpires: Date } }): Promise<{ id: string }>;
  createSession(d: { userId: string; tokenHash: string; expiresAt: Date; userAgent?: string }): Promise<void>;
  findSession(tokenHash: string): Promise<{ userId: string; expiresAt: Date; revokedAt: Date | null } | null>;
  revokeSession(tokenHash: string): Promise<void>;
  findGuardianByTokenHash(h: string): Promise<{ id: string; status: string; tokenExpires: Date } | null>;
  grantGuardian(id: string): Promise<void>;
}
export interface Deps { repo: Repo; sendGuardianEmail(to: string, rawToken: string): Promise<void>; now?: () => Date; }

const loginThrottle = createThrottle(5, 15 * 60_000);
let dummy: string | undefined; // equalises timing for unknown emails

export async function register(d: Deps, i: RegistrationInput) {
  const errors = validateRegistration(i);
  const pw = validatePasswordStrength(i.password); if (pw) errors.password = pw;
  if (Object.keys(errors).length) return { ok: false as const, errors };
  const email = i.email.trim().toLowerCase();
  // Same response whether or not the email exists (no account enumeration).
  if (await d.repo.findUserByEmail(email)) return { ok: true as const };
  const raw = requiresGuardianConsent(i.ageBand) ? newToken() : null;
  const now = (d.now ?? (() => new Date()))();
  await d.repo.createUser({ email, passwordHash: await hashPassword(i.password), fullName: i.fullName.trim(), ageBand: i.ageBand,
    guardian: raw ? { email: i.guardianEmail!.trim().toLowerCase(), tokenHash: hashToken(raw),
      tokenExpires: new Date(now.getTime() + GUARDIAN_TOKEN_TTL_MS) } : undefined });
  if (raw) await d.sendGuardianEmail(i.guardianEmail!, raw);
  return { ok: true as const };
}

export async function login(d: Deps, email: string, password: string, ip: string, userAgent?: string) {
  const key = `${ip}|${email.toLowerCase()}`;
  if (!loginThrottle.allow(key)) return { ok: false as const, code: "RATE_LIMITED" as const };
  const user = await d.repo.findUserByEmail(email.trim().toLowerCase());
  dummy ??= await hashPassword("dummy-password-1");
  const valid = await verifyPassword(password, user?.passwordHash ?? dummy);
  if (!user || !valid || user.status === "SUSPENDED") return { ok: false as const, code: "INVALID_CREDENTIALS" as const };
  const token = newToken();
  const now = (d.now ?? (() => new Date()))();
  await d.repo.createSession({ userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(now.getTime() + SESSION_TTL_MS), userAgent });
  return { ok: true as const, token, userId: user.id };
}

export async function authenticate(d: Deps, rawToken: string | undefined) {
  if (!rawToken) return null;
  const s = await d.repo.findSession(hashToken(rawToken));
  return s && sessionIsValid(s, (d.now ?? (() => new Date()))()) ? { userId: s.userId } : null;
}
export const logout = (d: Deps, raw: string) => d.repo.revokeSession(hashToken(raw));

export async function grantGuardianConsent(d: Deps, rawToken: string) {
  const g = await d.repo.findGuardianByTokenHash(hashToken(rawToken));
  if (!g || g.status !== "PENDING" || isExpired(g.tokenExpires, (d.now ?? (() => new Date()))())) return { ok: false as const };
  await d.repo.grantGuardian(g.id); // single use: status leaves PENDING
  return { ok: true as const };
}
