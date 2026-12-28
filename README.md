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

### Navigation

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)
│   ├── Home     /          live categories, search preview
│   └── Explore  /explore   live shelves with product counts
└── category/[id]           one dynamic screen for every category
        ├── loading               → spinner
        ├── request failed        → "Couldn’t load this shelf" + message
        ├── no such category      → "Category not found" (e.g. /category/999 or /category/abc)
        ├── category, 0 products  → "This shelf is napping" (ListEmptyComponent)
        └── category with products→ 2-column FlatList of ProductCards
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
utils/
  supabase.ts             Supabase client (null if .env is missing)
src/
  app/
    _layout.tsx           root Stack
    (tabs)/_layout.tsx    tabs
    (tabs)/index.tsx      Home: live categories
    (tabs)/explore.tsx    Explore: live shelves + counts
    category/[id].tsx     live products for one category
    cart.tsx              cart screen
  components/
    CategoryCard.tsx      reusable category tile
    FloatingCartBar.tsx   bag summary bar → /cart
    CartRow.tsx           one row on the cart screen
    QuantityStepper.tsx   shared − n + control
    ProductCard.tsx       reusable product card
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
  utils/showAlert.ts      showAlert + confirmAction (phone Alert / web dialogs)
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

- `src/context/CartContext.tsx` provides one shared bag to the whole app. `CartProvider` wraps the root Stack once in `src/app/_layout.tsx`, so moving between screens never resets it.
- State: `cartItems: CartItem[]`, where `CartItem = { product, count }`. `count` is how many the shopper picked; `product.quantity` is the pack size ("500 ml"). They're different things.
- `addToCart(product)` uses a functional `setCartItems(prev => …)`: `find` checks for an existing row, then `map` returns a new array with that row's count + 1, or a new row is appended. Old state is never mutated.
- `getProductCount(id)` reads the count for one product. Rows are matched by product **ID**, never by name.
- `useCart()` throws a clear error if used outside the provider.
- `decrementQuantity(id)` lowers a row's count by 1 and **removes** the row when it reaches 0 (`map` then `filter`). An unknown ID returns the bag unchanged.
- The update logic is in `src/context/cartUpdates.ts` as pure functions (bag in → new bag out). The provider calls them inside `setCartItems(prev => …)`, so rapid taps never lose a count. Run `npm run test:cart` to check them.
- **ProductCard** reads its count from the context (no local count state): ADD when the count is 0, otherwise a **− n +** stepper with labels like "Remove one Blossom Notebook".
- `totalItems` (sum of counts) and `totalAmount` (sum of price × count) are **derived** from `cartItems` on every render with `reduce` (see `getTotals`). They are never stored in their own state, so they can't fall out of step with the bag.
- **FloatingCartBar** (Home and category screens) shows "N items · ₹X.XX" with `toFixed(2)`, is hidden when the bag is empty, and opens `/cart`. Screens add bottom padding (`CART_BAR_SPACE`) while it shows, and on web it sits above the tab pill, so it never covers the last item or the tabs.
- `removeFromCart(id)` drops one product's row (`filter`); `clearCart()` empties the bag. Both live in the provider, so rows don't hold their own removal logic.
- **Cart screen** (`/cart`): a FlatList keyed by product ID. Each `CartRow` shows image, name, pack size, unit price, a − n + stepper (the same `QuantityStepper` as the product cards), line total and a ✕ remove button. The footer shows the item count and total. **Clear bag** asks first (`Alert` buttons on phones, `window.confirm` on web). When the bag is empty, the screen shows a friendly message and a **Start Shopping** button instead of stale totals.

## Known limitations

- Product pictures are 3D emoji PNGs from a public CDN (Fluent Emoji, MIT). If that host is down or the phone is offline, cards show a 🎀 fallback instead.
- When the network is down, supabase-js retries a failed read a few times before giving up, so the error screen appears after roughly 9 seconds (4 attempts were observed).
- The cart lives in memory only, so a full reload or app restart empties it. There's no login or saved data yet.

## Notes

- Animations use only React Native's built-in `Animated` API, no extra libraries.
