import assert from "node:assert/strict";
import test from "node:test";
import { createVippsReference, verifyVippsReference, finalizeVippsPayment, vippsOperationKey, isVippsRedirectUrl } from "./vipps-once.ts";

const secret = "unit-test-payment-key-not-a-real-credential";
const reference = createVippsReference(200, secret);
const money = (value) => ({ currency: "NOK", value });
const aggregate = (captured = 0) => ({ authorizedAmount: money(20000), capturedAmount: money(captured), cancelledAmount: money(0), refundedAmount: money(0) });
const payment = (captured = 0) => ({ reference, state: "AUTHORIZED", amount: money(20000), aggregate: aggregate(captured) });
const json = (value, status = 200) => Response.json(value, { status });
const deps = (fetch) => ({ secret, baseUrl: "https://provider.invalid", fetch, getHeaders: async () => ({ "Content-Type": "application/json" }) });

test("redirect validation accepts documented landing hosts only for the right environment", () => {
  for (const host of ["api.vipps.no", "pay.vipps.no"]) assert.equal(isVippsRedirectUrl(`https://${host}/payment?token=example`, "https://api.vipps.no"), true);
  for (const host of ["apitest.vipps.no", "pay-mt.vipps.no"]) {
    assert.equal(isVippsRedirectUrl(`https://${host}/payment`, "https://apitest.vipps.no"), true);
    assert.equal(isVippsRedirectUrl(`https://${host}/payment`, "https://api.vipps.no"), false);
  }
  for (const value of [undefined, "", "javascript:alert(1)", "http://api.vipps.no/payment", "https://api.vipps.no.evil.test/payment", "https://evil.test/payment", "https://user:password@api.vipps.no/payment", "https://api.vipps.no:8443/payment", "https://api.vipps.no/payment"]) {
    assert.equal(isVippsRedirectUrl(value, "https://apitest.vipps.no"), false);
  }
});

test("signed references preserve amount, are unguessable, and fit provider format", () => {
  for (const amount of [10, 11, 200, 100000]) {
    const value = createVippsReference(amount, secret);
    assert.match(value, /^[a-zA-Z0-9-]{8,64}$/);
    assert.equal(verifyVippsReference(value, secret), amount);
    assert.notEqual(value, createVippsReference(amount, secret));
    assert.equal(verifyVippsReference(value, "another-key"), null);
    assert.equal(verifyVippsReference(value.replace(/.$/, value.endsWith("0") ? "1" : "0"), secret), null);
    assert.ok(vippsOperationKey(value, "capture").length <= 50);
  }
  assert.equal(verifyVippsReference(reference.replace("dn1-5k-", "dn1-rs-"), secret), null);
});

test("legacy, malformed and foreign references never reach provider", async () => {
  for (const value of ["", "e64fe981-2e9a-4e74-9d4a-3f0d190c34bc", "../payments/anything", createVippsReference(200, "foreign")]) {
    assert.equal(await finalizeVippsPayment(value, deps(() => { throw new Error("Must not call provider"); })), "rejected");
  }
});

test("authorized owned donation captures its signed amount with stable idempotency", async () => {
  const calls = [];
  const result = await finalizeVippsPayment(reference, deps(async (url, options) => {
    calls.push({ url, options });
    return url.endsWith("/capture") ? json({ aggregate: aggregate(20000) }) : json(payment());
  }));
  assert.equal(result, "captured");
  assert.equal(calls.length, 2);
  assert.equal(calls[1].options.headers["Idempotency-Key"], vippsOperationKey(reference, "capture"));
  assert.deepEqual(JSON.parse(calls[1].options.body), { modificationAmount: money(20000) });
  assert.equal(calls[0].options.signal, calls[1].options.signal);
});

test("already captured payment is acknowledged without another capture", async () => {
  let calls = 0;
  assert.equal(await finalizeVippsPayment(reference, deps(async () => { calls++; return json(payment(20000)); })), "captured");
  assert.equal(calls, 1);
});

