import test from "node:test";
import assert from "node:assert/strict";
import { Resend } from "resend";
import { createContactHandler, contactRateLimit } from "./contact.ts";
import { validateContact, normalizeEmail } from "./contact-rules.ts";

const requestId = "2a39a9ae-c6db-4f06-8f33-c908a9274677";
const valid = { name: "Ada Example", email: "ada@example.test", message: "A question about the local activities.", topic: "general", locale: "en", requestId, "cf-turnstile-response": "test-token" };
const copy = { subject: "Message", name: "Name", email: "Email", country: "Country", phone: "Phone", message: "Message", language: "Language", address: "Address", city: "City", topic: "Topic", topics: { general: "Question", quran: "Quran request", mentor: "Mentor", "prayer-mat": "Prayer mat", volunteer: "Volunteer" } };
function request(body, options = {}) {
  return new Request("https://www.dawahnorway.com/api/contact", { method: "POST", headers: { "content-type": "application/json", ...options.headers }, body: JSON.stringify(body), ...options });
}
function setup(overrides = {}) {
  const sent = [];
  const logs = [];
  const deps = {
    configured: true, turnstileRequired: true, turnstileConfigured: true,
    checkRateLimit: async () => ({ allowed: true, retryAfter: 0 }),
    verifyTurnstile: async () => ({ success: true, hostname: "www.dawahnorway.com", action: "contact" }),
    sendEmail: async (mail, options) => { sent.push({ mail, options }); return { data: { id: "provider-test-id" }, error: null }; },
    copy: () => copy, log: (code) => logs.push(code), ...overrides,
  };
  return { handle: createContactHandler(deps), sent, logs };
}

