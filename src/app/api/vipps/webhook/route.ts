import { VIPPS_BASE_URL, getVippsToken, vippsApiHeaders } from "@/lib/vipps";
import { finalizeVippsPayment, verifyVippsReference } from "@/lib/vipps-once";
import { handleVippsWebhook } from "@/lib/vipps-webhook";

export async function POST(request: Request) {
  return handleVippsWebhook(request, {
    webhookSecret: process.env.VIPPS_WEBHOOK_SECRET,
    paymentSecret: process.env.VIPPS_CLIENT_SECRET,
    merchantSerialNumber: process.env.VIPPS_MERCHANT_SERIAL_NUMBER,
    expectedHost: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dawahnorway.com").host,
    verifyReference: (reference) => verifyVippsReference(reference, process.env.VIPPS_CLIENT_SECRET!),
    finalize: (reference) => finalizeVippsPayment(reference, {
      secret: process.env.VIPPS_CLIENT_SECRET!,
      baseUrl: VIPPS_BASE_URL,
      fetch,
      getHeaders: async (signal) => vippsApiHeaders(await getVippsToken(signal)),
    }),
  });
}
