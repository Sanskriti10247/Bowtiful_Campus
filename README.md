# 🎀 Bowtiful Campus

**Cute essentials for your next class.**

A pastel, bow-themed campus essentials app built with Expo, React Native, TypeScript and Expo Router,
with a live catalogue from Supabase (PostgreSQL). CampusStore project.

**Student:** Sanskriti · 24BCS10247

| Home (live) | Category (odd count) | Empty shelf | Not found | Request failed | Explore |
| --- | --- | --- | --- | --- | --- |
| ![Home](docs/screenshots/a9-home-live.png) | ![Category](docs/screenshots/a10-category-odd.png) | ![Empty](docs/screenshots/a10-empty.png) | ![Not found](docs/screenshots/a10-not-found.png) | ![Error](docs/screenshots/a10-error.png) | ![Explore](docs/screenshots/a10-explore.png) |

## Setup

You need Node.js and your **own** Supabase project.

1. **Database**: in the Supabase SQL Editor run, in order:
   1. `database/schema.sql`: tables, constraints, RLS
   2. `database/seed.sql`: 6 categories, 23 products (safe to re-run)
   3. `database/permissions.sql`: read-only grants and SELECT policies

   Then in **Authentication → Sign In / Providers → Email**, turn **Confirm email** off, so signup returns a session straight away. Do this only on a development project. If you leave it on, signup shows a "please confirm your email" message and grants no access.
2. **Environment**: copy `.env.example` to `.env` and fill in your project's public values
   (Project Settings → API Keys):

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
   ```

3. **Run**:

   ```bash
   npm install
   npx expo start -c   # scan with Expo Go, or press a (Android) / i (iOS) / w (web)
   ```

`.env` is git-ignored. Restart Metro with `-c` after changing it.

## Architecture

```text
 Expo app (React Native)                          Supabase
┌─────────────────────────────┐   HTTPS + apikey  ┌──────────────────────────┐
│ Home        category list   │ ────────────────► │ Data API (PostgREST)     │
│ Explore     shelves + counts│   publishable key │   grants: SELECT only    │
│ category/[id] products grid │ ◄──────────────── │   RLS: read policies     │
│      │                      │      JSON rows    │ PostgreSQL               │
│ utils/supabase.ts (client)  │                   │   category ─< products   │
└─────────────────────────────┘                   └──────────────────────────┘
```

### Navigation and state

```text
Root Stack (src/app/_layout.tsx)  — wrapped in one CartProvider
├── (tabs)
│   ├── Home     /          live categories, search preview, 🌸 account, cart bar
│   └── Explore  /explore   live shelves with product counts
├── category/[id]           products for one category (loading / error / not found / empty), cart bar
├── cart                    rows, totals, clear bag
├── signup                  create account / sign in
└── profile                 signed-in user only, sign out
```

| State | Lives in | Survives restart? | Cleared when |
| --- | --- | --- | --- |
| Catalogue | screen state, fetched from Supabase | refetched | screen closes |
| Bag | `CartContext` (memory) | No | Clear bag, app restart, sign-out, session ends, account changes |
| Session | Supabase SDK (AsyncStorage / browser storage) | Yes | Sign out or the server ends it |

### Auth flow

```text
🌸 → /profile ── no session ──► /signup ── signUp / signInWithPassword ──► session? ── no ──► stay, show message
          │                                                                    │ yes
          └─ session ─► getUser() ─► profile ◄────────── router.replace ───────┘
                                       └─ Sign out ─► session gone? ─► clear bag ─► /signup
```

### How the category screen loads

1. Reads `id` with `useLocalSearchParams`. A non-numeric ID is "not found" straight away, with no query.
2. `Promise.all` runs two independent requests at the same time:
   - `category … .eq('id', id).maybeSingle()`: zero or one row
   - `products … .eq('category_id', id)`: filtered **on the server**
3. The result is stored **together with the ID it was fetched for**. If the route ID changes, the old result no longer matches, so the screen shows loading instead of the previous category's products. An `active` flag ignores late responses after cleanup.
4. IDs are converted to strings and `price` to a number.
5. Odd product counts get one **layout-only** empty cell so the last card keeps its width. The header count uses the real products, never the padding cell.

## Database

```text
category (1) ─────────< products (many)
  id  ◄──────────────── category_id