for (const body of [null, [], 42, true, "text"]) {
  test(`non-object body ${JSON.stringify(body)} returns 400 without provider access`, async () => {
    const { handle, sent } = setup(); const response = await handle(request(body));
    assert.equal(response.status, 400); assert.equal((await response.json()).error, "invalid_json"); assert.equal(sent.length, 0);
  });
}
test("malformed JSON and oversized request bodies fail before delivery", async () => {
  const { handle, sent } = setup();
  const broken = await handle(new Request("https://www.dawahnorway.com/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: "{" }));
  assert.equal(broken.status, 400);
  const huge = await handle(request({ ...valid, padding: "x".repeat(17000) })); assert.equal(huge.status, 413);
  assert.equal(sent.length, 0);
});
test("wrong content type and cross-origin submission are rejected", async () => {
  const { handle } = setup();
  assert.equal((await handle(request(valid, { headers: { "content-type": "text/plain" } }))).status, 415);
  assert.equal((await handle(request(valid, { headers: { "content-type": "application/json", origin: "https://unrelated.example" } }))).status, 403);
});
for (const change of [{ name: " \n\0\t " }, { message: "\r\n\0   " }, { name: 2 }, { email: "ada\n@example.test" }, { phone: "call-me" }, { topic: "unknown" }, { locale: "xx" }, { requestId: "arbitrary" }, { message: "a".repeat(1501) }]) {
  test(`invalid fields ${JSON.stringify(change).slice(0, 65)} never send mail`, async () => {
    const { handle, sent } = setup(); const response = await handle(request({ ...valid, ...change }));
    assert(response.status === 400 || response.status === 413); assert.equal(sent.length, 0);
  });
}
test("Quran requests require language and address at the server", async () => {
  const { handle, sent } = setup();
  const response = await handle(request({ ...valid, topic: "quran" }));
  assert.equal(response.status, 400); assert.equal((await response.json()).field, "language"); assert.equal(sent.length, 0);
});
test("topic and all request details reach the email, with fixed recipient and reply-to", async () => {
  const { handle, sent } = setup();
  const response = await handle(request({ ...valid, topic: "quran", language: "Norsk", address: "Testveien 1\n0001 Oslo", city: "Oslo" }));
  assert.equal(response.status, 200); assert.deepEqual(await response.json(), { success: true });
  assert.deepEqual(sent[0].mail.to, ["info@dawahnorway.com"]); assert.equal(sent[0].mail.replyTo, valid.email);
  assert.match(sent[0].mail.subject, /Quran request/); assert.match(sent[0].mail.text, /Language: Norsk/); assert.match(sent[0].mail.text, /Address: Testveien 1\n0001 Oslo/);
});
test("missing mail or CAPTCHA configuration fails closed", async () => {
  for (const overrides of [{ configured: false }, { turnstileConfigured: false }]) {
    const { handle, sent } = setup(overrides); const response = await handle(request(valid));
    assert.equal(response.status, 503); assert.equal(sent.length, 0);
  }
});
test("CAPTCHA must have a token, positive result, correct hostname and action", async () => {
  const missing = setup(); assert.equal((await missing.handle(request({ ...valid, "cf-turnstile-response": "" }))).status, 403);
  for (const result of [{ success: false }, { success: true, hostname: "attacker.example", action: "contact" }, { success: true, hostname: "www.dawahnorway.com", action: "other" }]) {
    const { handle, sent } = setup({ verifyTurnstile: async () => result }); assert.equal((await handle(request(valid))).status, 403); assert.equal(sent.length, 0);
  }
});
test("provider error object and missing provider receipt cannot produce success", async () => {
  for (const result of [{ data: null, error: { name: "validation_error", statusCode: 422 } }, { data: null, error: null }, { data: {}, error: null }, { data: { id: " " }, error: null }]) {
    const { handle, logs } = setup({ sendEmail: async () => result }); const response = await handle(request(valid));
    assert.equal(response.status, 502); assert.deepEqual(await response.json(), { error: "send_failed" }); assert.deepEqual(logs, ["contact_provider_rejected"]);
  }
});
test("real installed Resend SDK error shape is rejected without external network", async () => {
  const originalFetch = globalThis.fetch; let requests = 0;
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), "https://api.resend.com/emails"); requests++;
    assert.match(new Headers(options.headers).get("Idempotency-Key"), /^contact\//);
    return Response.json({ name: "validation_error", message: "Provider test rejection" }, { status: 422 });
  };
  try {
    const resend = new Resend("re_unit_test_not_a_real_key");
    const { handle } = setup({ sendEmail: (mail, options) => resend.emails.send(mail, options) });
    const response = await handle(request(valid)); assert.equal(response.status, 502); assert.equal(requests, 1);
  } finally { globalThis.fetch = originalFetch; }
});
test("provider timeout returns failure and aborts the provider request", async () => {
  let signal; const { handle } = setup({ timeoutMs: 20, sendEmail: async (_, options) => { signal = options.signal; return new Promise(() => {}); } });
  const response = await handle(request(valid)); assert.equal(response.status, 502); assert.equal(signal.aborted, true);
});
test("CAPTCHA timeout aborts verification and never calls the provider", async () => {
  let signal; const { handle, sent } = setup({ timeoutMs: 20, verifyTurnstile: async (_, __, inputSignal) => { signal = inputSignal; return new Promise(() => {}); } });
  const response = await handle(request(valid)); assert.equal(response.status, 403); assert.equal(signal.aborted, true); assert.equal(sent.length, 0);
});
test("same attempt and payload retain provider idempotency across token refresh", async () => {
  const { handle, sent } = setup();
  await handle(request(valid)); await handle(request({ ...valid, "cf-turnstile-response": "new-token" }));
  assert.equal(sent[0].options.idempotencyKey, sent[1].options.idempotencyKey);
  await handle(request({ ...valid, message: "A different question." })); assert.notEqual(sent[0].options.idempotencyKey, sent[2].options.idempotencyKey);
});
test("rate limit outages fail closed and exhausted limits return retry-after", async () => {
  const unavailable = setup({ checkRateLimit: async () => { throw new Error("KV unavailable"); } }); assert.equal((await unavailable.handle(request(valid))).status, 503); assert.equal(unavailable.sent.length, 0);
  const blocked = setup({ checkRateLimit: async () => ({ allowed: false, retryAfter: 120 }) }); const response = await blocked.handle(request(valid)); assert.equal(response.status, 429); assert.equal(response.headers.get("retry-after"), "120");
});
test("fallback limiter caps simultaneous attempts even without KV", async () => {
  const results = await Promise.all(Array.from({ length: 8 }, () => contactRateLimit(undefined, `unit-test-${requestId}`)));
  assert.equal(results.filter((result) => result.allowed).length, 5);
});
test("honeypot never calls CAPTCHA or email delivery", async () => {
  const { handle, sent } = setup({ verifyTurnstile: async () => { throw new Error("Must not verify"); } });
  const response = await handle(request({ website: "spam.example" })); assert.equal(response.status, 200); assert.equal(sent.length, 0);
});

test("rejects an email whose local part is not ASCII (mail providers refuse it)", async () => {
  const { handle, sent } = setup(); const response = await handle(request({ ...valid, email: "aaşb@example.com" }));
  assert.equal(response.status, 400); assert.deepEqual(await response.json(), { error: "invalid_email", field: "email" }); assert.equal(sent.length, 0);
});

test("converts an internationalised domain to punycode for reply-to", async () => {
  const { handle, sent } = setup(); const response = await handle(request({ ...valid, email: "ola@blåbær.no" }));
  assert.equal(response.status, 200); assert.equal(sent[0].mail.replyTo, `ola@${new URL("http://blåbær.no").hostname}`); assert.match(sent[0].mail.replyTo, /^ola@xn--[a-z0-9-]+\.no$/);
});

test("shared rules: lengths, names, phones, links and Quran fields", () => {
  const ok = { name: "Ola Nordmann", email: "ola@example.no", message: "Jeg har et spørsmål om islam." };
  assert.deepEqual(validateContact(ok, "general"), {});
  assert.deepEqual(validateContact({ ...ok, name: "Å" }, "general"), { name: "too_short" });
  assert.deepEqual(validateContact({ ...ok, name: "Ola 123" }, "general"), { name: "invalid" });
  assert.deepEqual(validateContact({ ...ok, name: "Ærlig Øyvind-Åse O'Neil" }, "general"), {});
  assert.deepEqual(validateContact({ ...ok, message: "Hei" }, "general"), { message: "too_short" });
  assert.deepEqual(validateContact({ ...ok, message: "x".repeat(1501) }, "general"), { message: "too_long" });
  assert.deepEqual(validateContact({ ...ok, message: "a http://a.no b http://b.no c www.c.no d https://d.no" }, "general"), { message: "too_many_links" });
  assert.deepEqual(validateContact({ ...ok, phone: "+47 489 20 006" }, "general"), {});
  assert.deepEqual(validateContact({ ...ok, phone: "12345" }, "general"), { phone: "invalid" });
  assert.deepEqual(validateContact({ ...ok, phone: "call me" }, "general"), { phone: "invalid" });
  assert.deepEqual(validateContact({ ...ok, country: "Norge" }, "general"), {});
  assert.deepEqual(validateContact({ ...ok, country: "<script>" }, "general"), { country: "invalid" });
  assert.deepEqual(validateContact(ok, "quran"), { language: "required", address: "required" });
  assert.deepEqual(validateContact({ ...ok, language: "Norsk", address: "Kort" }, "quran"), { address: "too_short" });
});

test("shared rules: email shape matches what mail providers accept", () => {
  for (const good of ["ola@example.no", "ola.nordmann+koran@post.example.com", "ola@blåbær.no"]) assert.ok(normalizeEmail(good), good);
  for (const bad of ["ola", "ola@", "@example.no", "ola@example", "ola..n@example.no", ".ola@example.no", "ola.@example.no", "ola@-example.no", "ola@example..no", "ola@example.c", "aaşb@example.com", `${"a".repeat(65)}@example.no`, `ola@${"a".repeat(95)}.no`, "ola nordmann@example.no"]) assert.equal(normalizeEmail(bad), null, bad);
});

test("server reports the failing field and reason from the shared rules", async () => {
  const { handle, sent } = setup();
  const response = await handle(request({ ...valid, message: "Hei" }));
  assert.equal(response.status, 400); assert.deepEqual(await response.json(), { error: "invalid_field", field: "message", reason: "too_short" }); assert.equal(sent.length, 0);
});
