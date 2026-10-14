import assert from "node:assert/strict";
import test from "node:test";
import { isValidDonationAmount, parseDonationAmount } from "./donation-amount.ts";

test("accepts whole NOK amounts including both limits", () => {
  for (const [input, expected] of [["10", 10], ["11", 11], ["100", 100], ["100000", 100000], [" 250 ", 250], ["00200", 200]]) {
    assert.equal(parseDonationAmount(input), expected, input);
  }
});

test("rejects decimal, exponent and formatted input without changing its amount", () => {
  for (const input of ["100.99", "100.00", "1e3", "1E3", "100,99", "1,000", "1 000", "+100", "-100", "0x64", "100abc", "NaN", "Infinity"]) {
    assert.equal(parseDonationAmount(input), null, input);
  }
});

test("rejects missing, out-of-range and unsafe amounts", () => {
  for (const input of ["", " ", "0", "9", "100001", "9007199254740993", "9".repeat(400)]) {
    assert.equal(parseDonationAmount(input), null, input);
  }
});

test("server validation accepts only integer numbers within the same limits", () => {
  for (const value of [undefined, null, "100", NaN, Infinity, -100, 0, 9, 100.99, 100001]) {
    assert.equal(isValidDonationAmount(value), false, String(value));
  }
  for (const value of [10, 11, 200, 100000]) assert.equal(isValidDonationAmount(value), true);
});
