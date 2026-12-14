import { grantGuardianConsent } from "@/services/auth";
import { deps } from "@/lib/deps";
import { json, readJson, sameOrigin } from "@/lib/http";
// Guardian opens an emailed link -> page POSTs the token here. Token is single-use and expires in 7 days.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const b = await readJson(req); if (!b?.token) return json({ error: "BAD_REQUEST" }, 400);
  const r = await grantGuardianConsent(deps, String(b.token));
  return r.ok ? json({ ok: true }) : json({ error: "INVALID_OR_EXPIRED" }, 400);
}