```

| Table | Key columns |
| --- | --- |
| `category` | `id` identity PK, `name` unique, `image`, `color`, `created_at` |
| `products` | `id` identity PK, `name`, `image`, `quantity` (pack size text), `price` numeric ≥ 0, `stock` ≥ 0, `is_available`, `category_id` FK → `category.id` (ON DELETE RESTRICT) |

- One category has many products; every product has exactly one category.
- The foreign key rejects products pointing at a missing category, and blocks deleting a category that still has products.
- `price` is numeric so it can be compared and sorted; `quantity` is text ("500 ml") because nothing is calculated with it.

| Script | Purpose |
| --- | --- |
| `database/schema.sql` | Tables, constraints, RLS on |
| `database/constraint-tests.sql` | Rolled-back constraint tests |
| `database/seed.sql` | Catalogue seed; category IDs looked up by name; no duplicates on re-run |
| `database/queries.sql` | Filter, ILIKE search, sort, JOIN, COUNT, targeted UPDATE |
| `database/permissions.sql` | Read-only grants + SELECT policies |
| `database/verify-permissions.sql` | Shows RLS, policies and effective privileges |

Catalogue: Pretty Pens (4), Sweet Treats (5), Desk Cuties (5, plus Mini Ruler added by hand in Table Editor), Sip & Carry (4), Cozy Room (5), Gift Corner (0, intentionally empty).

## Security model

| Layer | Setting |
| --- | --- |
| Data API exposure | `public` schema served over REST |
| Grants | `anon` and `authenticated`: **SELECT only** on `category` and `products` |
| RLS | Everyone can read categories; products only where `is_available = true` |
| Writes | No write grants or policies, so a guest PATCH/POST gets `401 permission denied` |

The app only contains the project URL and the **publishable** key. These are public: they identify the project, and every request is still limited by the grants and RLS above.
The database password and secret/service_role key are never put in the app or in Git, because they bypass these rules.
Evidence: `docs/evidence/a8-api-security.md` and the Postman collection in `postman/`.

## Folder tree

```text
database/                 SQL: schema, seed, queries, permissions, tests
docs/evidence/            observed test results per assignment
docs/screenshots/
postman/                  Data API collection (blank variables)
scripts/
  cart-dev-test.mjs       npm run test:cart
  auth-validation-dev-test.mjs  npm run test:auth-form
utils/
  supabase.ts             Supabase client (null if .env is missing; session saved via AsyncStorage on phones)
src/
  app/
    _layout.tsx           root Stack
    (tabs)/_layout.tsx    tabs
    (tabs)/index.tsx      Home: live categories
    (tabs)/explore.tsx    Explore: live shelves + counts
    category/[id].tsx     live products for one category
    cart.tsx              cart screen
    signup.tsx            account form (create account / sign in)
    profile.tsx           signed-in profile
  components/
    CategoryCard.tsx      reusable category tile
    FormField.tsx         labelled input + error line
    FloatingCartBar.tsx   bag summary bar → /cart
    CartRow.tsx           one row on the cart screen
    QuantityStepper.tsx   shared − n + control
    ProductCard.tsx       reusable product card (ADD / stepper)
    app-tabs.tsx / app-tabs.web.tsx
    cute/                 animations (core Animated API)
  constants/bowtiful.ts   colour palette
  context/
    CartContext.tsx       shared in-memory bag (provider + useCart)
    cartUpdates.ts        pure add/decrement/remove/totals functions
  types/
    cart.ts               CartItem type
    category.ts           Category type
    product.ts            Product type
  utils/
    showAlert.ts          showAlert + confirmAction (phone Alert / web dialogs)
    formatPrice.ts        ₹ formatting (shelf price vs bag amounts)
    authValidation.ts     account form rules
    authMessages.ts       friendly Auth error text
    profileDisplay.ts     profile name/initials/date fallbacks
```

## TypeScript models

```ts
export type Category = {
  id: string;          // database bigint → string for routes
  name: string;
  image: string;
  color: string;       // pastel tile colour
};

