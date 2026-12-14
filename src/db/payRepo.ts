import { prisma } from "./prismaRepo.ts";
import type { PayRepo } from "../services/payments.ts";

export const payRepo: PayRepo = {
  async getUserForPayment(userId) {
    const u = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true, guardianConsent: true, membership: true } });
    if (!u?.profile) return null;
    return { email: u.email, ageBand: u.profile.ageBand as any, status: u.status, hasMembership: !!u.membership,
      consent: (u.guardianConsent?.status ?? "NOT_REQUIRED") as any };
  },
  async createPayment(d) { await prisma.payment.create({ data: d }); },
  findPaymentByReference: (reference) => prisma.payment.findUnique({ where: { reference } }) as any,
  async recordEvent(providerEventId, type, payloadHash, paymentId) {
    try { await prisma.paymentEvent.create({ data: { providerEventId, type, payloadHash, paymentId } }); return true; }
    catch (e: any) { if (e.code === "P2002") return false; throw e; } // unique violation = replay
  },
  // Row lock + single transaction: concurrent webhook and return-page verifications cannot double-activate.
  settle: (paymentId, decide) => prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE id = ${paymentId}::uuid FOR UPDATE`;
    const payment = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const attr = await tx.referralAttribution.findUnique({ where: { refereeId: payment.userId } });
    const refMember = attr ? !!(await tx.membership.findUnique({ where: { userId: attr.referrerId } })) : false;
    const d = decide({ payment: payment as any, hasMembership: !!(await tx.membership.findUnique({ where: { userId: payment.userId } })),
      referrerId: attr?.referrerId ?? null, referrerActive: refMember });
    if (d.kind === "mark") await tx.payment.update({ where: { id: paymentId }, data: { status: d.status } });
    if (d.kind === "review") await tx.payment.update({ where: { id: paymentId }, data: { status: "UNDER_REVIEW" } });
    if (d.kind === "activate") {
      const plan = await tx.membershipPlan.findUniqueOrThrow({ where: { code: "LIFETIME_100" } });
      await tx.payment.update({ where: { id: paymentId }, data: { status: "SUCCESSFUL", verifiedAt: new Date() } });
      await tx.membership.create({ data: { userId: payment.userId, planId: plan.id, paymentId, activatedAt: new Date() } });
      await tx.user.update({ where: { id: payment.userId }, data: { status: "ACTIVE" } });
      if (d.rewardFor) await tx.referralReward.create({ data: { paymentId, referrerId: d.rewardFor, status: "PENDING" } }); // admin approves later
    }
    return d;
  }),
};
