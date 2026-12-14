import { can } from "../lib/rbac.ts";
export type OppStatus = "DRAFT" | "PENDING_VERIFICATION" | "APPROVED" | "PUBLISHED" | "EXPIRED" | "ARCHIVED";
export type OppAction = "submit" | "approve" | "reject" | "publish" | "expire" | "archive" | "reverify";
export interface Opp { status: OppStatus; authorId: string; sourceUrl?: string | null; deadline?: Date | null; lastVerifiedAt?: Date | null; verifiedBy?: string | null; minAge?: number | null; maxAge?: number | null; country?: string | null; educationLevels?: string[]; sponsored?: boolean; costNote?: string | null }
export interface Actor { id: string; roles: string[] }

export function transitionOpportunity(o: Opp, a: OppAction, actor: Actor, now = new Date()): { ok: true; status: OppStatus; verifiedBy?: string; lastVerifiedAt?: Date } | { ok: false; error: string } {
  const no = (error: string) => ({ ok: false as const, error }), yes = (status: OppStatus, x: object = {}) => ({ ok: true as const, status, ...x });
  const r = actor.roles;
  switch (a) {
    case "submit":
      if (o.status !== "DRAFT" || !can(r, "opportunity.write")) return no("not allowed");
      if (!o.sourceUrl || !/^https:\/\//.test(o.sourceUrl)) return no("official https source link required");
      return yes("PENDING_VERIFICATION");
    case "approve":
      if (o.status !== "PENDING_VERIFICATION" || !can(r, "opportunity.verify")) return no("not allowed");
      if (actor.id === o.authorId) return no("author cannot verify their own listing");
      return yes("APPROVED", { verifiedBy: actor.id, lastVerifiedAt: now });
    case "reject":
      if (o.status !== "PENDING_VERIFICATION" || !can(r, "opportunity.verify")) return no("not allowed");
      return yes("DRAFT");
    case "publish":
      if (o.status !== "APPROVED" || !can(r, "opportunity.publish")) return no("not allowed");
      if (!o.verifiedBy || !o.lastVerifiedAt) return no("no verification record");
      if (o.deadline && o.deadline <= now) return no("deadline has passed");
      return yes("PUBLISHED");
    case "expire": return o.status === "PUBLISHED" && can(r, "opportunity.publish") ? yes("EXPIRED") : no("not allowed");
    case "archive": return o.status !== "ARCHIVED" && can(r, "opportunity.publish") ? yes("ARCHIVED") : no("not allowed");
    case "reverify": return o.status === "PUBLISHED" && can(r, "opportunity.verify") ? yes("PENDING_VERIFICATION") : no("not allowed");
  }
}
// What students may see as "verified": only a published listing with a reviewer record.
export const showsVerifiedBadge = (o: Opp) => o.status === "PUBLISHED" && !!o.verifiedBy && !!o.lastVerifiedAt;
export const isStale = (o: Opp, now = new Date(), days = 30) => !o.lastVerifiedAt || now.getTime() - o.lastVerifiedAt.getTime() > days * 864e5;
export const dueForExpiry = (o: Opp, now = new Date()) => o.status === "PUBLISHED" && !!o.deadline && o.deadline <= now;

const RANGE = { UNDER_13: [0, 12], AGE_13_17: [13, 17], ADULT: [18, 120] } as const;
export function eligibleFor(o: Opp, s: { ageBand: keyof typeof RANGE; country: string; educationLevel?: string | null }) {
  const [lo, hi] = RANGE[s.ageBand], min = o.minAge ?? 0, max = o.maxAge ?? 120;
  if (hi < min || lo > max) return false;                                   // adult-only never shown to minors (and vice versa)
  if (o.country && o.country !== "ALL" && o.country !== s.country) return false;
  if (o.educationLevels?.length && s.educationLevel && !o.educationLevels.includes(s.educationLevel)) return false;
  return true;
}
