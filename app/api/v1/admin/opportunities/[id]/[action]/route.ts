import { prisma } from "@/db/prismaRepo";
import { writeAudit } from "@/db/audit";
import { currentUser } from "@/lib/session";
import { transitionOpportunity, type OppAction } from "@/services/opportunities";
import { json, sameOrigin } from "@/lib/http";
const ACTIONS = ["submit", "approve", "reject", "publish", "expire", "archive", "reverify"];
export async function POST(req: Request, { params }: { params: Promise<{ id: string; action: string }> }) {
  const { id, action } = await params;
  if (!sameOrigin(req) || !ACTIONS.includes(action)) return json({ error: "FORBIDDEN" }, 403);
  const me = await currentUser(); if (!me) return json({ error: "UNAUTHENTICATED" }, 401);
  return prisma.$transaction(async (tx) => {
    const o = await tx.opportunity.findUnique({ where: { id } }); if (!o) return json({ error: "NOT_FOUND" }, 404);
    const r = transitionOpportunity(o as any, action as OppAction, { id: me.id, roles: me.roles });
    if (!r.ok) return json({ error: r.error }, 403);
    await tx.opportunity.update({ where: { id }, data: { status: r.status, ...(r.verifiedBy ? { verifiedBy: r.verifiedBy, lastVerifiedAt: r.lastVerifiedAt } : {}), ...(r.status === "PUBLISHED" ? { publishedAt: new Date() } : {}) } });
    await writeAudit(tx, { actorId: me.id, action: `opportunity.${action}`, entity: "Opportunity", entityId: id, meta: { from: o.status, to: r.status } });
    return json({ status: r.status });
  });
}
