# Assignment 20: Integrated milestone evidence

## Android 16 emulator (Expo Go, SDK 58)

Driven by accessibility labels against the real dev project with a made-up test account.

| # | Step | Observed |
| --- | --- | --- |
| 1 | Open the app as a guest | Live categories, no cart bar |
| 2 | Sweet Treats → ADD Swirly Lollipops → + | Bar "2 items · ₹98.00" |
| 3 | View Cart | "Bag total ₹98.00 for 2 items" [screenshot](../screenshots/a20-cart-android.png) |
| 4 | Back to Home | Bar still "2 items · ₹98.00", above the native tabs [screenshot](../screenshots/a20-home-bar-android.png) |
| 5 | Tap 🌸 | Signup form |
| 6 | Type email and password with the keyboard open | Submit button stays visible [screenshot](../screenshots/a20-keyboard-android.png) |
| 7 | Sign in | Profile: Test Student A [screenshot](../screenshots/a20-profile-android.png) |
| 8 | Back to the shop | Guest bag kept after signing in |
| 9 | **Force-stop the app and reopen** | Bag empty (memory only) |
| 10 | Open profile | Still signed in: session restored from AsyncStorage |
| 11 | Add Snuggle Teddy | "1 item · ₹599.00" |
| 12 | Sign out | Account form |
| 13 | Hardware Back | No private details, no bar [screenshot](../screenshots/a20-after-signout-android.png) |

## Catalogue permissions (live API)

| Role | Request | Status | Result |
| --- | --- | --- | --- |
| anon (guest) | read categories | 200 | 6 rows |
| anon (guest) | read products | 200 | 23 rows |
| anon (guest) | update price | 401 | 42501 |
| anon (guest) | insert product | 401 | 42501 |
| anon (guest) | delete product | 401 | 42501 |
| anon (guest) | insert category | 401 | 42501 |
| authenticated | read categories | 200 | 6 rows |
| authenticated | read products | 200 | 23 rows |
| authenticated | update price | 403 | 42501 |
| authenticated | insert product | 403 | 42501 |
| authenticated | delete product | 403 | 42501 |
| authenticated | insert category | 403 | 42501 |

`42501` = permission denied. `has_table_privilege` shows **SELECT only** for `anon` and `authenticated` on `category` and `products`
(no INSERT, UPDATE, DELETE or TRUNCATE). A fingerprint of all 23 product rows was the same before and after.

## Bug found and fixed: bag passed to the next account

**Reproduced:** A adds a ₹599 teddy → A's session is rejected by the server → the profile says "Please sign in again" →
B signs in on the same device → **B saw A's bag** ("1 item · ₹599.00"). Only the Sign out button cleared it.

**Fix:** `CartProvider` listens to `onAuthStateChange` and empties the bag on `SIGNED_OUT` or when the signed-in user ID changes
(`shouldClearBag` in `cartUpdates.ts`). A guest who signs in still keeps their bag.
**Verified:** same steps → B sees no bar; `npm run test:cart` covers the rule; all A19 cases still pass.

## Regression on the final code (web)

- A15 cart matrix: 19 of 20 checks pass. The other (R19) expected the 🌸 icon to be hidden from screen readers, which was right
  when it was decoration; since A18 it is the labelled **Account** button, so it is deliberately exposed. The 💖 part still passes.
- A18 profile cases: all pass. A19 session and sign-out cases: all pass.
- Missing `.env` (server started with blank values): every screen shows a configuration message, 0 requests to Supabase, no page errors.
- `npx tsc --noEmit`: 0 errors.
