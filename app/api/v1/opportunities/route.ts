import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { eligibleFor, showsVerifiedBadge, dueForExpiry } from "@/services/opportunities";
export async function GET(req: Request) {
  const page = Math.max(1, Number(new URL(req.url).searchParams.get("page") ?? 1)), size = 20, me = await currentUser();
  const rows = await prisma.opportunity.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ deadline: "asc" }], take: 200 });
  const now = new Date();
  const visible = rows.filter((o) => !dueForExpiry(o as any, now) && (!me || eligibleFor(o as any, { ageBand: me.ageBand, country: me.country, educationLevel: me.educationLevel })));
  return Response.json({ page, items: visible.slice((page - 1) * size, page * size).map((o) => ({ id: o.id, title: o.title, organiser: o.organiser, category: o.category, deadline: o.deadline, applicationUrl: o.applicationUrl,
    sourceUrl: o.sourceUrl, cost: o.costNote, sponsored: o.sponsored, verified: showsVerifiedBadge(o as any), lastVerifiedAt: o.lastVerifiedAt, minAge: o.minAge, maxAge: o.maxAge })) });
}
