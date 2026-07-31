# numfmt-cli

A small TypeScript CLI for formatting numbers with locale-independent thousands separators. It uses a comma for groups and a dot for decimals by default, with no runtime dependencies.

## Why

`Intl.NumberFormat` is the right tool when locale rules matter. This project is for logs, fixtures, and command output where the same input should produce the same text everywhere.

## Behavior

- Groups the integer part in threes: `1234567.891` becomes `1,234,567.89`.
- Defaults to two decimal places; `--decimals` accepts integers from `0` to `20`.
- Rounds through `Number.prototype.toFixed`, so normal JavaScript rounding applies.
- Accepts leading `+`/`-`, plain decimals, and exponent notation such as `1.2e3`.
- Rejects empty input, `NaN`, `Infinity`, and unknown flags with exit code `2`.
- `--no-group` prints `1234567.89` without separators.
- The formatter is also exported as a function for scripts that do not need the CLI.

## Usage

```sh
node --experimental-strip-types src/numfmt.ts 1234567.891 --decimals 2
# 1,234,567.89
```

```sh
node --experimental-strip-types src/numfmt.ts -98765.4 --decimals 1 --no-group
# -98765.4
```

## Library use

```ts
import { formatNumber } from './src/format.ts';

formatNumber(1234.5, { decimals: 1 }); // '1,234.5'
formatNumber('1234.5', { grouping: false }); // '1234.50'
```

## Caveats

- This is not a locale-aware formatter. It does not insert non-breaking spaces or use local decimal marks.
- Very large numbers that JavaScript renders in exponential notation are not expanded.
- The CLI exits `2` for invalid input and `0` on success.

## Tests

```sh
npm test
```
