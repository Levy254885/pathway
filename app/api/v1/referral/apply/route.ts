import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { canAttribute, normalizeCode } from "@/services/referral";
import { json, readJson, sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const me = await currentUser(); if (!me) return json({ error: "UNAUTHENTICATED" }, 401);
  const b = await readJson(req); const code = normalizeCode(String(b?.code ?? "")); if (!code) return json({ error: "BAD_REQUEST" }, 400);
  const rc = await prisma.referralCode.findUnique({ where: { code } });
  const [attr, paid, refMember] = await Promise.all([prisma.referralAttribution.findUnique({ where: { refereeId: me.id } }), prisma.membership.findUnique({ where: { userId: me.id } }),
    rc ? prisma.membership.findUnique({ where: { userId: rc.userId } }) : null]);
  const r = canAttribute({ refereeId: me.id, referrerId: rc?.userId ?? null, referrerIsMember: !!refMember, refereeAlreadyAttributed: !!attr, refereeHasPaid: !!paid });
  if (!r.ok) return json({ error: "NOT_ELIGIBLE" }, 422);          // vague on purpose: do not reveal why
  try { await prisma.referralAttribution.create({ data: { refereeId: me.id, referrerId: rc!.userId } }); } catch (e: any) { if (e.code !== "P2002") throw e; }
  return json({ ok: true });
}
