export const PERMISSIONS = [
  "content.write", "content.publish", "opportunity.write", "opportunity.verify", "opportunity.publish",
  "challenge.manage", "challenge.judge", "moderation.act", "members.view", "members.suspend",
  "payments.view", "payments.refund", "rewards.approve", "audit.view", "roles.manage", "support.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

// Least privilege: content editors can never touch money.
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  SUPER_ADMIN: [...PERMISSIONS],
  ADMIN: ["content.write", "content.publish", "opportunity.write", "opportunity.publish", "challenge.manage",
    "members.view", "members.suspend", "moderation.act", "audit.view", "support.view"],
  FINANCE_ADMIN: ["payments.view", "payments.refund", "rewards.approve", "members.view", "audit.view"],
  CONTENT_EDITOR: ["content.write", "opportunity.write"],
  OPPORTUNITY_VERIFIER: ["opportunity.verify", "opportunity.write"],
  CHALLENGE_JUDGE: ["challenge.judge"],
  MODERATOR: ["moderation.act"],
  SUPPORT: ["support.view", "members.view"],
};
export function can(roles: string[], perm: Permission) {
  return roles.some((r) => ROLE_PERMISSIONS[r]?.includes(perm));
}
// Staff cannot approve rewards for their own referrals (separation of duties).
export function canApproveReward(roles: string[], actorId: string, referrerId: string) {
  return can(roles, "rewards.approve") && actorId !== referrerId;
}
