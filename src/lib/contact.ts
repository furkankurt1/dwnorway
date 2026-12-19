export const CONTACT_TOPICS = ["general", "quran", "mentor", "prayer-mat", "volunteer"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];
export const CONTACT_LIMITS = { name: 80, email: 100, country: 50, phone: 15, message: 1500, language: 50, address: 300, city: 80 } as const;
const MAX_BODY_BYTES = 16_384;
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

/**
 * Mail providers (Resend) reject non-ASCII addresses. The local part must be
 * ASCII; an internationalised domain (e.g. blåbær.no) is converted to its
 * punycode form, which every provider accepts. Returns null when unusable.
 */
export function normalizeEmail(email: string): string | null {
  if (!EMAIL_RE.test(email)) return null;
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at), domain = email.slice(at + 1);
  if (!/^[\x21-\x7E]+$/.test(local)) return null;
  try {
    const ascii = new URL(`http://${domain}`).hostname;
    return /^[\x21-\x7E]+$/.test(ascii) && ascii.includes(".") ? `${local}@${ascii}` : null;
  } catch {
    return null;
  }
}
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type ContactField = keyof typeof CONTACT_LIMITS;
type ContactData = Record<ContactField, string> & { topic: ContactTopic; locale: "en" | "no" };
type MailCopy = Record<"subject" | "name" | "email" | "country" | "phone" | "message" | "language" | "address" | "city" | "topic", string> & { topics: Record<ContactTopic, string> };
export type ContactMail = { from: string; to: string[]; replyTo: string; subject: string; text: string };
export type ContactDependencies = {
  configured: boolean;
  turnstileRequired: boolean;
  turnstileConfigured: boolean;
  checkRateLimit: (ip: string) => Promise<{ allowed: boolean; retryAfter: number }>;
  verifyTurnstile: (token: string, ip: string, signal: AbortSignal) => Promise<{ success?: boolean; hostname?: string; action?: string }>;
  sendEmail: (mail: ContactMail, options: { idempotencyKey: string; signal: AbortSignal }) => Promise<{ data?: { id?: string } | null; error?: { name?: string; message?: string; statusCode?: number | null } | null }>;
  copy: (locale: "en" | "no") => MailCopy;
  /** `detail` carries the provider's reason (e.g. an unverified sender domain) for server logs. */
  log: (code: string, detail?: string) => void;
  timeoutMs?: number;
};

function reply(body: object, status: number, headers?: HeadersInit) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function normalize(value: string, multiline = false) {
  const controlsRemoved = Array.from(value.replace(/\r\n/g, "\n"))
    .map((character) => character.charCodeAt(0) >= 32 || (multiline && (character === "\n" || character === "\t")) ? character : " ")
    .join("");
  return controlsRemoved.trim();
}

async function boundedJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) throw new Error("too_long");
  if (!request.body) throw new Error("invalid_json");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const result = await reader.read();
      if (result.done) break;
      length += result.value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("too_long");
      }
      chunks.push(result.value);
    }
  } finally {
    reader.releaseLock();
  }
  const data = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { data.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data));
}

async function deadline<T>(operation: (signal: AbortSignal) => Promise<T>, milliseconds: number): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation(controller.signal),
      new Promise<never>((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(new Error("timeout")); }, milliseconds); }),
    ]);
  } finally { if (timer) clearTimeout(timer); }
}

