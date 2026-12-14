import { prisma } from "@/db/prismaRepo";
import { currentUser } from "@/lib/session";
import { generateReferralCode } from "@/services/referral";
import { json, sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "FORBIDDEN" }, 403);
  const me = await currentUser(); if (!me) return json({ error: "UNAUTHENTICATED" }, 401); if (!me.isMember) return json({ error: "MEMBERS_ONLY" }, 403);
  const existing = await prisma.referralCode.findUnique({ where: { userId: me.id } }); if (existing) return json({ code: existing.code });
  for (let i = 0; i < 5; i++) { try { return json({ code: (await prisma.referralCode.create({ data: { userId: me.id, code: generateReferralCode() } })).code }); } catch (e: any) { if (e.code !== "P2002") throw e; } }
  return json({ error: "TRY_AGAIN" }, 503);
}
