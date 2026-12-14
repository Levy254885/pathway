import { redirect } from "next/navigation";
import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { can } from "@/lib/rbac";
import { acquisitionReport } from "@/services/analytics";
import { financeSummary } from "@/services/finance";
export const dynamic = "force-dynamic";
const kes = (m: number) => `KES ${(m / 100).toLocaleString("en-KE")}`;
export default async function Admin() {
  const me = await currentUser(); if (!me || !(can(me.roles, "members.view") || can(me.roles, "payments.view"))) redirect("/login");
  const [users, pays, rewards, opps, memberCount] = await Promise.all([
    prisma.user.findMany({ select: { profile: { select: { acquisitionSource: true } }, membership: { select: { id: true } } } }),
    prisma.payment.findMany({ select: { amountMinor: true, status: true } }), prisma.referralReward.findMany({ select: { amountMinor: true, status: true } }),
    prisma.opportunity.groupBy({ by: ["status"], _count: true }), prisma.membership.count()]);
  const rep = acquisitionReport(users.map((u) => ({ source: u.profile?.acquisitionSource ?? null, paid: !!u.membership })), { successful: pays.filter((p) => p.status === "SUCCESSFUL").length, total: pays.length });
  const showMoney = can(me.roles, "payments.view");
  const fin = showMoney ? financeSummary({ payments: pays, refundsMinor: pays.filter((p) => p.status === "REFUNDED").reduce((a, p) => a + p.amountMinor, 0), rewards, processingFeesMinor: 0, expensesMinor: 0, sponsorshipMinor: 0 }) : null;
  return (<div><h1>Admin overview</h1><p>All figures come from database records. Fees, expenses and sponsorship are not recorded yet, so they show as zero.</p>
    <h2>Members</h2><p>{rep.registered} registered · {memberCount} active members · {rep.remainingToTarget} to the first-100 target · payment success {(rep.paymentSuccessRate * 100).toFixed(0)}%</p>
    <table><thead><tr><th>Source</th><th>Registered</th><th>Paid</th></tr></thead><tbody>{Object.entries(rep.bySource).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v.registered}</td><td>{v.paid}</td></tr>)}</tbody></table>
    {fin && <><h2>Finance</h2><p>Gross activation {kes(fin.grossActivationMinor)} · Refunds {kes(fin.refundsMinor)} · Approved reward liability {kes(fin.approvedRewardLiabilityMinor)} · Pending reward exposure {kes(fin.pendingRewardExposureMinor)} · Net operating result {kes(fin.netOperatingResultMinor)}</p></>}
    <h2>Opportunities</h2><p>{opps.map((o) => `${o.status}: ${o._count}`).join(" · ") || "None yet"}</p></div>);
}