export function createContactHandler(deps: ContactDependencies) {
  return async function handleContact(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return reply({ error: "invalid_origin" }, 403);
    if ((request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase() !== "application/json") return reply({ error: "invalid_content_type" }, 415);
    let parsed: unknown;
    try { parsed = await boundedJson(request); } catch (error) {
      const tooLong = error instanceof Error && error.message === "too_long";
      return reply({ error: tooLong ? "too_long" : "invalid_json" }, tooLong ? 413 : 400);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply({ error: "invalid_json" }, 400);
    const body = parsed as Record<string, unknown>;
    if (body.website !== undefined && typeof body.website !== "string") return reply({ error: "invalid_fields" }, 400);
    // Keep the bot trap indistinguishable from a successful submission.
    if (typeof body.website === "string" && body.website.length) return reply({ success: true }, 200);
    const data = {} as ContactData;
    for (const field of Object.keys(CONTACT_LIMITS) as ContactField[]) {
      if (body[field] !== undefined && typeof body[field] !== "string") return reply({ error: "invalid_fields", field }, 400);
      const raw = (body[field] ?? "") as string;
      if (raw.length > CONTACT_LIMITS[field]) return reply({ error: "too_long", field }, 413);
      data[field] = normalize(raw, field === "message" || field === "address");
    }
    if (body.topic !== undefined && !CONTACT_TOPICS.includes(body.topic as ContactTopic)) return reply({ error: "invalid_fields", field: "topic" }, 400);
    if (body.locale !== undefined && body.locale !== "en" && body.locale !== "no") return reply({ error: "invalid_fields", field: "locale" }, 400);
    data.topic = (body.topic ?? "general") as ContactTopic;
    data.locale = (body.locale ?? "en") as "en" | "no";
    for (const field of ["name", "email", "message", ...(data.topic === "quran" ? ["language", "address"] : [])]) {
      if (!data[field as ContactField]) return reply({ error: "missing_fields", field }, 400);
    }
    const replyTo = normalizeEmail(data.email);
    if (!replyTo) return reply({ error: "invalid_email", field: "email" }, 400);
    if (data.phone && !/^[0-9 +()\-]{1,15}$/.test(data.phone)) return reply({ error: "invalid_fields", field: "phone" }, 400);
    if (body.requestId !== undefined && (typeof body.requestId !== "string" || !UUID_RE.test(body.requestId))) return reply({ error: "invalid_fields", field: "requestId" }, 400);
    const token = body["cf-turnstile-response"];
    if (token !== undefined && (typeof token !== "string" || token.length > 2048)) return reply({ error: "turnstile_failed" }, 403);
    if (!deps.configured || (deps.turnstileRequired && !deps.turnstileConfigured)) {
      deps.log("contact_configuration_unavailable");
      return reply({ error: "mail_unavailable" }, 503);
    }
    const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    try {
      const limit = await deadline(() => deps.checkRateLimit(ip), deps.timeoutMs ?? 3000);
      if (!limit.allowed) return reply({ error: "rate_limited" }, 429, { "Retry-After": String(limit.retryAfter) });
    } catch {
      deps.log("contact_rate_limit_unavailable");
      return reply({ error: "mail_unavailable" }, 503);
    }
    if (deps.turnstileRequired) {
      if (!token) return reply({ error: "turnstile_missing" }, 403);
      try {
        const result = await deadline((signal) => deps.verifyTurnstile(token as string, ip, signal), deps.timeoutMs ?? 8000);
        if (result.success !== true || result.hostname !== url.hostname || result.action !== "contact") return reply({ error: "turnstile_failed" }, 403);
      } catch { return reply({ error: "turnstile_failed" }, 403); }
    }
    const copy = deps.copy(data.locale);
    const mail: ContactMail = {
      from: "Dawah Norway Website <noreply@dawahnorway.com>",
      to: ["info@dawahnorway.com"],
      replyTo,
      subject: `${copy.subject} — ${copy.topics[data.topic]} — ${data.name}`,
      text: [
        `${copy.topic}: ${copy.topics[data.topic]}`,
        ...(["name", "email", "country", "phone", "language", "address", "city"] as const).filter((field) => data[field]).map((field) => `${copy[field]}: ${data[field]}`),
        "", `${copy.message}:`, data.message,
      ].join("\n"),
    };
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(data)));
    const fingerprint = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const idempotencyKey = `contact/${body.requestId ?? crypto.randomUUID()}/${fingerprint}`;
    try {
      const result = await deadline((signal) => deps.sendEmail(mail, { idempotencyKey, signal }), deps.timeoutMs ?? 12000);
      if (result.error || typeof result.data?.id !== "string" || !result.data.id.trim()) {
        deps.log("contact_provider_rejected", result.error ? `${result.error.name ?? "error"} (${result.error.statusCode ?? "?"}): ${result.error.message ?? ""}` : "no message id returned");
        return reply({ error: "send_failed" }, 502);
      }
      return reply({ success: true }, 200);
    } catch {
      deps.log("contact_provider_unavailable");
      return reply({ error: "send_failed" }, 502);
    }
  };
}

// Reserve attempts synchronously within each worker instance, including local dev.
// KV adds cross-instance accounting; its get/put operations are not atomic.
const attempts = new Map<string, { count: number; resetAt: number }>();
export async function contactRateLimit(kv: { get(key: string): Promise<string | null>; put(key: string, value: string, options: { expirationTtl: number }): Promise<void> } | undefined, ip: string) {
  const now = Date.now();
  const previous = attempts.get(ip);
  const current = previous && previous.resetAt > now ? previous : { count: 0, resetAt: now + 3_600_000 };
  if (current.count >= 5) return { allowed: false, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
  if (!previous && attempts.size >= 10_000) {
    for (const [key, value] of attempts) if (value.resetAt <= now) attempts.delete(key);
    if (attempts.size >= 10_000) throw new Error("rate_limit_capacity");
  }
  current.count += 1;
  attempts.set(ip, current);
  if (kv) {
    const raw = await kv.get(`contact:${ip}`);
    const count = raw === null ? 0 : Number(raw);
    if (!Number.isFinite(count) || count < 0) throw new Error("rate_limit_invalid_state");
    if (count >= 5) return { allowed: false, retryAfter: 3600 };
    await kv.put(`contact:${ip}`, String(count + 1), { expirationTtl: 3600 });
  }
  return { allowed: true, retryAfter: 0 };
}
