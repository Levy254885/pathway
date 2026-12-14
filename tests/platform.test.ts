import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldSend, reminderDue } from "../src/services/notifications.ts";
import { acquisitionReport } from "../src/services/analytics.ts";
import { progress, nextLesson, canIssueCertificate, CERT_DISCLAIMER } from "../src/services/learning.ts";
const N = { type: "opportunity_digest" as const, emailConsent: true, prefOptIn: true, guardianConsentOk: true, sentLast24h: 0, sentLast7d: 0 };
test("notifications: transactional always; marketing needs consent, prefs, caps", () => {
  assert.ok(shouldSend({ ...N, type: "payment_receipt", emailConsent: false, guardianConsentOk: false }).send);
  assert.ok(shouldSend(N).send); assert.ok(!shouldSend({ ...N, prefOptIn: false }).send); assert.ok(!shouldSend({ ...N, emailConsent: false }).send);
  assert.ok(!shouldSend({ ...N, guardianConsentOk: false }).send); assert.ok(!shouldSend({ ...N, sentLast24h: 1 }).send); assert.ok(!shouldSend({ ...N, sentLast7d: 3 }).send);
});
test("deadline reminders at 7 and 1 days", () => {
  const now = new Date("2026-12-09T00:00:00Z");
  assert.ok(reminderDue(new Date("2026-12-16T00:00:00Z"), now)); assert.ok(reminderDue(new Date("2026-12-10T00:00:00Z"), now)); assert.ok(!reminderDue(new Date("2026-12-12T00:00:00Z"), now));
});
test("analytics: conversion by source and progress to 100", () => {
  const r = acquisitionReport([{ source: "whatsapp", paid: true }, { source: "whatsapp", paid: false }, { source: "school", paid: true }, { source: null, paid: false }], { successful: 2, total: 3 });
  assert.equal(r.registered, 4); assert.equal(r.paid, 2); assert.equal(r.bySource.whatsapp.conversion, 0.5); assert.equal(r.bySource.unknown.registered, 1);
  assert.equal(r.remainingToTarget, 98); assert.ok(Math.abs(r.paymentSuccessRate - 2 / 3) < 1e-9);
  assert.equal(acquisitionReport([], { successful: 0, total: 0 }).paidConversion, 0);
});
test("learning: progress, next lesson, certificate needs completion + pass and carries disclaimer", () => {
  const L = [{ id: "a", order: 1, required: true }, { id: "b", order: 2, required: true }, { id: "c", order: 3, required: false }];
  assert.equal(progress(L, new Set(["a"])), 50); assert.equal(nextLesson(L, new Set(["a"]))?.id, "b");
  assert.ok(!canIssueCertificate(L, new Set(["a"]), 90).ok); assert.ok(!canIssueCertificate(L, new Set(["a", "b"]), 60).ok); assert.ok(!canIssueCertificate(L, new Set(["a", "b"]), null).ok);
  const ok: any = canIssueCertificate(L, new Set(["a", "b"]), 85); assert.ok(ok.ok); assert.equal(ok.disclaimer, CERT_DISCLAIMER);
});
