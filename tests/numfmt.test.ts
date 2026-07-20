import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { parseArgs } from "../src/numfmt.ts";

function runCli(args: string[]) {
  return spawnSync(process.execPath, ["--experimental-strip-types", "src/numfmt.ts", ...args], {
    encoding: "utf8",
  });
}

test("parseArgs applies defaults", () => {
  const options = parseArgs(["1234.5"]);
  assert.equal(options.value, "1234.5");
  assert.equal(options.decimals, 2);
  assert.equal(options.grouping, true);
});

test("parseArgs accepts decimals and no-group", () => {
  const options = parseArgs(["1234.5", "--decimals", "0", "--no-group"]);
  assert.equal(options.decimals, 0);
  assert.equal(options.grouping, false);
});

test("parseArgs rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--wat"]), /unknown option/);
});

test("cli formats a number", () => {
  const result = runCli(["1234567.891", "--decimals", "2"]);
  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), "1,234,567.89");
});

test("cli reports invalid input", () => {
  const result = runCli(["abc"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /invalid number/);
});
