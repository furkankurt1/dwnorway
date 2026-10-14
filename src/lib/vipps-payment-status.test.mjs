import assert from "node:assert/strict";
import test from "node:test";
import { isVippsPaymentCaptured } from "./vipps-payment-status.ts";

const paid = {
  state: "AUTHORIZED",
  amount: { currency: "NOK", value: 20000 },
  aggregate: {
    capturedAmount: { currency: "NOK", value: 20000 },
    refundedAmount: { currency: "NOK", value: 0 },
  },
};

test("confirms a fully captured, unrefunded NOK donation", () => {
  assert.equal(isVippsPaymentCaptured(paid), true);
});

test("cancelled, expired and pending payments never confirm success", () => {
  for (const state of ["TERMINATED", "ABORTED", "EXPIRED", "CREATED", undefined]) {
    assert.equal(isVippsPaymentCaptured({ ...paid, state }), false, state);
  }
});

test("authorization alone, partial capture and refunds never confirm full receipt", () => {
  assert.equal(isVippsPaymentCaptured({ state: "AUTHORIZED" }), false);
  for (const value of [0, 10000, 20001]) {
    assert.equal(isVippsPaymentCaptured({ ...paid, aggregate: { ...paid.aggregate, capturedAmount: { currency: "NOK", value } } }), false);
  }
  for (const value of [1, 20000]) {
    assert.equal(isVippsPaymentCaptured({ ...paid, aggregate: { ...paid.aggregate, refundedAmount: { currency: "NOK", value } } }), false);
  }
});

test("missing or inconsistent money values fail closed", () => {
  for (const payment of [
    {},
    { ...paid, amount: undefined },
    { ...paid, amount: { currency: "DKK", value: 20000 } },
    { ...paid, amount: { currency: "NOK", value: 0 } },
    { ...paid, aggregate: {} },
    { ...paid, aggregate: { ...paid.aggregate, capturedAmount: { currency: "EUR", value: 20000 } } },
    { ...paid, aggregate: { ...paid.aggregate, refundedAmount: undefined } },
  ]) assert.equal(isVippsPaymentCaptured(payment), false);
});
