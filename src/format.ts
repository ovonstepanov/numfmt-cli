const NUMERIC_INPUT = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

export type FormatOptions = {
  decimals?: number;
  grouping?: boolean;
  groupSeparator?: string;
  decimalSeparator?: string;
};

export function parseNumericInput(input: string): number {
  const text = input.trim();
  if (!NUMERIC_INPUT.test(text)) {
    throw new RangeError(`invalid number: ${input}`);
  }
  const value = Number(text);
  if (!Number.isFinite(value)) {
    throw new RangeError(`invalid number: ${input}`);
  }
  return value;
}

function resolveOptions(options: FormatOptions): Required<FormatOptions> {
  const decimals = options.decimals ?? 2;
  const grouping = options.grouping ?? true;
  const groupSeparator = options.groupSeparator ?? ",";
  const decimalSeparator = options.decimalSeparator ?? ".";
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20) {
    throw new RangeError("decimals must be an integer between 0 and 20");
  }
  if (groupSeparator.length !== 1 || decimalSeparator.length !== 1) {
    throw new RangeError("separators must be one character");
  }
  if (groupSeparator === decimalSeparator) {
    throw new RangeError("separators must differ");
  }
  return { decimals, grouping, groupSeparator, decimalSeparator };
}

function groupDigits(whole: string, separator: string): string {
  let grouped = "";
  let count = 0;
  for (let index = whole.length - 1; index >= 0; index -= 1) {
    grouped = whole[index] + grouped;
    count += 1;
    if (count % 3 === 0 && index > 0) {
      grouped = separator + grouped;
    }
  }
  return grouped;
}

export function formatNumber(value: number | string, options: FormatOptions = {}): string {
  const settings = resolveOptions(options);
  const numeric = typeof value === "number" ? value : parseNumericInput(value);
  if (!Number.isFinite(numeric)) {
    throw new RangeError("value must be finite");
  }
  const negative = numeric < 0;
  const fixed = Math.abs(numeric).toFixed(settings.decimals);
  if (fixed.includes("e") || fixed.includes("E")) {
    throw new RangeError("value is too large to format");
  }
  const [whole, fraction] = fixed.split(".");
  const grouped = settings.grouping ? groupDigits(whole, settings.groupSeparator) : whole;
  const body = fraction === undefined ? grouped : `${grouped}${settings.decimalSeparator}${fraction}`;
  return `${negative ? "-" : ""}${body}`;
}
