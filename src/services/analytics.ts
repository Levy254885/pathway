// Aggregate-only: no per-child behavioural tracking. Inputs are counts derived from real rows.
export interface U { source: string | null; paid: boolean }
export function acquisitionReport(users: U[], attempts: { successful: number; total: number }, target = 100) {
  const by: Record<string, { registered: number; paid: number; conversion: number }> = {};
  for (const u of users) { const k = u.source ?? "unknown"; by[k] ??= { registered: 0, paid: 0, conversion: 0 }; by[k].registered++; if (u.paid) by[k].paid++; }
  for (const k in by) by[k].conversion = by[k].registered ? by[k].paid / by[k].registered : 0;
  const paid = users.filter((u) => u.paid).length;
  return { registered: users.length, paid, paidConversion: users.length ? paid / users.length : 0,
    paymentSuccessRate: attempts.total ? attempts.successful / attempts.total : 0, bySource: by, progressToTarget: Math.min(1, paid / target), remainingToTarget: Math.max(0, target - paid) };
}
