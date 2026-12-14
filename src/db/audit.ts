import { appendAudit, type AuditEntry } from "../lib/auditChain.ts";
// Call inside the SAME transaction as the change it records. Advisory lock serialises chain writes.
export async function writeAudit(tx: any, e: { actorId: string | null; action: string; entity: string; entityId: string; meta?: unknown }) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(7001)`;
  const last = await tx.auditLog.findFirst({ orderBy: { id: "desc" } });
  const prev: AuditEntry | null = last ? { actorId: last.actorId, action: last.action, entity: last.entity, entityId: last.entityId, meta: last.meta ?? undefined, createdAt: last.createdAt.toISOString(), prevHash: last.prevHash, hash: last.hash } : null;
  const entry = appendAudit(prev, { ...e, createdAt: new Date().toISOString() });
  await tx.auditLog.create({ data: { actorId: entry.actorId, action: entry.action, entity: entry.entity, entityId: entry.entityId, meta: (entry.meta ?? undefined) as any, prevHash: entry.prevHash, hash: entry.hash, createdAt: new Date(entry.createdAt) } });
}
