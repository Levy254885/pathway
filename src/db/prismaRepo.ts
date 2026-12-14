import { PrismaClient } from "@prisma/client";
import type { Repo } from "../services/auth.ts";
export const prisma = new PrismaClient();

export const prismaRepo: Repo = {
  findUserByEmail: (email) => prisma.user.findUnique({ where: { email }, select: { id: true, passwordHash: true, status: true } }),
  // One transaction: user + profile + (guardian consent) succeed or fail together.
  createUser: (d) => prisma.user.create({
    data: { email: d.email, passwordHash: d.passwordHash,
      profile: { create: { fullName: d.fullName, ageBand: d.ageBand as any } },
      guardianConsent: d.guardian ? { create: { guardianEmail: d.guardian.email, tokenHash: d.guardian.tokenHash, tokenExpires: d.guardian.tokenExpires } } : undefined },
    select: { id: true } }),
  createSession: async (d) => { await prisma.session.create({ data: d }); },
  findSession: (tokenHash) => prisma.session.findUnique({ where: { tokenHash }, select: { userId: true, expiresAt: true, revokedAt: true } }),
  revokeSession: async (tokenHash) => { await prisma.session.updateMany({ where: { tokenHash, revokedAt: null }, data: { revokedAt: new Date() } }); },
  findGuardianByTokenHash: (tokenHash) => prisma.guardianConsent.findUnique({ where: { tokenHash }, select: { id: true, status: true, tokenExpires: true } }),
  // Conditional update: only PENDING -> GRANTED, so concurrent replays cannot double-grant.
  grantGuardian: async (id) => { await prisma.guardianConsent.updateMany({ where: { id, status: "PENDING" }, data: { status: "GRANTED", grantedAt: new Date() } }); },
};
