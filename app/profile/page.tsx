import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
export const dynamic = "force-dynamic";
export default async function Profile() {
  const me = await currentUser(); if (!me) redirect("/login");
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me.id }, include: { profile: true, membership: true, guardianConsent: true } });
  return (
    <AppShell active="profile" title="Profile" name={u.profile?.fullName ?? me.email}>
      <section className="panel">
        <h2>{u.profile?.fullName}</h2>
        <dl className="kv">
          <div><dt>Email</dt><dd>{u.email}</dd></div>
          <div><dt>Membership</dt><dd>{u.membership ? <span className="badge">Active</span> : "Not activated"}</dd></div>
          <div><dt>Activated</dt><dd>{u.membership ? u.membership.activatedAt.toLocaleDateString("en-KE") : "Not yet"}</dd></div>
          <div><dt>Guardian approval</dt><dd>{u.guardianConsent ? u.guardianConsent.status.toLowerCase() : "Not required"}</dd></div>
          <div><dt>Country</dt><dd>{u.profile?.country}</dd></div>
        </dl>
      </section>
    </AppShell>
  );
}
