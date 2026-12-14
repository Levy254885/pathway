import { prisma } from "@/db/prismaRepo";
import { writeAudit } from "@/db/audit";
import { currentUser } from "@/lib/session";
import { can } from "@/lib/rbac";
import { json, readJson, sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const me = await currentUser(); if (!me || !can(me.roles, "opportunity.write")) return json({ error: "FORBIDDEN" }, 403);
  const b = await readJson(req, 20_000); if (!b) return json({ error: "BAD_REQUEST" }, 400);
  const need = ["title", "description", "organiser", "category", "eligibility", "sourceUrl"]; const missing = need.filter((k) => !String(b[k] ?? "").trim());
  if (missing.length) return json({ error: "VALIDATION", fields: missing }, 422);
  if (!/^https:\/\//.test(b.sourceUrl) || (b.applicationUrl && !/^https:\/\//.test(b.applicationUrl))) return json({ error: "VALIDATION", fields: ["url must be https"] }, 422);
  const o = await prisma.$transaction(async (tx) => { const o = await tx.opportunity.create({ data: { title: b.title, description: b.description, organiser: b.organiser, category: b.category, eligibility: b.eligibility,
    sourceUrl: b.sourceUrl, applicationUrl: b.applicationUrl ?? null, country: b.country ?? "KE", minAge: b.minAge ?? null, maxAge: b.maxAge ?? null, educationLevels: b.educationLevels ?? [],
    deadline: b.deadline ? new Date(b.deadline) : null, sponsored: b.sponsored === true, authorId: me.id } }); await writeAudit(tx, { actorId: me.id, action: "opportunity.create", entity: "Opportunity", entityId: o.id }); return o; });
  return json({ id: o.id }, 201);
}
