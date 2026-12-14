import { logout } from "@/services/auth";
import { deps } from "@/lib/deps";
import { json, sameOrigin, COOKIE, sessionCookie } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const raw = req.headers.get("cookie")?.match(new RegExp(`${COOKIE}=([^;]+)`))?.[1];
  if (raw) await logout(deps, raw);
  const res = json({ ok: true }); res.headers.set("Set-Cookie", sessionCookie("", 0)); return res;
}
