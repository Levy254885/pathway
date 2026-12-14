import { cookies } from "next/headers";
import { authenticate } from "../services/auth.ts";
import { deps } from "./deps.ts";
import { prisma } from "../db/prismaRepo.ts";
import { COOKIE } from "./http.ts";
export interface Me { id: string; email: string; roles: string[]; status: string; isMember: boolean; ageBand: "UNDER_13" | "AGE_13_17" | "ADULT"; country: string; educationLevel: string | null; consentOk: boolean }
export async function currentUser(): Promise<Me | null> {
  const s = await authenticate(deps, (await cookies()).get(COOKIE)?.value); if (!s) return null;
  const u = await prisma.user.findUnique({ where: { id: s.userId }, include: { profile: true, membership: true, guardianConsent: true, roles: { include: { role: true } } } });
  if (!u?.profile || u.status === "SUSPENDED") return null;
  const ageBand = u.profile.ageBand as Me["ageBand"];
  return { id: u.id, email: u.email, roles: u.roles.map((r) => r.role.name), status: u.status, isMember: !!u.membership, ageBand, country: u.profile.country,
    educationLevel: u.profile.educationLevel, consentOk: ageBand === "ADULT" || u.guardianConsent?.status === "GRANTED" };
}
