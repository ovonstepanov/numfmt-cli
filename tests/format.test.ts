import test from "node:test";
import assert from "node:assert/strict";
import { formatNumber, parseNumericInput } from "../src/format.ts";

test("formats with default two decimals and grouping", () => {
  assert.equal(formatNumber(1234567.891), "1,234,567.89");
});

test("respects decimals and no-group", () => {
  assert.equal(formatNumber("-98765.4", { decimals: 1, grouping: false }), "-98765.4");
});

test("supports custom separators", () => {
  assert.equal(
    formatNumber("1234.5", { decimals: 2, groupSeparator: " ", decimalSeparator: "," }),
    "1 234,50",
  );
});

test("accepts exponent notation", () => {
  assert.equal(parseNumericInput("1.2e3"), 1200);
  assert.equal(formatNumber("1.2e3", { decimals: 0 }), "1,200");
});

test("rejects invalid numbers and options", () => {
  assert.throws(() => parseNumericInput("12x"), /invalid number/);
  assert.throws(() => formatNumber("Infinity"), /invalid number/);
  assert.throws(() => formatNumber(1, { decimals: 21 }), /decimals/);
  assert.throws(() => formatNumber(1, { groupSeparator: "" }), /separators/);
});
