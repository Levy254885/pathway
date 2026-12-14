import { createHash } from "node:crypto";
export interface AuditEntry { actorId: string | null; action: string; entity: string; entityId: string; meta?: unknown; createdAt: string; prevHash: string | null; hash: string }
const h = (e: Omit<AuditEntry, "hash">) => createHash("sha256").update(JSON.stringify([e.prevHash, e.actorId, e.action, e.entity, e.entityId, e.meta ?? null, e.createdAt])).digest("hex");
export function appendAudit(prev: AuditEntry | null, e: Omit<AuditEntry, "hash" | "prevHash">): AuditEntry {
  const base = { ...e, prevHash: prev?.hash ?? null }; return { ...base, hash: h(base) };
}
// Returns index of first bad entry, or -1 if the chain is intact.
export function verifyChain(entries: AuditEntry[]): number {
  for (let i = 0; i < entries.length; i++) {
    const { hash, ...rest } = entries[i];
    if (rest.prevHash !== (i ? entries[i - 1].hash : null) || h(rest) !== hash) return i;
  }
  return -1;
}
