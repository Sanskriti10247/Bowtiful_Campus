# Assignment 14: Interactive cart screen evidence

## Brief's sample numbers (`npm run test:cart`)

The live catalogue has no ₹80 or ₹25 products, so the brief's exact amounts are checked on the pure functions the provider uses:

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
PASS  ₹80 × 2 and ₹25 × 3 = 5 units, 2 rows, ₹235.00
PASS  remove the ₹80 row: ₹75.00 remains and the eraser row is untouched

11 checks passed
```

## In the app (live prices: Blossom Notebook ₹129, Swirly Lollipops ₹49)

| # | Case | Observed |
| --- | --- | --- |
| 1 | Notebook × 2 + Lollipops × 3, then open the bag | 2 rows; line totals ₹258.00 and ₹147.00; footer "5 items · ₹405.00" [screenshot](../screenshots/a14-cart.png) |
| 2 | + then − on the notebook inside the cart | ₹534.00 for 6 items, then back to ₹405.00 for 5 |
| 3 | ✕ on the notebook row | Only the lollipop row is left (₹147.00); footer "3 items · ₹147.00" |
| 4 | Back to Home, then open Desk Cuties | Home bar "3 items · ₹147.00"; Blossom Notebook card shows ADD again |
| 5 | Clear bag → **Cancel** | Dialog "Empty your bag? This removes all 3 items from your bag."; nothing changed (₹147.00) |
| 6 | Clear bag → **OK** | "Your bag is empty" view; no footer, no Clear button, no bar [screenshot](../screenshots/a14-empty.png) |
| 7 | Start Shopping | Back on Home (`/`); no bar |
| 8 | Open Sweet Treats | Swirly Lollipops shows ADD again; adding it gives "1 item · ₹49.00" |

No console errors.

## Floating bar on Home (follow-up to A13)

A13 asked for the bar on Home as well as category screens; it was only on category screens when A13 was tagged. It's now mounted on Home too:

- The bar sits above the web tab pill: bar bottom 768 px, pill top 788 px. [screenshot](../screenshots/a14-home-bar.png)
- Scrolled to the end, the last category tile ends at 638 px and the bar starts at 708 px, so nothing is covered. Home only adds the extra padding while the bar is visible.
