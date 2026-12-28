# Assignment 13: Floating cart bar evidence

Prices used are the live catalogue prices: Blossom Notebook ₹129, Swirly Lollipops ₹49.

| # | Case | Observed |
| --- | --- | --- |
| 1 | Empty bag | No bar rendered |
| 2 | Blossom Notebook ADD, then + | "2 items · ₹258.00" (2 × 129) |
| 3 | Open another category (Sweet Treats) | Same bar, "2 items · ₹258.00" |
| 4 | Add Swirly Lollipops | "3 items · ₹307.00" (258 + 49) [screenshot](../screenshots/a13-cart-bar.png) |
| 5 | Scroll to the bottom of the grid | Last card's button bottom at 723 px, bar top at 772 px, so the last row isn't covered [screenshot](../screenshots/a13-scrolled.png) |
| 6 | Lollipops − | Back to "2 items · ₹258.00" |
| 7 | Tap the bar | Opens `/cart` placeholder showing "2 items · ₹258.00"; "Keep shopping" goes back to the category [screenshot](../screenshots/a13-cart-placeholder.png) |
| 8 | Remove every item | Bar disappears |

No console errors.

## Totals in the development test (`npm run test:cart`)

```
PASS  adding the same product twice makes one row with count 2
PASS  same name but different IDs stay as two rows
PASS  add never mutates the old bag
PASS  ADD → 1 → plus → 2 → minus → 1 → minus → removed
PASS  decrementing an unknown ID changes nothing
PASS  decrement only touches the chosen row
PASS  2 × ₹50 notebooks + 1 × ₹30 pen = 3 items, ₹130.00
PASS  one notebook fewer = 2 items, ₹80.00
PASS  empty bag = 0 items, ₹0.00

9 checks passed
```
