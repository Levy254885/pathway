import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { eligibleFor, showsVerifiedBadge, dueForExpiry } from "@/services/opportunities";
export const dynamic = "force-dynamic";
export const metadata = { title: "Opportunities for students | Pathway" };
export default async function Opportunities() {
  const me = await currentUser(), now = new Date();
  const rows = (await prisma.opportunity.findMany({ where: { status: "PUBLISHED" }, orderBy: { deadline: "asc" }, take: 100 }))
    .filter((o) => !dueForExpiry(o as any, now) && (!me || eligibleFor(o as any, { ageBand: me.ageBand, country: me.country, educationLevel: me.educationLevel })));
  return (<div><h1>Opportunities</h1>{!me && <p>Log in to see only the opportunities you are eligible for.</p>}
    {rows.length === 0 ? <p>No published opportunities yet. Listings appear here after a reviewer checks the official source.</p> :
      <ul style={{ listStyle: "none", padding: 0 }}>{rows.map((o) => (<li key={o.id} style={{ borderTop: "1px solid var(--line)", padding: "16px 0" }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>{o.title} {o.sponsored && <small>(Sponsored)</small>}</h2>
        <p style={{ margin: "4px 0" }}>{o.organiser} · {o.category} · Deadline {o.deadline?.toISOString().slice(0, 10) ?? "none stated"} · {o.costNote}</p>
        <p style={{ margin: "4px 0", fontSize: 14 }}>{showsVerifiedBadge(o as any) ? `Verified ${o.lastVerifiedAt?.toISOString().slice(0, 10)} against the` : "Source:"} <a href={o.sourceUrl} rel="noopener noreferrer">official source</a></p></li>))}</ul>}</div>);
}
