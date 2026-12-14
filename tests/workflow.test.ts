import { test } from "node:test";
import assert from "node:assert/strict";
import { transitionOpportunity, showsVerifiedBadge, eligibleFor, isStale, dueForExpiry, type Opp } from "../src/services/opportunities.ts";
import { appendAudit, verifyChain, type AuditEntry } from "../src/lib/auditChain.ts";
import { requestReset, resetPassword, type ResetRepo } from "../src/services/passwordReset.ts";
import { verifyPassword } from "../src/lib/password.ts";

const author = { id: "a1", roles: ["CONTENT_EDITOR"] }, ver = { id: "v1", roles: ["OPPORTUNITY_VERIFIER"] }, adm = { id: "m1", roles: ["ADMIN"] };
const draft: Opp = { status: "DRAFT", authorId: "a1", sourceUrl: "https://example.org/x", deadline: new Date("2027-03-01") };
const NOW = new Date("2026-12-09");
test("full workflow DRAFT -> PUBLISHED needs distinct roles and records the verifier", () => {
  const s1: any = transitionOpportunity(draft, "submit", author, NOW); assert.equal(s1.status, "PENDING_VERIFICATION");
  assert.ok(!transitionOpportunity({ ...draft, status: "PENDING_VERIFICATION" }, "approve", { id: "a1", roles: ["OPPORTUNITY_VERIFIER"] }, NOW).ok); // own listing
  const s2: any = transitionOpportunity({ ...draft, status: "PENDING_VERIFICATION" }, "approve", ver, NOW);
  assert.equal(s2.status, "APPROVED"); assert.equal(s2.verifiedBy, "v1");
  assert.ok(!transitionOpportunity({ ...draft, status: "APPROVED" }, "publish", adm, NOW).ok);              // no verification record
  assert.equal((transitionOpportunity({ ...draft, status: "APPROVED", verifiedBy: "v1", lastVerifiedAt: NOW }, "publish", adm, NOW) as any).status, "PUBLISHED");
});
test("cannot submit without https source; editors cannot publish or verify", () => {
  assert.ok(!transitionOpportunity({ ...draft, sourceUrl: "http://x" }, "submit", author, NOW).ok);
  assert.ok(!transitionOpportunity({ ...draft, status: "APPROVED", verifiedBy: "v", lastVerifiedAt: NOW }, "publish", author, NOW).ok);
  assert.ok(!transitionOpportunity({ ...draft, status: "PENDING_VERIFICATION" }, "approve", author, NOW).ok);
});
test("expired deadline blocks publishing; due-for-expiry and stale detection", () => {
  assert.ok(!transitionOpportunity({ ...draft, status: "APPROVED", deadline: new Date("2026-12-01"), verifiedBy: "v", lastVerifiedAt: NOW }, "publish", adm, NOW).ok);
  assert.ok(dueForExpiry({ ...draft, status: "PUBLISHED", deadline: new Date("2026-12-01") }, NOW));
  assert.ok(isStale({ ...draft, lastVerifiedAt: new Date("2026-10-01") }, NOW)); assert.ok(!isStale({ ...draft, lastVerifiedAt: NOW }, NOW));
});
test("verified badge only for published + reviewer record", () => {
  assert.ok(!showsVerifiedBadge({ ...draft, status: "APPROVED", verifiedBy: "v", lastVerifiedAt: NOW }));
  assert.ok(showsVerifiedBadge({ ...draft, status: "PUBLISHED", verifiedBy: "v", lastVerifiedAt: NOW }));
});
test("adult-only opportunities are hidden from 13-17; country and level filters work", () => {
  const adultOnly = { ...draft, minAge: 18 }, teen = { ...draft, minAge: 14, maxAge: 19, country: "KE", educationLevels: ["HIGH_SCHOOL"] };
  const s = { ageBand: "AGE_13_17" as const, country: "KE", educationLevel: "HIGH_SCHOOL" };
  assert.ok(!eligibleFor(adultOnly, s)); assert.ok(eligibleFor(teen, s));
  assert.ok(!eligibleFor(teen, { ...s, country: "UG" })); assert.ok(!eligibleFor(teen, { ...s, educationLevel: "UNIVERSITY" }));
  assert.ok(eligibleFor(adultOnly, { ...s, ageBand: "ADULT" }));
});
test("audit chain detects edits, deletions and reordering", () => {
  let prev: AuditEntry | null = null; const log: AuditEntry[] = [];
  for (const a of ["x", "y", "z"]) { prev = appendAudit(prev, { actorId: "u", action: a, entity: "payment", entityId: "1", createdAt: "2026-12-09T00:00:00Z" }); log.push(prev); }
  assert.equal(verifyChain(log), -1);
  assert.equal(verifyChain(log.map((e, i) => i === 1 ? { ...e, action: "tampered" } : e)), 1);
  assert.notEqual(verifyChain([log[0], log[2]]), -1); assert.notEqual(verifyChain([log[1], log[0], log[2]]), -1);
});
function resetRepo() {
  const tokens: any[] = []; const pw: Record<string, string> = {}; let revoked = 0;
  const repo: ResetRepo = {
    async findUserIdByEmail(e) { return e === "a@x.com" ? "u1" : null; },
    async saveResetToken(userId, tokenHash, expires) { tokens.push({ userId, tokenHash, expires, usedAt: null }); },
    async findResetToken(h) { return tokens.find((t) => t.tokenHash === h) ?? null; },
    async completeReset(h, userId, hash) { const t = tokens.find((x) => x.tokenHash === h); if (t.usedAt) return false; t.usedAt = new Date(); pw[userId] = hash; revoked++; return true; } };
  const sent: string[] = []; return { repo, pw, sent, send: async (_: string, t: string) => { sent.push(t); }, revoked: () => revoked };
}
test("reset: generic response, single use, expiry, sessions revoked, weak pw refused", async () => {
  const m = resetRepo();
  await requestReset(m.repo, m.send, "ghost@x.com"); assert.equal(m.sent.length, 0);
  await requestReset(m.repo, m.send, "A@x.com", NOW); const raw = m.sent[0];
  assert.ok(!(await resetPassword(m.repo, raw, "short", NOW)).ok);
  assert.ok(!(await resetPassword(m.repo, raw, "newpassword123", new Date("2026-12-09T02:00:00Z"))).ok); // expired
  assert.ok((await resetPassword(m.repo, raw, "newpassword123", NOW)).ok);
  assert.ok(await verifyPassword("newpassword123", m.pw["u1"])); assert.equal(m.revoked(), 1);
  assert.ok(!(await resetPassword(m.repo, raw, "another-pass-123", NOW)).ok);                                  // reused
});
