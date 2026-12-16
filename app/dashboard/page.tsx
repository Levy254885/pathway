import { redirect } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { ChevronIcon, FlagIcon, CalendarIcon } from "@/components/Icons";
import PayButton from "./PayButton";
import { currentUser } from "@/lib/session";
import { prisma } from "@/db/prismaRepo";
import { eligibleFor, dueForExpiry } from "@/services/opportunities";
export const dynamic = "force-dynamic";   // never cache per-user pages
const short = (d: Date) => d.toLocaleDateString("en-KE", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });
export default async function Dashboard() {
  const me = await currentUser(); if (!me) redirect("/login");
  const [u, rows] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: me.id }, include: { profile: true, guardianConsent: true } }),
    prisma.opportunity.findMany({ where: { status: "PUBLISHED" }, orderBy: { deadline: "asc" }, take: 50 }),
  ]);
  const now = new Date();
  const picks = rows.filter((o) => !dueForExpiry(o as any, now) && eligibleFor(o as any, { ageBand: me.ageBand, country: me.country, educationLevel: me.educationLevel }));
  const deadlines = picks.filter((o) => o.deadline).slice(0, 4);
  const name = u.profile?.fullName ?? me.email, first = name.split(" ")[0];
  const minor = me.ageBand !== "ADULT", total = minor ? 3 : 2;
  const done = me.isMember ? total : 1 + (minor && u.guardianConsent?.status === "GRANTED" ? 1 : 0);
  const waiting = !me.isMember && u.guardianConsent?.status === "PENDING";
  return (
    <AppShell active="home" title="Home" mobileTitle={`Hi, ${first}`} name={name}>
      <div className="m-home">
        <div>
          <section aria-labelledby="mem">
            <div className="m-h"><h2 id="mem">Your membership</h2></div>
            <div className="m-card">
              <div className="m-card-top">
                <div>
                  <h2>{me.isMember ? "Membership active" : "Activate your membership"}</h2>
                  <p>{me.isMember ? "Lifetime activation is on." : waiting ? "Waiting for your parent or guardian to approve." : "KES 100, paid once."}</p>
                </div>
                {!me.isMember && !waiting && <div><PayButton /></div>}
                {me.isMember && <Link className="m-pill" href="/opportunities">Explore</Link>}
              </div>
              <div className="m-step">Step {done}/{total}<div className="m-track"><i style={{ width: `${(done / total) * 100}%` }} /></div></div>
            </div>
          </section>
          <section aria-labelledby="opp">
            <div className="m-h"><h2 id="opp">Opportunities for you</h2><Link href="/opportunities">Show more</Link></div>
            {picks.length === 0 ? (
              <div className="empty"><b>Nothing published for you yet</b><p>Checked opportunities appear here as soon as a reviewer approves them.</p></div>
            ) : (
              <div className="m-scroll">{picks.slice(0, 6).map((o) => (
                <Link key={o.id} href="/opportunities" className="m-badge">
                  <span className="mb-top"><FlagIcon /><small>{o.category}</small></span>
                  <span className="mb-bot"><b>{o.title}</b><small><CalendarIcon />{o.deadline ? short(o.deadline) : "No deadline"}</small></span>
                </Link>))}</div>
            )}
          </section>
        </div>
        <div>
          <section aria-labelledby="dl">
            <div className="m-h"><h2 id="dl">Deadlines</h2></div>
            <p className="m-sub">{deadlines.length === 0 ? "No deadlines coming up" : `You have ${deadlines.length} deadline${deadlines.length === 1 ? "" : "s"} coming up`}</p>
            {deadlines.length > 0 && (
              <ol className="m-time">{deadlines.map((o, i) => (
                <li key={o.id}><span className="mt-when">{short(o.deadline!)}</span>
                  <Link href="/opportunities" className={`li-card ${i % 2 ? "t-sky" : "t-mint"}`}>
                    <span className="li-ic"><FlagIcon size={28} /></span>
                    <span className="li-t"><b>{o.title}</b><small>{o.organiser}</small></span>
                    <ChevronIcon size={20} />
                  </Link></li>))}</ol>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
