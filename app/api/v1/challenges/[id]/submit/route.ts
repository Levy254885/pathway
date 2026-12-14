import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { canSubmit } from "@/services/challenges";
import { createThrottle } from "@/lib/throttle";
import { json, readJson, sameOrigin } from "@/lib/http";
const limiter = createThrottle(5, 60_000);
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const { id } = await params, me = await currentUser(); if (!me) return json({ error: "UNAUTHENTICATED" }, 401);
  if (!limiter.allow(me.id)) return json({ error: "RATE_LIMITED" }, 429);
  const b = await readJson(req, 20_000); const body = String(b?.body ?? "").trim(); if (!body || body.length > 10_000) return json({ error: "VALIDATION" }, 422);
  const c = await prisma.challenge.findUnique({ where: { id } }); if (!c) return json({ error: "NOT_FOUND" }, 404);
  const dup = await prisma.challengeSubmission.findUnique({ where: { challengeId_userId: { challengeId: id, userId: me.id } } });
  const r = canSubmit(c as any, { id: me.id, isMember: me.isMember, suspended: false, ageBand: me.ageBand, consentOk: me.consentOk }, !!dup);
  if (!r.ok) return json({ error: r.error }, 403);
  try { await prisma.challengeSubmission.create({ data: { challengeId: id, userId: me.id, body } }); } catch (e: any) { if (e.code === "P2002") return json({ error: "duplicate submission" }, 409); throw e; }
  return json({ ok: true }, 201);
}
