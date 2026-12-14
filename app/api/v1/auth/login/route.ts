import { login } from "@/services/auth";
import { deps } from "@/lib/deps";
import { SESSION_TTL_MS } from "@/lib/tokens";
import { json, readJson, sameOrigin, ip, sessionCookie } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const b = await readJson(req); if (!b) return json({ error: "BAD_REQUEST" }, 400);
  const r = await login(deps, String(b.email ?? ""), String(b.password ?? ""), ip(req), req.headers.get("user-agent") ?? undefined);
  if (!r.ok) return json({ error: r.code }, r.code === "RATE_LIMITED" ? 429 : 401);
  const res = json({ ok: true });
  res.headers.set("Set-Cookie", sessionCookie(r.token, SESSION_TTL_MS / 1000));
  return res;
}
