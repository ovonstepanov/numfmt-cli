#!/usr/bin/env node
import process from "node:process";
import { pathToFileURL } from "node:url";
import { formatNumber, parseNumericInput } from "./format.ts";

const HELP = `Usage: numfmt <number> [--decimals N] [--no-group]

Format a number with locale-independent thousands separators.

Options:
  --decimals N   Digits after the decimal point (0-20, default 2)
  --no-group     Disable thousands separators
  -h, --help     Show this help

Examples:
  numfmt 1234567.891 --decimals 2
  numfmt -98765.4 --decimals 1 --no-group
`;

export type CliOptions = {
  decimals: number;
  grouping: boolean;
  help: boolean;
  value: string | null;
};

function parseDecimals(raw: string): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 20) {
    throw new RangeError("--decimals must be an integer between 0 and 20");
  }
  return value;
}

function isNumberToken(token: string): boolean {
  try {
    parseNumericInput(token);
    return true;
  } catch {
    return false;
  }
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    decimals: 2,
    grouping: true,
    help: false,
    value: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      options.help = true;
      continue;
    }
    if (arg === "--no-group") {
      options.grouping = false;
      continue;
    }
    if (arg === "--decimals") {
      const raw = argv[index + 1];
      if (raw === undefined) {
        throw new RangeError("--decimals requires a value");
      }
      options.decimals = parseDecimals(raw);
      index += 1;
      continue;
    }
    if (arg.startsWith("--decimals=")) {
      options.decimals = parseDecimals(arg.slice("--decimals=".length));
      continue;
    }
    if (arg.startsWith("-") && !isNumberToken(arg)) {
      throw new RangeError(`unknown option: ${arg}`);
    }
    if (options.value !== null) {
      throw new RangeError(`unexpected argument: ${arg}`);
    }
    parseNumericInput(arg);
    options.value = arg;
  }
  return options;
}

export function run(argv: string[]): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      process.stdout.write(HELP);
      return 0;
    }
    if (options.value === null) {
      process.stderr.write("numfmt: missing number\n");
      return 2;
    }
    const text = formatNumber(options.value, {
      decimals: options.decimals,
      grouping: options.grouping,
    });
    process.stdout.write(`${text}\n`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`numfmt: ${message}\n`);
    return 2;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
