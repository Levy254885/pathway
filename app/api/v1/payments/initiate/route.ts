import { initiatePayment } from "@/services/payments";
import { authenticate } from "@/services/auth";
import { deps } from "@/lib/deps";
import { payDeps } from "@/lib/payDeps";
import { json, sameOrigin, COOKIE } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const raw = req.headers.get("cookie")?.match(new RegExp(`${COOKIE}=([^;]+)`))?.[1];
  const me = await authenticate(deps, raw); if (!me) return json({ error: "UNAUTHENTICATED" }, 401);
  const r = await initiatePayment(payDeps, me.userId); // no amount accepted from the client
  return r.ok ? json({ url: r.url }) : json({ error: r.code }, 409);
}
