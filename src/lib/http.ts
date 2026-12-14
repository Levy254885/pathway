import { NextResponse } from "next/server";
export const COOKIE = "pw_session";
export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });
export const ip = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
// Reject cross-site form posts: Origin must match APP_URL (CSRF defence with SameSite=Lax).
export function sameOrigin(req: Request) { const o = req.headers.get("origin"); return !o || o === process.env.APP_URL; }
export async function readJson(req: Request, maxBytes = 10_000) {
  const t = await req.text(); if (t.length > maxBytes) return null;
  try { return JSON.parse(t); } catch { return null; }
}
export const sessionCookie = (token: string, maxAgeS: number) =>
  `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAgeS}`;
