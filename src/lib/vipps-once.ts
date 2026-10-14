import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const REFERENCE_PURPOSE = "dawah-norway/vipps-one-time/v1";

function referenceSignature(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(`${REFERENCE_PURPOSE}:${payload}`).digest("hex").slice(0, 24);
}

/** A 96-bit nonce and MAC bind this site's payment to its whole-NOK amount. */
export function createVippsReference(amount: number, secret: string): string {
  if (!secret || !Number.isSafeInteger(amount) || amount < 10 || amount > 100000) throw new Error("Invalid donation reference input");
  const payload = `dn1-${amount.toString(36)}-${randomBytes(12).toString("hex")}`;
  return `${payload}-${referenceSignature(payload, secret)}`;
}

export function verifyVippsReference(reference: string, secret: string): number | null {
  const parts = /^dn1-([a-z0-9]{1,4})-([a-f0-9]{24})-([a-f0-9]{24})$/.exec(reference);
  if (!parts || !secret) return null;
  const amount = Number.parseInt(parts[1], 36);
  if (!Number.isSafeInteger(amount) || amount < 10 || amount > 100000 || amount.toString(36) !== parts[1]) return null;
  const expected = referenceSignature(`dn1-${parts[1]}-${parts[2]}`, secret);
  return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(parts[3], "hex")) ? amount : null;
}

export function vippsOperationKey(reference: string, operation: "create" | "capture"): string {
  return `dn-${operation}-${createHash("sha256").update(`${operation}:${reference}`).digest("hex").slice(0, 32)}`;
}

export function isVippsRedirectUrl(value: unknown, baseUrl: string): value is string {
  if (typeof value !== "string") return false;
  try {
    const redirect = new URL(value);
    const hosts = new URL(baseUrl).host === "apitest.vipps.no" ? ["apitest.vipps.no", "pay-mt.vipps.no"] : ["api.vipps.no", "pay.vipps.no"];
    return redirect.protocol === "https:" && hosts.includes(redirect.host) && !redirect.username && !redirect.password;
  } catch {
    return false;
  }
}

export type VippsFinalization = "captured" | "pending" | "rejected" | "retry";
type Inspection = VippsFinalization | "ready";
type RecordValue = Record<string, unknown>;
function object(value: unknown): RecordValue | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as RecordValue : null;
}

function nokValue(value: unknown): number | null {
  const money = object(value);
  return money?.currency === "NOK" && typeof money.value === "number" && Number.isSafeInteger(money.value) && money.value >= 0 ? money.value : null;
}

function inspectAggregate(value: unknown, expectedOre: number): "captured" | "ready" | "rejected" {
  const aggregate = object(value);
  if (!aggregate || nokValue(aggregate.authorizedAmount) !== expectedOre || nokValue(aggregate.cancelledAmount) !== 0 || nokValue(aggregate.refundedAmount) !== 0) return "rejected";
  const captured = nokValue(aggregate.capturedAmount);
  if (captured === expectedOre) return "captured";
  return captured === 0 ? "ready" : "rejected";
}

function inspectPayment(value: unknown, reference: string, expectedOre: number): Inspection {
  const payment = object(value);
  if (!payment || payment.reference !== reference || nokValue(payment.amount) !== expectedOre) return "rejected";
  if (payment.state === "CREATED") return "pending";
  if (payment.state !== "AUTHORIZED") return "rejected";
  return inspectAggregate(payment.aggregate, expectedOre);
}

type FinalizerDependencies = {
  secret: string;
  baseUrl: string;
  fetch: typeof fetch;
  getHeaders: (signal: AbortSignal) => Promise<Record<string, string>>;
};

/** Provider state is durable; deterministic provider idempotency also protects
 * concurrent browser returns, webhook deliveries and uncertain network retries.
 * One total deadline leaves room within Vipps' 10-second webhook response limit.
 */
export async function finalizeVippsPayment(reference: string, deps: FinalizerDependencies): Promise<VippsFinalization> {
  const expectedNok = verifyVippsReference(reference, deps.secret);
  if (expectedNok === null) return "rejected";
  const expectedOre = expectedNok * 100;
  const signal = AbortSignal.timeout(7000);
  try {
    const headers = await deps.getHeaders(signal);
    const endpoint = `${deps.baseUrl}/epayment/v1/payments/${encodeURIComponent(reference)}`;
    const readPayment = async (): Promise<Inspection> => {
      const response = await deps.fetch(endpoint, { headers, signal, cache: "no-store" });
      return response.ok ? inspectPayment(await response.json(), reference, expectedOre) : "retry";
    };
    const initial = await readPayment();
    if (initial !== "ready") return initial;

    try {
      const response = await deps.fetch(`${endpoint}/capture`, {
        method: "POST",
        headers: { ...headers, "Idempotency-Key": vippsOperationKey(reference, "capture") },
        body: JSON.stringify({ modificationAmount: { currency: "NOK", value: expectedOre } }),
        signal,
      });
      if (response.ok) {
        const result = object(await response.json());
        if (inspectAggregate(result?.aggregate, expectedOre) === "captured") return "captured";
      }
    } catch {
      // A timeout or connection error does not prove the capture failed.
    }
    const reconciled = await readPayment();
    return reconciled === "ready" ? "retry" : reconciled;
  } catch {
    return "retry";
  }
}
