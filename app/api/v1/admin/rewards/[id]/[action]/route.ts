import { prisma } from "@/db/prismaRepo";
import { writeAudit } from "@/db/audit";
import { currentUser } from "@/lib/session";
import { transitionReward, fraudFlags, type RewardAction } from "@/services/rewards";
import { json, sameOrigin } from "@/lib/http";
const ACTIONS = ["mark_eligible", "approve", "reject", "mark_paid", "reverse"];
export async function POST(req: Request, { params }: { params: Promise<{ id: string; action: string }> }) {
  const { id, action } = await params;
  if (!sameOrigin(req) || !ACTIONS.includes(action)) return json({ error: "FORBIDDEN" }, 403);
  const me = await currentUser(); if (!me) return json({ error: "UNAUTHENTICATED" }, 401);
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "ReferralReward" WHERE id = ${id}::uuid FOR UPDATE`;
    const rw = await tx.referralReward.findUnique({ where: { id }, include: { payment: true } }); if (!rw) return json({ error: "NOT_FOUND" }, 404);
    const since = new Date(Date.now() - 864e5);
    const [recent, refGuardian, referrerGuardian] = await Promise.all([
      tx.referralReward.count({ where: { referrerId: rw.referrerId, updatedAt: { gte: since } } }),
      tx.guardianConsent.findUnique({ where: { userId: rw.payment.userId } }), tx.guardianConsent.findUnique({ where: { userId: rw.referrerId } })]);
    const minutes = rw.payment.verifiedAt ? (rw.payment.verifiedAt.getTime() - rw.payment.createdAt.getTime()) / 60000 : 999;
    const flags = fraudFlags({ referralsLast24h: recent, sharedGuardianEmail: !!refGuardian && !!referrerGuardian && refGuardian.guardianEmail === referrerGuardian.guardianEmail, sharedPhone: false, refereePaidWithinMinutesOfSignup: minutes });
    const r = transitionReward(rw.status as any, action as RewardAction, { actorId: me.id, actorRoles: me.roles, referrerId: rw.referrerId, paymentSuccessful: rw.payment.status === "SUCCESSFUL",
      flags, payoutsEnabled: process.env.PAYOUTS_ENABLED === "true", holdElapsed: !!rw.payment.verifiedAt && Date.now() - rw.payment.verifiedAt.getTime() > 7 * 864e5 });
    if (!r.ok) return json({ error: r.error }, 403);
    await tx.referralReward.update({ where: { id }, data: { status: r.status, reviewedBy: me.id } });
    await writeAudit(tx, { actorId: me.id, action: `reward.${action}`, entity: "ReferralReward", entityId: id, meta: { from: rw.status, to: r.status } });
    return json({ status: r.status });
  });
}
