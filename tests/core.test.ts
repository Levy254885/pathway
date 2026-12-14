import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, validatePasswordStrength } from "../src/lib/password.ts";
import { newToken, hashToken, sessionIsValid } from "../src/lib/tokens.ts";
import { can, canApproveReward } from "../src/lib/rbac.ts";
import { validateRegistration, mayProceedToPayment } from "../src/lib/registration.ts";
import { isQualifyingPayment } from "../src/lib/membership.ts";

test("password hash verifies and rejects wrong password", async () => {
  const h = await hashPassword("correct horse 42");
  assert.ok(await verifyPassword("correct horse 42", h));
  assert.ok(!(await verifyPassword("wrong horse 42", h)));
  assert.notEqual(h, await hashPassword("correct horse 42")); // unique salt
});
test("weak passwords rejected", () => {
  assert.ok(validatePasswordStrength("short1"));
  assert.equal(validatePasswordStrength("longenough123"), null);
});
test("tokens: hash is stable, raw differs", () => {
  const t = newToken(); assert.equal(hashToken(t), hashToken(t)); assert.notEqual(t, hashToken(t));
});
test("sessions: expired and revoked are invalid", () => {
  const now = new Date("2026-01-10");
  assert.ok(sessionIsValid({ expiresAt: new Date("2026-01-11"), revokedAt: null }, now));
  assert.ok(!sessionIsValid({ expiresAt: new Date("2026-01-09"), revokedAt: null }, now));
  assert.ok(!sessionIsValid({ expiresAt: new Date("2026-01-11"), revokedAt: now }, now));
});
test("RBAC: content editor cannot approve rewards or refund", () => {
  assert.ok(!can(["CONTENT_EDITOR"], "rewards.approve"));
  assert.ok(!can(["CONTENT_EDITOR"], "payments.refund"));
  assert.ok(can(["FINANCE_ADMIN"], "rewards.approve"));
  assert.ok(!can(["ADMIN"], "rewards.approve"));
});
test("RBAC: finance admin cannot approve own referral reward", () => {
  assert.ok(!canApproveReward(["FINANCE_ADMIN"], "u1", "u1"));
  assert.ok(canApproveReward(["FINANCE_ADMIN"], "u1", "u2"));
});
test("registration: minors need distinct guardian email", () => {
  const base = { email: "a@x.com", password: "x", fullName: "Amina W", ageBand: "AGE_13_17" as const, acceptTerms: true };
  assert.ok(validateRegistration(base).guardianEmail);
  assert.ok(validateRegistration({ ...base, guardianEmail: "a@x.com" }).guardianEmail);
  assert.deepEqual(validateRegistration({ ...base, guardianEmail: "p@x.com" }), {});
});
test("minor cannot pay until consent GRANTED", () => {
  assert.ok(!mayProceedToPayment("AGE_13_17", "PENDING"));
  assert.ok(mayProceedToPayment("AGE_13_17", "GRANTED"));
  assert.ok(mayProceedToPayment("ADULT", "NOT_REQUIRED"));
});
test("payment must match amount, currency, status", () => {
  assert.ok(isQualifyingPayment({ amountMinor: 10000, currency: "KES", status: "success" }));
  assert.ok(!isQualifyingPayment({ amountMinor: 100, currency: "KES", status: "success" }));
  assert.ok(!isQualifyingPayment({ amountMinor: 10000, currency: "USD", status: "success" }));
  assert.ok(!isQualifyingPayment({ amountMinor: 10000, currency: "KES", status: "failed" }));
});
