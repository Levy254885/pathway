import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { canView } from "@/services/access";
import { json } from "@/lib/http";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, me = await currentUser(), r = await prisma.resource.findUnique({ where: { id } });
  const allowed = !!r && canView(me, { status: r.status, memberOnly: r.memberOnly, downloadable: r.downloadable, licenceConfirmed: r.licenceConfirmed });
  if (!r || !allowed) return json({ error: "NOT_FOUND" }, 404);          // same answer for missing and forbidden
  return json({ id: r.id, title: r.title, description: r.description, kind: r.kind, downloadable: r.downloadable }); // storageKey never returned
}
