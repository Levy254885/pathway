export interface Tx { reference: string; amountMinor: number; currency: string; status: string }
export interface Mismatch { reference: string; issue: "missing_locally" | "missing_at_provider" | "amount_mismatch" | "status_mismatch" }
const norm = (s: string) => ({ success: "SUCCESSFUL", SUCCESSFUL: "SUCCESSFUL", failed: "FAILED", FAILED: "FAILED", abandoned: "ABANDONED", ABANDONED: "ABANDONED" } as Record<string, string>)[s] ?? "OTHER";

// Compares our payments with the provider's export; read-only. Resolution is a human decision, never an auto status edit.
export function reconcile(local: Tx[], provider: Tx[]): Mismatch[] {
  const L = new Map(local.map((t) => [t.reference, t])), P = new Map(provider.map((t) => [t.reference, t])), out: Mismatch[] = [];
  for (const [ref, p] of P) { const l = L.get(ref);
    if (!l) { out.push({ reference: ref, issue: "missing_locally" }); continue; }
    if (l.amountMinor !== p.amountMinor || l.currency !== p.currency) out.push({ reference: ref, issue: "amount_mismatch" });
    else if (norm(l.status) !== norm(p.status) && !(norm(p.status) === "OTHER" || norm(l.status) === "OTHER")) out.push({ reference: ref, issue: "status_mismatch" }); }
  for (const [ref, l] of L) if (!P.has(ref) && l.status === "SUCCESSFUL") out.push({ reference: ref, issue: "missing_at_provider" });
  return out;
}
