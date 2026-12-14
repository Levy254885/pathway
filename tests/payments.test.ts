import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { decideSettlement } from "../src/services/settlement.ts";
import { initiatePayment, verifySignature, handleWebhook, type PayRepo, type Provider } from "../src/services/payments.ts";

const P = { id: "p1", userId: "u2", reference: "PW_1", status: "INITIATED", amountMinor: 10000, currency: "KES" };
const V = { status: "success", amountMinor: 10000, currency: "KES", reference: "PW_1" };

test("valid payment activates; referral reward only for a distinct active referrer", () => {
  assert.deepEqual(decideSettlement(P, V, false, "u1", true), { kind: "activate", rewardFor: "u1" });
  assert.deepEqual(decideSettlement(P, V, false, "u2", true), { kind: "activate", rewardFor: null }); // self-referral
  assert.deepEqual(decideSettlement(P, V, false, "u1", false), { kind: "activate", rewardFor: null }); // referrer not a member
  assert.deepEqual(decideSettlement(P, V, false, null, false), { kind: "activate", rewardFor: null });
});
test("already settled payment is a no-op (no duplicate benefits)", () => {
  assert.equal(decideSettlement({ ...P, status: "SUCCESSFUL" }, V, true, "u1", true).kind, "noop");
});
test("wrong amount, currency or reference goes to review, never activates", () => {
  assert.equal(decideSettlement(P, { ...V, amountMinor: 100 }, false, null, false).kind, "review");
  assert.equal(decideSettlement(P, { ...V, currency: "USD" }, false, null, false).kind, "review");
  assert.equal(decideSettlement(P, { ...V, reference: "OTHER" }, false, null, false).kind, "review");
});
test("duplicate payment from existing member goes to review", () => {
  assert.equal(decideSettlement(P, V, true, "u1", true).kind, "review");
});
test("failed/abandoned/pending map correctly and never activate", () => {
  assert.deepEqual(decideSettlement(P, { ...V, status: "failed" }, false, null, false), { kind: "mark", status: "FAILED" });
  assert.deepEqual(decideSettlement(P, { ...V, status: "abandoned" }, false, null, false), { kind: "mark", status: "ABANDONED" });
  assert.deepEqual(decideSettlement(P, { ...V, status: "ongoing" }, false, null, false), { kind: "mark", status: "PENDING" });
});

const SECRET = "sk_test_x";
const sign = (b: string) => createHmac("sha512", SECRET).update(b).digest("hex");
test("signature: valid accepted, forged/missing rejected", () => {
  const b = '{"a":1}';
  assert.ok(verifySignature(b, sign(b), SECRET));
  assert.ok(!verifySignature(b, sign('{"a":2}'), SECRET));
  assert.ok(!verifySignature(b, null, SECRET));
  assert.ok(!verifySignature(b, "short", SECRET));
});

function fakes(over: Partial<{ consent: any; hasMembership: boolean; verifyStatus: string }> = {}) {
  const events = new Set<string>(); let settles = 0; const decisions: any[] = []; const created: any[] = [];
  const repo: PayRepo = {
    async getUserForPayment() { return { email: "a@x.com", ageBand: "AGE_13_17", consent: over.consent ?? "GRANTED", hasMembership: over.hasMembership ?? false, status: "REGISTERED" }; },
    async createPayment(d) { created.push(d); },
    async findPaymentByReference(r) { return r === "PW_1" ? P : null; },
    async recordEvent(id) { if (events.has(id)) return false; events.add(id); return true; },
    async settle(_id, decide) { settles++; const dec = decide({ payment: P, hasMembership: false, referrerId: null, referrerActive: false }); decisions.push(dec); return dec; },
  };
  const provider: Provider = { async initialize() { return { authorizationUrl: "https://checkout.example/x" }; },
    async verify() { return { ...V, status: over.verifyStatus ?? "success" }; } };
  return { repo, provider, created, decisions, settles: () => settles, d: { repo, provider, secret: SECRET, appUrl: "https://app.test" } };
}
test("initiate: amount is server-set; minor without consent is blocked", async () => {
  const f = fakes(); const r: any = await initiatePayment(f.d, "u2");
  assert.ok(r.ok); assert.equal(f.created[0].amountMinor, 10000); assert.equal(f.created[0].currency, "KES");
  const g = fakes({ consent: "PENDING" }); assert.equal(((await initiatePayment(g.d, "u2")) as any).code, "GUARDIAN_CONSENT_REQUIRED");
  const h = fakes({ hasMembership: true }); assert.equal(((await initiatePayment(h.d, "u2")) as any).code, "ALREADY_MEMBER");
});
test("webhook: forged signature rejected, nothing settled", async () => {
  const f = fakes(); const body = JSON.stringify({ event: "charge.success", data: { id: 1, reference: "PW_1" } });
  assert.equal((await handleWebhook(f.d, body, "forged")).status, 401); assert.equal(f.settles(), 0);
});
test("webhook: replayed event settles only once", async () => {
  const f = fakes(); const body = JSON.stringify({ event: "charge.success", data: { id: 1, reference: "PW_1" } });
  await handleWebhook(f.d, body, sign(body)); await handleWebhook(f.d, body, sign(body));
  assert.equal(f.settles(), 1); assert.equal(f.decisions[0].kind, "activate");
});
test("webhook claiming success is ignored if provider verify says failed", async () => {
  const f = fakes({ verifyStatus: "failed" }); const body = JSON.stringify({ event: "charge.success", data: { id: 9, reference: "PW_1" } });
  const res = await handleWebhook(f.d, body, sign(body)); assert.equal(res.status, 200);
  assert.equal(f.decisions[0].kind, "mark"); assert.equal(f.decisions[0].status, "FAILED"); // never activates
});
