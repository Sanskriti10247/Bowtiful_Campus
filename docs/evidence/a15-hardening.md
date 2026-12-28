# Assignment 15: Hardening the shopping flow

## Bug found and fixed: ADD waited for the heart animation

**Reproduced before the fix** (web build, Desk Cuties):

| Step | Before the fix |
| --- | --- |
| Tap ADD on Blossom Notebook, check 100 ms later | No cart bar; the card still showed **ADD** |
| Double-tap ADD on Sticky Memo Pad | Count **2**: the second tap hit the ADD button that was still on screen |
| Tap ADD on Heart Paper Clips, press Back immediately | The item was added after the screen had already closed |

**Cause:** `ProductCard` called `addToCart` inside the animation's `.start()` callback, so the bag only changed after 700 ms.
That callback also runs when an animation is interrupted, so a second tap restarted the animation and both callbacks added.

**Fix** (`src/components/ProductCard.tsx`): call `addToCart(product)` first; the heart animation is now decoration only.
After the fix, ADD becomes the stepper on the same tap, and the bar is correct 100 ms later (R1–R3 below).

## Other improvements from the audit

| Area | Finding | Change |
| --- | --- | --- |
| Formatting | Cards printed `₹{price}`, so a ₹59.50 price would show as "₹59.5" | `src/utils/formatPrice.ts`: cards use `formatPrice` (₹129 / ₹59.50); bag amounts use `formatAmount` (always 2 decimals) |
| Accessibility | The floating 💖 and the 🌸 header icon (not a button yet) were read by screen readers | Marked `aria-hidden`. React Native maps this to the iOS/Android props, and it renders as `aria-hidden` on web (verified in R19) |
| Accessibility | Labels checked | Category tiles "Browse …", ADD "Add … to cart", stepper "Add one more …" / "Remove one …" / "N … in bag", cart "Remove … from bag", line totals, bag total, Clear bag, Start shopping, Keep shopping, bar "N items in bag, total ₹X. View cart" |
| List keys | Checked | Category grid `category.id`, product grid product id plus one `empty-cell`, cart `product.id`; no key warnings (R17) |

## Regression matrix (observed after the fix)

Prices are live: Blossom Notebook ₹129, Sticky Memo Pad ₹59, Heart Paper Clips ₹39, Bow Gel Pen Set ₹149, Snuggle Teddy ₹599, Swirly Lollipops ₹49.

| # | Area | Check | Observed | Result |
| --- | --- | --- | --- | --- |
| R1 | Bug fix | State 100 ms after one ADD tap | 1 item · ₹129.00; card 1 | ✅ |
| R2 | Bug fix | Right after the first ADD tap, is ADD still tappable? | ADD buttons left: 0; card shows 1 | ✅ |
| R3 | Bug fix | ADD then immediate Back: Home bar right away | 3 items · ₹227.00 | ✅ |
| R4 | Rapid taps | 10 fast + taps on a count of 1 | count 11 | ✅ |
| R5 | Clear | Clear bag (confirm) then Start Shopping | Home: no bar | ✅ |
| R6 | Flow | Pens ×2 (₹149) + Teddy ×1 (₹599) + Lollipops 3→2 (₹49) | category bar "5 items · ₹995.00", Home bar "5 items · ₹995.00", cart "Bag total ₹995.00 for 5 items" | ✅ |
| R7 | Flow | Cart rows match cards | Bow Gel Pen Set: ₹298.00; Snuggle Teddy: ₹599.00; Swirly Lollipops: ₹98.00 | ✅ |
| R8 | Flow | Remove Teddy in cart, return to catalogue | cart "Bag total ₹396.00 for 4 items", Home "4 items · ₹396.00", Teddy card ADD, Pen card 2 | ✅ |
| R9 | Clear | Clear bag → Cancel | Bag total ₹396.00 for 4 items | ✅ |
| R10 | Reload | Full reload with 4 items in the bag | empty bag screen; Home no bar | ✅ |
| R11 | A10 states | Valid empty category (Gift Corner) | "This shelf is napping" | ✅ |
| R12 | A10 states | /category/999 | "Category not found" | ✅ |
| R13 | A10 states | /category/abc | "Category not found" | ✅ |
| R14 | A10 states | Products request fails (offline) | "Couldn’t load this shelf"; product cards shown: 0 | ✅ |
| R15 | Layout | Sweet Treats (5 products, odd) | product image widths [108,108,108,108,108] | ✅ |
| R16 | Layout | Pretty Pens (4 products, even) | product image widths [108,108,108,108] | ✅ |
| R17 | Quality | React key warnings in console | 0 | ✅ |
| R18 | Formatting | Price 59.50 (string from API) ×2 | card ₹59.50; bar "2 items · ₹119.00" | ✅ |
| R19 | Accessibility | Decorative 💖 and 🌸 hidden from screen readers | heart aria-hidden true, flower aria-hidden true | ✅ |
| R20 | Quality | Page/console errors (excluding the deliberate offline test) | none | ✅ |

Database check: fingerprint of all product rows (id, name, price, stock, is_available) before and after the whole run was
`c6e1292a…2f886` (23 rows) both times, so cart actions don't modify the catalogue.

Screenshot of the R6 basket: [a15-cart-3-products.png](../screenshots/a15-cart-3-products.png)

## Type check and unit checks

```
$ npx tsc --noEmit
(no output: 0 errors)

$ npm run test:cart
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
