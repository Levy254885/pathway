import type { Provider } from "../services/payments.ts";
// Endpoints per Paystack docs as I know them; CONFIRM against current official docs and your account's
// enabled Kenyan channels (e.g. M-Pesa) before going live. Not tested against Paystack's API.
const BASE = "https://api.paystack.co";
const call = async (path: string, secret: string, init?: RequestInit) => {
  const r = await fetch(BASE + path, { ...init, headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`paystack ${r.status}`);
  return r.json() as Promise<any>;
};
export const paystack = (secret: string): Provider => ({
  async initialize(i) {
    const j = await call("/transaction/initialize", secret, { method: "POST",
      body: JSON.stringify({ email: i.email, amount: i.amountMinor, currency: i.currency, reference: i.reference, callback_url: i.callbackUrl }) });
    return { authorizationUrl: j.data.authorization_url };
  },
  async verify(reference) {
    const j = await call(`/transaction/verify/${encodeURIComponent(reference)}`, secret);
    return { status: j.data.status, amountMinor: j.data.amount, currency: j.data.currency, reference: j.data.reference, providerId: String(j.data.id) };
  },
});
