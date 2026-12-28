# Assignment 12: Quantity selector evidence

## Browser checks (web build, 390 px wide)

| # | Acceptance case | Observed |
| --- | --- | --- |
| 1 | ADD → 1 → plus → 2 → minus → 1 → minus → ADD (Blossom Notebook) | `ADD → 1 in bag → 2 in bag → 1 in bag → ADD`; bag back to 0 items, 0 rows (the row was removed, not left at 0) |
| 2 | After the first ADD, tap plus 5 times as fast as possible | 6 in bag; bag "6 items · 1 row" |
| 3 | Go to Sweet Treats and back (in-app) | Blossom Notebook still shows the stepper with 6 |
| 4 | Narrow card layout | Stepper (− 6 +) fits inside the card next to the price [screenshot](../screenshots/a12-stepper.png) |

No console errors.

## Development test: `npm run test:cart`

`scripts/cart-dev-test.mjs` runs the pure bag functions from `src/context/cartUpdates.ts` directly:

```
PASS  adding the same product twice makes one row with count 2
PASS  same name but different IDs stay as two rows
PASS  add never mutates the old bag
PASS  ADD → 1 → plus → 2 → minus → 1 → minus → removed
PASS  decrementing an unknown ID changes nothing
PASS  decrement only touches the chosen row

6 checks passed
```

The unknown-ID case returns the **same** array, so other rows are untouched and React has nothing to re-render.
