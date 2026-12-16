import Link from "next/link";
import AppShell from "@/components/AppShell";
import { ChevronIcon, FlagIcon } from "@/components/Icons";
import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { eligibleFor, showsVerifiedBadge, dueForExpiry } from "@/services/opportunities";
export const dynamic = "force-dynamic";
export const metadata = { title: "Opportunities | Pathway" };
const TINTS = ["t-mint", "t-lav", "t-sky"];
const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" }) : "No deadline stated");
export default async function Opportunities({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams, me = await currentUser(), now = new Date();
  const all = (await prisma.opportunity.findMany({ where: { status: "PUBLISHED" }, orderBy: { deadline: "asc" }, take: 100 }))
    .filter((o) => !dueForExpiry(o as any, now) && (!me || eligibleFor(o as any, { ageBand: me.ageBand, country: me.country, educationLevel: me.educationLevel })));
  const cats = [...new Set(all.map((o) => o.category))], rows = type ? all.filter((o) => o.category === type) : all;
  const body = (
    <>
      <div className="chips" role="group" aria-label="Filter by type">
        <Link className={"chip-f" + (!type ? " on" : "")} href="/opportunities">All</Link>
        {cats.map((c) => (<Link key={c} className={"chip-f" + (type === c ? " on" : "")} href={`/opportunities?type=${encodeURIComponent(c)}`}>{c}</Link>))}
      </div>
      {!me && <p className="note">Log in to see only the opportunities that fit your age, level and country.</p>}
      {rows.length === 0 ? (
        <div className="empty"><b>No published opportunities yet</b><p>Listings appear here after a reviewer checks the official source.</p></div>
      ) : (
        <div>{rows.map((o, i) => (
          <a key={o.id} className={`li-card ${TINTS[i % 3]}`} href={o.applicationUrl ?? o.sourceUrl} target="_blank" rel="noopener noreferrer">
            <span className="li-ic"><FlagIcon /></span>
            <span className="li-t"><b>{o.title}{o.sponsored ? " (Sponsored)" : ""}</b><small>{o.organiser} · Closes {fmt(o.deadline)} · {o.costNote}</small>
              <small>{showsVerifiedBadge(o as any) ? `Verified ${fmt(o.lastVerifiedAt)} against the official source` : "Not yet verified"}</small></span>
            <ChevronIcon size={20} />
          </a>))}</div>
      )}
    </>
  );
  return me ? <AppShell active="explore" title="Explore" name={me.email}>{body}</AppShell> : <div style={{ display: "grid", gap: 20 }}><h1>Opportunities</h1>{body}</div>;
}
