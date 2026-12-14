import { createHmac, timingSafeEqual } from "node:crypto";
import { can } from "../lib/rbac.ts";
export interface Viewer { id: string; roles: string[]; status: string; isMember: boolean }
export interface ResourceMeta { status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED"; memberOnly: boolean; downloadable: boolean; licenceConfirmed: boolean }
export function canView(v: Viewer | null, r: ResourceMeta) {
  if (v && v.status !== "SUSPENDED" && can(v.roles, "content.write")) return true;     // staff preview
  if (r.status !== "PUBLISHED" || !r.licenceConfirmed) return false;                  // nothing unlicensed goes live
  if (!r.memberOnly) return true;
  return !!v && v.status !== "SUSPENDED" && v.isMember;
}
export const canDownload = (v: Viewer | null, r: ResourceMeta) => canView(v, r) && r.downloadable;
// Short-lived signed link for private object storage, bound to one user and one object.
export function signDownload(key: string, userId: string, secret: string, now = Date.now(), ttlMs = 120_000) {
  const exp = now + ttlMs, sig = createHmac("sha256", secret).update(`${key}|${userId}|${exp}`).digest("hex"); return { exp, sig };
}
export function verifyDownload(key: string, userId: string, exp: number, sig: string, secret: string, now = Date.now()) {
  if (now > exp) return false;
  const e = Buffer.from(createHmac("sha256", secret).update(`${key}|${userId}|${exp}`).digest("hex")), a = Buffer.from(sig);
  return e.length === a.length && timingSafeEqual(e, a);
}
