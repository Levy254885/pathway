import { handleWebhook } from "@/services/payments";
import { payDeps } from "@/lib/payDeps";
export async function POST(req: Request) {
  const raw = await req.text();                       // raw body is required for signature check
  if (raw.length > 100_000) return new Response(null, { status: 413 });
  const r = await handleWebhook(payDeps, raw, req.headers.get("x-paystack-signature"));
  return new Response(null, { status: r.status });
}