test("unapproved or terminal payments never capture", async () => {
  for (const state of ["CREATED", "TERMINATED", "ABORTED", "EXPIRED", undefined]) {
    let calls = 0;
    assert.equal(await finalizeVippsPayment(reference, deps(async () => { calls++; return json({ ...payment(), state }); })), state === "CREATED" ? "pending" : "rejected");
    assert.equal(calls, 1);
  }
});

test("amount, currency, reference, refund, cancellation and partial-capture mismatches fail closed", async () => {
  const invalid = [
    { ...payment(), reference: "other-reference" },
    { ...payment(), amount: money(30000) },
    { ...payment(), amount: { currency: "EUR", value: 20000 } },
    { ...payment(), aggregate: { ...aggregate(), authorizedAmount: money(30000) } },
    { ...payment(), aggregate: { ...aggregate(), refundedAmount: money(1) } },
    { ...payment(), aggregate: { ...aggregate(), cancelledAmount: money(20000) } },
    payment(10000),
    { ...payment(), aggregate: undefined },
    null,
  ];
  for (const value of invalid) {
    let calls = 0;
    assert.equal(await finalizeVippsPayment(reference, deps(async () => { calls++; return json(value); })), "rejected");
    assert.equal(calls, 1);
  }
});

test("ambiguous connection failure reconciles a capture that actually completed", async () => {
  let captured = false;
  let posts = 0;
  const result = await finalizeVippsPayment(reference, deps(async (url) => {
    if (url.endsWith("/capture")) { posts++; captured = true; throw new Error("Connection lost after processing"); }
    return json(payment(captured ? 20000 : 0));
  }));
  assert.equal(result, "captured");
  assert.equal(posts, 1);
});

test("ambiguous failures without confirmed capture stay retryable and reuse key and body", async () => {
  const posts = [];
  const handler = deps(async (url, options) => {
    if (!url.endsWith("/capture")) return json(payment());
    posts.push({ key: options.headers["Idempotency-Key"], body: options.body });
    return posts.length === 1 ? json({ error: "temporary" }, 503) : json({ aggregate: aggregate(20000) });
  });
  assert.equal(await finalizeVippsPayment(reference, handler), "retry");
  assert.equal(await finalizeVippsPayment(reference, handler), "captured");
  assert.equal(posts.length, 2);
  assert.deepEqual(posts[0], posts[1]);
});

test("concurrent callback and webhook use provider idempotency for one financial operation", async () => {
  const processed = new Map();
  let financialOperations = 0;
  const keys = [];
  const handler = deps(async (url, options) => {
    if (!url.endsWith("/capture")) return json(payment());
    const key = options.headers["Idempotency-Key"];
    keys.push(key);
    if (!processed.has(key)) { processed.set(key, options.body); financialOperations++; }
    assert.equal(processed.get(key), options.body);
    return json({ aggregate: aggregate(20000) });
  });
  assert.deepEqual(await Promise.all([finalizeVippsPayment(reference, handler), finalizeVippsPayment(reference, handler)]), ["captured", "captured"]);
  assert.equal(keys.length, 2);
  assert.equal(keys[0], keys[1]);
  assert.equal(financialOperations, 1);
});

test("HTTP success with wrong capture aggregate cannot claim success", async () => {
  assert.equal(await finalizeVippsPayment(reference, deps(async (url) => url.endsWith("/capture") ? json({ aggregate: aggregate(10000) }) : json(payment()))), "retry");
});

test("provider read and authentication failures are retryable without capture", async () => {
  assert.equal(await finalizeVippsPayment(reference, deps(async () => json({}, 503))), "retry");
  assert.equal(await finalizeVippsPayment(reference, { ...deps(() => { throw new Error("Must not fetch"); }), getHeaders: async () => { throw new Error("Token unavailable"); } }), "retry");
});
