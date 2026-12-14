import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate } from "@/services/auth";
import { deps } from "@/lib/deps";
import { prisma } from "@/db/prismaRepo";
import PayButton from "./PayButton";
export const dynamic = "force-dynamic";   // never cache per-user pages
export default async function Dashboard() {
  const me = await authenticate(deps, (await cookies()).get("pw_session")?.value); if (!me) redirect("/login");
  const u = await prisma.user.findUniqueOrThrow({ where: { id: me.userId }, include: { profile: true, membership: true, guardianConsent: true } });
  return (<div><h1>Welcome, {u.profile?.fullName.split(" ")[0]}</h1>
    <p>Membership: <strong>{u.membership ? "Active" : "Not activated"}</strong></p>
    {!u.membership && u.guardianConsent?.status === "PENDING" && <p>Waiting for your parent or guardian to approve your account.</p>}
    {!u.membership && (!u.guardianConsent || u.guardianConsent.status === "GRANTED") && <div><p>Activate for KES 100, paid once, under the published terms.</p><PayButton /></div>}
    <p><a href="/opportunities">Browse opportunities</a></p></div>);
}
