import { register } from "@/services/auth";
import { deps } from "@/lib/deps";
import { json, readJson, sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const b = await readJson(req); if (!b) return json({ error: "BAD_REQUEST" }, 400);
  const r = await register(deps, { email: String(b.email ?? ""), password: String(b.password ?? ""), fullName: String(b.fullName ?? ""),
    ageBand: b.ageBand, guardianEmail: b.guardianEmail ? String(b.guardianEmail) : undefined, acceptTerms: b.acceptTerms === true });
  return r.ok ? json({ ok: true }, 201) : json({ error: "VALIDATION", fields: r.errors }, 422);
}
