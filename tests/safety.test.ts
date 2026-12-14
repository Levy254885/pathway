import { test } from "node:test";
import assert from "node:assert/strict";
import { validateUpload } from "../src/services/uploads.ts";
import { canView, canDownload, signDownload, verifyDownload, type ResourceMeta } from "../src/services/access.ts";
import { canSubmit, canApproveChallengeReward, budgetReport, type Challenge } from "../src/services/challenges.ts";
import { canDirectMessage, screenPost } from "../src/services/community.ts";
import { generateReferralCode, normalizeCode, canAttribute } from "../src/services/referral.ts";

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
test("uploads: valid pdf ok; random storage key; bad cases refused", () => {
  const ok: any = validateUpload({ name: "Notes.PDF", mime: "application/pdf", sizeBytes: 1000, head: PDF }); assert.ok(ok.ok); assert.match(ok.storageKey, /^private\/[0-9a-f-]+\.pdf$/);
  assert.ok(!validateUpload({ name: "a.exe", mime: "application/pdf", sizeBytes: 10, head: PDF }).ok);
  assert.ok(!validateUpload({ name: "a.pdf.exe", mime: "application/pdf", sizeBytes: 10, head: PDF }).ok);
  assert.ok(!validateUpload({ name: "a.pdf", mime: "text/html", sizeBytes: 10, head: PDF }).ok);
  assert.ok(!validateUpload({ name: "a.pdf", mime: "application/pdf", sizeBytes: 30e6, head: PDF }).ok);
  assert.ok(!validateUpload({ name: "a.pdf", mime: "application/pdf", sizeBytes: 10, head: new Uint8Array([0x4d, 0x5a]) }).ok); // MZ executable disguised
  assert.ok(!validateUpload({ name: "../../etc/x.pdf", mime: "application/pdf", sizeBytes: 10, head: PDF }).ok);
});
const R: ResourceMeta = { status: "PUBLISHED", memberOnly: true, downloadable: true, licenceConfirmed: true };
const member = { id: "m", roles: [], status: "ACTIVE", isMember: true }, nonMember = { ...member, isMember: false };
test("access: member-only needs membership; unlicensed/draft hidden; suspended blocked; staff preview", () => {
  assert.ok(canView(member, R)); assert.ok(!canView(nonMember, R)); assert.ok(!canView(null, R));
  assert.ok(!canView(member, { ...R, licenceConfirmed: false })); assert.ok(!canView(member, { ...R, status: "DRAFT" }));
  assert.ok(!canView({ ...member, status: "SUSPENDED" }, R));
  assert.ok(canView({ ...member, isMember: false, roles: ["CONTENT_EDITOR"] }, { ...R, status: "DRAFT" }));
  assert.ok(!canDownload(member, { ...R, downloadable: false }));
});
test("signed download: bound to user, key and expiry", () => {
  const s = signDownload("private/a.pdf", "u1", "sec", 1000);
  assert.ok(verifyDownload("private/a.pdf", "u1", s.exp, s.sig, "sec", 2000));
  assert.ok(!verifyDownload("private/a.pdf", "u2", s.exp, s.sig, "sec", 2000));
  assert.ok(!verifyDownload("private/b.pdf", "u1", s.exp, s.sig, "sec", 2000));
  assert.ok(!verifyDownload("private/a.pdf", "u1", s.exp, s.sig, "sec", s.exp + 1));
});
const C: Challenge = { startsAt: new Date("2026-12-01"), endsAt: new Date("2026-12-31"), memberOnly: true, budgetMinor: 3000, rewardMinor: 1000, maxWinners: 5, minAge: 13 };
const S = { id: "s", isMember: true, suspended: false, ageBand: "AGE_13_17" as const, consentOk: true };
test("challenge submission rules", () => {
  const now = new Date("2026-12-09");
  assert.ok(canSubmit(C, S, false, now).ok); assert.ok(!canSubmit(C, S, true, now).ok); assert.ok(!canSubmit(C, { ...S, isMember: false }, false, now).ok);
  assert.ok(!canSubmit(C, S, false, new Date("2027-01-02")).ok); assert.ok(!canSubmit(C, { ...S, consentOk: false }, false, now).ok);
  assert.ok(!canSubmit(C, { ...S, ageBand: "UNDER_13" }, false, now).ok);
});
test("challenge budget cannot be exceeded; payouts disabled labelled", () => {
  const L = [{ amountMinor: 1000, status: "APPROVED" as const }, { amountMinor: 1000, status: "RESERVED" as const }, { amountMinor: 1000, status: "CANCELLED" as const }];
  assert.ok(canApproveChallengeReward(C, L, 2, false).ok);
  assert.ok(!canApproveChallengeReward(C, [...L, { amountMinor: 1000, status: "PAID" }], 2, false).ok);
  assert.ok(!canApproveChallengeReward(C, [], 5, false).ok);
  assert.deepEqual(budgetReport(C, L), { budgetMinor: 3000, reserved: 1000, approved: 1000, paid: 0, remaining: 1000 });
});
const teen = { id: "t", ageBand: "AGE_13_17" as const, isStaff: false, blocked: [] }, adult = { ...teen, id: "a", ageBand: "ADULT" as const }, teen2 = { ...teen, id: "t2" };
test("no adult-minor DMs, no minor DMs, adult-adult only, blocking respected", () => {
  assert.ok(!canDirectMessage(adult, teen)); assert.ok(!canDirectMessage(teen, adult)); assert.ok(!canDirectMessage(teen, teen2));
  assert.ok(canDirectMessage(adult, { ...adult, id: "a2" })); assert.ok(!canDirectMessage(adult, { ...adult, id: "a2", blocked: ["a"] }));
});
test("post screening holds contact details, links and solicitation", () => {
  assert.equal(screenPost("Anyone studying organic chemistry tonight?").action, "publish");
  assert.ok(screenPost("call me 0712 345 678").reasons.includes("phone_number"));
  assert.ok(screenPost("mail me at a@b.co").reasons.includes("email_address"));
  assert.ok(screenPost("see http://evil.test/x").reasons.includes("external_link"));
  assert.ok(screenPost("DM me on whatsapp").reasons.includes("solicitation_or_off_platform_contact"));
});
test("referral codes and attribution", () => {
  const c = generateReferralCode(); assert.match(c, /^[A-HJ-NP-Z2-9]{8}$/); assert.equal(normalizeCode(" ab-c d "), "ABCD");
  const ok = { refereeId: "r", referrerId: "p", referrerIsMember: true, refereeAlreadyAttributed: false, refereeHasPaid: false };
  assert.ok(canAttribute(ok).ok); assert.ok(!canAttribute({ ...ok, referrerId: "r" }).ok); assert.ok(!canAttribute({ ...ok, refereeAlreadyAttributed: true }).ok);
  assert.ok(!canAttribute({ ...ok, refereeHasPaid: true }).ok); assert.ok(!canAttribute({ ...ok, referrerIsMember: false }).ok); assert.ok(!canAttribute({ ...ok, referrerId: null }).ok);
});
