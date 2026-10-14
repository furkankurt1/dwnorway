import assert from "node:assert/strict";
import test from "node:test";
import { createHash, createHmac } from "node:crypto";
import { verifyVippsWebhook, handleVippsWebhook } from "./vipps-webhook.ts";
import { createVippsReference, verifyVippsReference } from "./vipps-once.ts";

const webhookSecret = "unit-test-webhook-secret-not-a-real-secret==";
const paymentSecret = "unit-test-payment-secret-not-a-real-secret";
const reference = createVippsReference(200, paymentSecret);
const event = { msn: "123456", reference, pspReference: "test-operation", name: "AUTHORIZED", amount: { currency: "NOK", value: 20000 }, timestamp: "2023-03-30T08:38:32Z", success: true };
function request(value = event, overrides = {}) {
  const body = typeof value === "string" ? value : JSON.stringify(value);
  const host = "www.example.test";
  const date = "Thu, 30 Mar 2023 08:38:32 GMT";
  const hash = createHash("sha256").update(body).digest("base64");
  const signature = createHmac("sha256", webhookSecret).update(`POST\n/api/vipps/webhook\n${date};${host};${hash}`).digest("base64");
  return new Request(`https://${host}/api/vipps/webhook`, { method: "POST", body, headers: { host, "x-ms-date": date, "x-ms-content-sha256": hash, authorization: `HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=${signature}`, ...overrides } });
}
function setup(outcome = "captured") {
  const calls = [];
  return { calls, deps: { webhookSecret, paymentSecret, merchantSerialNumber: "123456", expectedHost: "www.example.test", verifyReference: (value) => verifyVippsReference(value, paymentSecret), finalize: async (value) => { calls.push(value); return outcome; } } };
}

test("documented merchant HMAC algorithm verifies a fixed vector with raw UTF-8 secret and LF delimiters", () => {
  const body = '{"some-unique-content":"ee6e441b-cc4a-46f8-895d-a5af79bcc233/hello-world"}';
  // The guide's illustrative signature differs from the result of its own JS
  // algorithm for this payload/secret. Pin the independently recomputed vector.
  const req = new Request("https://webhook.site/e2cee29b-012e-4f1d-8ef4-e95fd74a7a63", { method: "POST", body, headers: { host: "webhook.site", "x-ms-date": "Thu, 30 Mar 2023 08:38:32 GMT", "x-ms-content-sha256": "lNlsp1XA03N34HrQsVzPgJKtC+r7l/RBF4V3JQUWMj4=", authorization: "HMAC-SHA256 SignedHeaders=x-ms-date;host;x-ms-content-sha256&Signature=u4zz3dyO3c3xJwl36rPpn1n7WF75u6r2epjH70MZTGM=" } });
  assert.equal(verifyVippsWebhook(req, body, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==", "webhook.site"), true);
  assert.equal(verifyVippsWebhook(req, `${body} `, webhookSecret, "webhook.site"), false);
});

test("authenticated owned authorization is finalized; delayed retry timestamps remain accepted", async () => {
  const { deps, calls } = setup();
  assert.equal((await handleVippsWebhook(request(), deps)).status, 200);
  assert.deepEqual(calls, [reference]);
});

test("unsigned, changed-body, changed-host and changed-path requests never finalize", async () => {
  const cases = [request(event, { authorization: "invalid" }), request(event, { "x-ms-content-sha256": "changed" }), request(event, { host: "attacker.test" })];
  const path = request();
  cases.push(new Request("https://www.example.test/other-path", { method: "POST", headers: path.headers, body: JSON.stringify(event) }));
  for (const req of cases) {
    const { deps, calls } = setup();
    assert.equal((await handleVippsWebhook(req, deps)).status, 401);
    assert.equal(calls.length, 0);
  }
});

test("wrong merchant and changed signed amount cannot finalize", async () => {
  for (const [value, status] of [[{ ...event, msn: "another-merchant" }, 403], [{ ...event, amount: { currency: "NOK", value: 30000 } }, 400]]) {
    const { deps, calls } = setup();
    assert.equal((await handleVippsWebhook(request(value), deps)).status, status);
    assert.equal(calls.length, 0);
  }
});

test("irrelevant, unsuccessful, legacy and foreign events are acknowledged without capture", async () => {
  for (const value of [{ ...event, name: "CAPTURED" }, { ...event, success: false }, { ...event, reference: "legacy-reference" }, { ...event, reference: createVippsReference(200, "foreign") }]) {
    const { deps, calls } = setup();
    assert.equal((await handleVippsWebhook(request(value), deps)).status, 200);
    assert.equal(calls.length, 0);
  }
});

test("temporary processing outcomes return 503 for provider retry", async () => {
  for (const outcome of ["retry", "pending"]) {
    assert.equal((await handleVippsWebhook(request(), setup(outcome).deps)).status, 503);
  }
  assert.equal((await handleVippsWebhook(request(), setup("rejected").deps)).status, 200);
});

test("unconfigured and oversized requests cannot cause provider work", async () => {
  const { deps, calls } = setup();
  assert.equal((await handleVippsWebhook(request(), { ...deps, webhookSecret: undefined })).status, 503);
  assert.equal((await handleVippsWebhook(request("a".repeat(65537)), deps)).status, 413);
  assert.equal(calls.length, 0);
});
