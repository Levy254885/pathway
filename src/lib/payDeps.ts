import { payRepo } from "../db/payRepo.ts";
import { paystack } from "../db/paystack.ts";
const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
export const payDeps = { repo: payRepo, provider: paystack(secret), secret, appUrl: process.env.APP_URL ?? "" };
