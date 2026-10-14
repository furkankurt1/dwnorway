import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { VippsFinalization } from "./vipps-once";

function equal(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyVippsWebhook(request: Request, body: string, secret: string, expectedHost: string): boolean {
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const date = request.headers.get("x-ms-date");
  const hash = request.headers.get("x-ms-content-sha256");
  const authorization = request.headers.get("authorization");
  if (request.method !== "POST" || host !== expectedHost || !date || !Number.isFinite(Date.parse(date)) || !hash || !authorization) return false;
  const expectedHash = createHash("sha256").update(body, "utf8").digest("base64");
  if (!equal(hash, expectedHash)) return false;
  // Vipps uses the secret string as UTF-8, not decoded base64. Delayed webhook
  // retries remain valid; current payment state and provider idempotency prevent
  // replay from performing another charge, rather than a short timestamp cutoff.
  const signed = `POST\n${url.pathname}${url.search}\n${date};${host};${hash}`;
  const signature = createHmac("sha256", secret).update(signed, "utf8").digest("base64");
  return equal(authorization, `HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=${signature}`);
}

type WebhookDependencies = {
  webhookSecret?: string;
  paymentSecret?: string;
  merchantSerialNumber?: string;
  expectedHost: string;
  verifyReference: (reference: string) => number | null;
  finalize: (reference: string) => Promise<VippsFinalization>;
};

const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function handleVippsWebhook(request: Request, deps: WebhookDependencies): Promise<Response> {
  if (!deps.webhookSecret || !deps.paymentSecret || !deps.merchantSerialNumber) return reply(503);
  // Local defensive limit; the provider payload does not contain card data.
  const reader = request.body?.getReader();
  if (!reader) return reply(400);
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 65536) {
        await reader.cancel();
        return reply(413);
      }
      chunks.push(value);
    }
    const body = Buffer.concat(chunks).toString("utf8");
    if (!verifyVippsWebhook(request, body, deps.webhookSecret, deps.expectedHost)) return reply(401);
    const event = JSON.parse(body) as Record<string, unknown>;
    if (!event || typeof event !== "object" || Array.isArray(event)) return reply(400);
    if (event.msn !== deps.merchantSerialNumber) return reply(403);
    if (event.name !== "AUTHORIZED" || event.success !== true) return reply(200);
    if (typeof event.reference !== "string") return reply(400);
    const expectedNok = deps.verifyReference(event.reference);
    // Authenticated events for other integrations or legacy payments are not ours.
    if (expectedNok === null) return reply(200);
    const amount = event.amount as { currency?: unknown; value?: unknown } | null;
    if (!amount || amount.currency !== "NOK" || amount.value !== expectedNok * 100) return reply(400);
    const outcome = await deps.finalize(event.reference);
    return reply(outcome === "retry" || outcome === "pending" ? 503 : 200);
  } catch {
    return reply(503);
  }
}
