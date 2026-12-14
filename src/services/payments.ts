import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { ACTIVATION_AMOUNT_MINOR, ACTIVATION_CURRENCY } from "../lib/membership.ts";
import { mayProceedToPayment } from "../lib/registration.ts";
import { decideSettlement, type Verification, type PaymentRow, type Decision } from "./settlement.ts";

export interface Provider {
  initialize(i: { email: string; amountMinor: number; currency: string; reference: string; callbackUrl: string }): Promise<{ authorizationUrl: string }>;
  verify(reference: string): Promise<Verification>;
}
export interface PayRepo {
  getUserForPayment(userId: string): Promise<{ email: string; ageBand: "UNDER_13" | "AGE_13_17" | "ADULT"; consent: "NOT_REQUIRED" | "PENDING" | "GRANTED" | "REVOKED"; hasMembership: boolean; status: string } | null>;
  createPayment(d: { userId: string; reference: string; amountMinor: number; currency: string }): Promise<void>;
  findPaymentByReference(ref: string): Promise<PaymentRow | null>;
  recordEvent(eventId: string, type: string, payloadHash: string, paymentId: string | null): Promise<boolean>; // false = replay
  // ONE DB transaction: lock payment row, re-run decide(), apply result (payment, membership, reward) atomically.
  settle(paymentId: string, decide: (ctx: { payment: PaymentRow; hasMembership: boolean; referrerId: string | null; referrerActive: boolean }) => Decision): Promise<Decision>;
}
export interface PayDeps { repo: PayRepo; provider: Provider; secret: string; appUrl: string }

export async function initiatePayment(d: PayDeps, userId: string) {
  const u = await d.repo.getUserForPayment(userId);
  if (!u || u.status === "SUSPENDED") return { ok: false as const, code: "FORBIDDEN" };
  if (u.hasMembership) return { ok: false as const, code: "ALREADY_MEMBER" };
  if (!mayProceedToPayment(u.ageBand, u.consent)) return { ok: false as const, code: "GUARDIAN_CONSENT_REQUIRED" };
  const reference = "PW_" + randomBytes(12).toString("hex");
  await d.repo.createPayment({ userId, reference, amountMinor: ACTIVATION_AMOUNT_MINOR, currency: ACTIVATION_CURRENCY }); // amount is server-set, never from client
  const r = await d.provider.initialize({ email: u.email, amountMinor: ACTIVATION_AMOUNT_MINOR, currency: ACTIVATION_CURRENCY, reference, callbackUrl: `${d.appUrl}/payment/return` });
  return { ok: true as const, url: r.authorizationUrl, reference };
}

export function verifySignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Shared by webhook AND the browser return page: both trigger a server-side provider verify; neither is trusted as proof.
export async function settleByReference(d: PayDeps, reference: string) {
  const p = await d.repo.findPaymentByReference(reference);
  if (!p) return { ok: false as const, code: "UNKNOWN_REFERENCE" };
  const v = await d.provider.verify(reference);
  const outcome = await d.repo.settle(p.id, (ctx) => decideSettlement(ctx.payment, v, ctx.hasMembership, ctx.referrerId, ctx.referrerActive));
  return { ok: true as const, outcome };
}

export async function handleWebhook(d: PayDeps, rawBody: string, signature: string | null) {
  if (!verifySignature(rawBody, signature, d.secret)) return { status: 401 };
  let ev: any; try { ev = JSON.parse(rawBody); } catch { return { status: 400 }; }
  const ref = ev?.data?.reference, id = String(ev?.data?.id ?? "") + ":" + String(ev?.event ?? "");
  if (!ref || !ev?.event) return { status: 400 };
  const p = await d.repo.findPaymentByReference(String(ref));
  const fresh = await d.repo.recordEvent(id, String(ev.event), createHmac("sha256", "x").update(rawBody).digest("hex"), p?.id ?? null);
  if (!fresh) return { status: 200 };               // replay: acknowledge, do nothing
  if (ev.event === "charge.success" && p) await settleByReference(d, String(ref));
  return { status: 200 };
}
