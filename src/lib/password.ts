import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
// scrypt (memory-hard, built in). Format: scrypt$N$r$p$salt$hash
const N = 32768, R = 8, P = 1, KEYLEN = 64;
const derive = (pw: string, salt: Buffer, n = N, r = R, p = P) =>
  new Promise<Buffer>((res, rej) =>
    scrypt(pw.normalize("NFKC"), salt, KEYLEN, { N: n, r, p, maxmem: 128 * n * r * 2 }, (e, k) => (e ? rej(e) : res(k))));

export function validatePasswordStrength(pw: string): string | null {
  if (pw.length < 10) return "Password must be at least 10 characters.";
  if (pw.length > 128) return "Password is too long.";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Use letters and numbers.";
  return null;
}
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const h = await derive(pw, salt);
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${h.toString("base64")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [alg, n, r, p, s, h] = stored.split("$");
  if (alg !== "scrypt" || !h) return false;
  const expected = Buffer.from(h, "base64");
  const actual = await derive(pw, Buffer.from(s, "base64"), +n, +r, +p);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