export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // matches Category.id
  quantity: string;    // pack size, e.g. "500 ml"
  price: number;       // numeric column → number; "₹" added in the UI
};
```

## Test scenarios (observed)

Full results: `docs/evidence/a10-live-catalogue.md`.

| # | Scenario | Result |
| --- | --- | --- |
| 1 | Each category shows exactly its own products from Supabase | ✅ all 6 match the database |
| 2 | Odd count (Sweet Treats, 5) keeps equal-width cards | ✅ all 5 cards 108 px wide; header says 5 |
| 3 | Switch categories via Home and Back | ✅ correct products each time, no stale list |
| 4 | Valid empty category (Gift Corner) | ✅ "This shelf is napping", header 0 |
| 5 | `/category/999` and `/category/abc` | ✅ "Category not found", no crash |
| 6 | Product request fails | ✅ "Couldn’t load this shelf", distinct from not-found |
| 7 | Change a price in Supabase, reopen | ✅ new price shown, no code change |
| 8 | Insert a product in Supabase, reopen | ✅ appears, count goes up |
| 9 | ADD (A10) | ✅ product-specific placeholder alert; replaced by a real add in A11 |
| 10 | Home search preview, tabs, Back | ✅ still work |

## Cart (in memory)

### State shape

```ts
// src/types/cart.ts
type CartItem = {
  product: Product; // the catalogue row, including product.quantity = pack size ("Pack of 6")
  count: number;    // how many the shopper picked (1, 2, 3…)
};

