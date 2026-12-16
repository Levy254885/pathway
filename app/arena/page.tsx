import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function Arena() {
  const me = await currentUser(); if (!me) redirect("/login");
  const list = await prisma.challenge.findMany({ where: { endsAt: { gt: new Date() } }, orderBy: { endsAt: "asc" }, take: 50 });
  return (
    <AppShell active="arena" title="Arena" name={me.email}>
      {list.length === 0 ? (
        <div className="empty"><b>No open challenges yet</b><p>Moderated challenges with published rules will appear here. Cash rewards stay switched off until legal checks are complete.</p></div>
      ) : (
        <div>{list.map((c, i) => (<div key={c.id} className={`li-card ${["t-lav", "t-mint", "t-sky"][i % 3]}`}><span className="li-t"><b>{c.title}</b><small>Closes {c.endsAt.toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}</small></span></div>))}</div>
      )}
    </AppShell>
  );
}
