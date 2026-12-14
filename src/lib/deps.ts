import { prismaRepo } from "../db/prismaRepo.ts";
import type { Deps } from "../services/auth.ts";
export const deps: Deps = { repo: prismaRepo,
  // TODO(Phase 2): wire real email provider. Never log raw tokens in production.
  async sendGuardianEmail(to) { console.info(`[email:stub] guardian consent email queued for ${to.replace(/(.).+(@.+)/, "$1***$2")}`); } };