// the only cart state in the app: CartProvider's useState<CartItem[]>
cartItems: CartItem[]; // one row per product ID, count ≥ 1
```

**Pack size is not the count.** `product.quantity` comes from the database and describes one unit ("Pack of 6", "500 ml"). `count` is how many of those units are in the bag. Two "Pack of 6" pen sets are `count: 2`: two items, one row.

### Action contracts (`useCart()`)

| Action | Contract |
| --- | --- |
| `addToCart(product)` | Product already in the bag → its count + 1. Otherwise a new row with count 1 is appended. |
| `decrementQuantity(id)` | Count − 1; a row that reaches 0 is removed. Unknown ID → no change. |
| `removeFromCart(id)` | Removes that product's whole row; other rows are untouched. |
| `clearCart()` | Empties the bag. The cart screen asks for confirmation first. |
| `getProductCount(id)` | Count for one product, 0 if it isn't in the bag. |

- Every update runs as `setCartItems(prev => …)` using the pure functions in `src/context/cartUpdates.ts`. They always return a new array and never mutate `prev`, so rapid taps never lose a count (10 fast taps = +10). Checked by `npm run test:cart`.
- Rows are matched by **product ID**, never by name.
- `CartProvider` wraps the root Stack once (`src/app/_layout.tsx`), so every screen reads the same bag and navigation never resets it. `useCart()` outside the provider throws a clear error.

### Derived totals

```ts
totalItems  = cartItems.reduce((sum, item) => sum + item.count, 0);
totalAmount = cartItems.reduce((sum, item) => sum + item.product.price * item.count, 0);
```

They are worked out on every render and never kept in their own state. A second `useState` for totals would have to be updated by hand in every action, and missing one would make the bar and the cart disagree.

### One product ID through the app

`ProductCard` reads `getProductCount(id)` and shows ADD or the − n + stepper → the tap calls `addToCart` / `decrementQuantity` in the provider → `cartItems` changes → `FloatingCartBar` (Home and category screens) and the cart screen re-render from the same `cartItems` and totals. No screen keeps its own copy of any count.

### Screens

- **FloatingCartBar**: "N items · ₹X.XX", hidden when the bag is empty, opens `/cart`. Screens add bottom padding while it shows, and on web it sits above the tab pill.
- **Cart screen** (`/cart`): a FlatList keyed by product ID. Each `CartRow` shows image, name, pack size, unit price, stepper, line total and a ✕ remove button. The footer shows item count and total. **Clear bag** asks first. An empty bag shows **Start Shopping** instead of stale totals.

### Why the bag empties after a restart

The bag only lives in React state in memory. A full reload or cold restart starts a new `CartProvider` with `[]`. That's expected at this stage: nothing is saved to the phone or the database, and cart actions never write to Supabase (database fingerprint unchanged in A15).

### Shopping-flow tests

Regression matrix (20 checks, all passing) and the bug fix are in `docs/evidence/a15-hardening.md`. Per-milestone evidence is in `docs/evidence/a11-…` to `a14-…`.

## Account (signup / sign-in)

- `/signup` is one screen with a **Create account / Sign in** switch, opened from the 🌸 icon on Home. The catalogue and bag still work without an account.
- Controlled inputs: email keyboard, no auto-capitalisation on email/password, masked passwords, and the Return key moves to the next field. The form scrolls inside a `KeyboardAvoidingView`.
- Rules in `src/utils/authValidation.ts`: required fields, a reasonable email format, at least 8 characters and a matching confirmation on signup. Name and email are trimmed; passwords are never changed. Errors appear under each field and are announced to screen readers.
- Switching modes clears both password fields, errors and messages.
- **Validation is not authentication.** A valid form only allows the request to be sent. Supabase decides whether you're signed in.
- Create account calls `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`; Sign in calls `supabase.auth.signInWithPassword`. Passwords go only to Supabase Auth, never into our own tables.
- While a request is running the button shows a spinner, inputs are locked, and a ref blocks repeat taps (one request even with rapid presses). Errors are short and friendly (`src/utils/authMessages.ts`): wrong password, existing account, offline, and so on.
- Only a response with a real **session** opens `/profile` (`router.replace`). If signup returns a user but no session (email confirmation on), the app says to confirm the email and grants no access.
- **Profile** (`/profile`, opened from the 🌸 icon): `getSession()` first; no session → `router.replace('/signup')`. With a session, `getUser()` asks the server for the confirmed user, and the screen shows name (`user_metadata.full_name`, display only), email, initials and joined date, with safe fallbacks. Offline shows Retry; a rejected session shows Sign in; nothing private shows while checking or after a failure.
- Route guards are for the user's experience. Data protection is the database grants and RLS (see Security model).
- **Session persistence**: the Supabase client uses `persistSession` and `autoRefreshToken`. On phones it stores its own session in AsyncStorage; on web it uses browser storage. The root layout pauses/resumes token refresh with `AppState` on phones. The app never stores tokens, passwords or a "logged in" flag itself; it always asks the SDK and `getUser()`.
- **Sign out** (profile): `signOut({ scope: 'local' })`, button disabled while it runs, then a check that the session is really gone. Only then is the bag cleared and the app moves to `/signup`. On failure it shows an error and changes nothing. The profile re-checks on every focus, so Back or a deep link can't show an old profile.
- The bag is also emptied if a session ends without the button (revoked or rejected) or a different account signs in, so it never passes to the next person.
- **Session persistence ≠ cart persistence.** The *session* survives a restart (saved by the SDK). The *bag* does not (in memory only), and it's cleared on sign-out so the next person on the phone doesn't see it.
- This classroom setup (AsyncStorage) is **not a complete production security solution**: AsyncStorage isn't encrypted, and there's no device-level protection or server-side session management beyond Supabase's defaults.
- Dev project: email confirmation is **off** so signups get a session straight away (classroom only; never on production).
- Evidence: `docs/evidence/a16-account-form.md`, `a17-supabase-auth.md`, `a18-protected-profile.md`, `a19-session-and-logout.md`.

## Final test matrix (A20)

Observed on the web build and on an Android 16 emulator (Expo Go, SDK 58). Details: `docs/evidence/a20-final.md`.

| Scenario | Web | Android |
| --- | --- | --- |
| Guest catalogue → add/edit bag → cart → sign in → profile → catalogue → sign out | ✅ | ✅ |
| Session survives closing and reopening the app | ✅ | ✅ |
| Bag cleared on sign-out, and Back shows no old profile | ✅ | ✅ |
| Previous shopper's bag doesn't reach the next account | ✅ (bug fixed) | not run |
| Guest and signed-in users can read; all catalogue writes refused | ✅ (API) | — |
| Missing `.env` | ✅ | not run |
| Offline catalogue / offline auth | ✅ | not run |
| Invalid category, wrong password, signup without a session | ✅ (no-session case mocked) | not run |
| `npx tsc --noEmit` | ✅ | — |

## Demo (60–90 s)

Not recorded yet. Suggested order: Home → open a category → ADD and + → View Cart → 🌸 → sign in → profile → Back to the shop → close and reopen the app → profile → Sign out → show the empty bag.

## Known limitations

- No checkout, orders or payments. No password reset or email verification.
- Session storage on phones is AsyncStorage, which isn't encrypted (classroom setup, not production hardening).
- Not tested on iOS or on a physical phone.
- Product pictures are 3D emoji PNGs from a public CDN (Fluent Emoji, MIT). If that host is down or the phone is offline, cards show a 🎀 fallback instead.
- When the network is down, supabase-js retries a failed read a few times before giving up, so the error screen appears after roughly 9 seconds (4 attempts were observed).
- The cart lives in memory only, so a full reload or app restart empties it (the sign-in session, by contrast, is saved).

## Notes

- Animations use only React Native's built-in `Animated` API, no extra libraries.
