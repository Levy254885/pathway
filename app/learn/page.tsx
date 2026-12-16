import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function Learn() {
  const me = await currentUser(); if (!me) redirect("/login");
  const courses = await prisma.course.findMany({ where: { status: "PUBLISHED" }, include: { lessons: true }, take: 50 });
  return (
    <AppShell active="learn" title="Learn" name={me.email}>
      {courses.length === 0 ? (
        <div className="empty"><b>Courses are opening soon</b><p>The Knowledge Vault and Skills Academy are being prepared. Published courses will appear here.</p></div>
      ) : (
        <div>{courses.map((c, i) => (<div key={c.id} className={`li-card ${["t-mint", "t-lav", "t-sky"][i % 3]}`}><span className="li-t"><b>{c.title}</b><small>{c.category} · {c.lessons.length} lessons</small></span></div>))}</div>
      )}
    </AppShell>
  );
}
