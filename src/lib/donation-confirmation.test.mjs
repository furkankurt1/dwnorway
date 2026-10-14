import assert from "node:assert/strict";
import test from "node:test";
import { createDonationConfirmation, verifyDonationConfirmation } from "./donation-confirmation.ts";

const secret = "unit-test-signing-material-not-a-provider-credential";
const now = 1800000000000;

test("only a signed, unexpired confirmation verifies", async () => {
  const token = await createDonationConfirmation(secret, now);
  assert.equal(await verifyDonationConfirmation(token, secret, now), true);
  assert.equal(await verifyDonationConfirmation(token, secret, now + 599000), true);
  assert.equal(await verifyDonationConfirmation(token, secret, now + 600000), false);
});

test("missing, forged and altered confirmations fail closed", async () => {
  const token = await createDonationConfirmation(secret, now);
  for (const invalid of [undefined, "", "true", "1.abc", `${token}.extra`, token.replace(/^./, "9"), `${token.slice(0, -2)}aa`]) {
    assert.equal(await verifyDonationConfirmation(invalid, secret, now), false);
  }
  assert.equal(await verifyDonationConfirmation(token, "different-secret", now), false);
  assert.equal(await verifyDonationConfirmation(token, undefined, now), false);
});
