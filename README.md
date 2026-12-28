# 🎀 Bowtiful Campus

**Cute essentials for your next class.**

A pastel, bow-themed campus essentials browsing app built with Expo, React Native, TypeScript and Expo Router.
CampusStore project (Assignments 1–5).

**Student:** Sanskriti · 24BCS10247

| Home | Category | Empty shelf | Not found | Explore |
| --- | --- | --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Category](docs/screenshots/category.png) | ![Empty](docs/screenshots/empty-category.png) | ![Not found](docs/screenshots/not-found.png) | ![Explore](docs/screenshots/explore.png) |

## Run it

```bash
npm install
cp .env.example .env   # then fill in your own Supabase project URL and publishable key
npx expo start -c        # scan the QR code with Expo Go, or press a (Android) / i (iOS) / w (web)
```

## Navigation flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs)  ── Tabs (src/app/(tabs)/_layout.tsx)
│   ├── Home     /          search + "Shop by Category" grid
│   └── Explore  /explore   all shelves with item counts + study tips
└── category/[id]           one dynamic screen for every category
        ├── valid id, has products → 2-column FlatList of ProductCards
        ├── valid id, 0 products   → ListEmptyComponent ("This shelf is napping")
        └── unknown id (e.g. 999)  → "Category not found" view + back button
```

Tapping a category card calls `router.push({ pathname: '/category/[id]', params: { id } })`.
The category screen reads `id` with `useLocalSearchParams`, uses `find` for the category and `filter` for its products.

## Folder tree

```text
src/
  app/
    _layout.tsx            root Stack (pink header)
    (tabs)/
      _layout.tsx          tab navigator
      index.tsx            Home
      explore.tsx          Explore
    category/
      [id].tsx             dynamic category screen
  components/
    CategoryCard.tsx       reusable category tile (category + onPress)
    ProductCard.tsx        reusable product card (product + onAdd)
    app-tabs.tsx           native tabs (phone)
    app-tabs.web.tsx       pill tab bar (web)
    cute/                  extra animations (core Animated API only)
      PopIn.tsx            staggered bounce-in
      SquishyPressable.tsx jelly press effect
      WiggleBow.tsx        wiggling bow logo
      FloatingHearts.tsx   hearts drifting up in the header
  constants/
    bowtiful.ts            colour palette + image CDN
  data/
    categories.ts          Category type + 6 categories
    products.ts            Product type + 24 products
  utils/
    showAlert.ts           Alert.alert on phone, window.alert on web
```

## TypeScript models

```ts
export type Category = {
  id: string;
  name: string;
  image: string;
  color: string; // pastel tile colour
};

export type Product = {
  id: string;
  categoryId: string; // must match a Category.id
  name: string;
  price: number;      // numeric; "₹" is added in the UI
  quantity: string;
  image: string;
};
```

Categories: Pretty Pens · Sweet Treats · Desk Cuties · Sip & Carry · Cozy Room · Gift Corner (intentionally empty).

## Test scenarios

| # | Steps | Expected |
| --- | --- | --- |
| 1 | Open app | Header (name, tagline, campus location), search bar, banner and 6 category tiles |
| 2 | Type "gel pen" | ✕ clear button and "Searching for: gel pen" appear (no filtering yet) |
| 3 | Tap ✕ | Input clears, preview and ✕ disappear |
| 4 | Tap each category | Opens `/category/<id>` with the right title and only that category's products |
| 5 | Tap ADD on a product | Alert: "Cart coming soon 🎀 – <product name> will be ready…" (no cart state) |
| 6 | Open Gift Corner | Header shows "0 cute finds" + "This shelf is napping" empty message |
| 7 | Open `/category/999` | Different "Category not found" screen; button returns Home |
| 8 | Back button / Explore tab | Back returns Home; tabs switch between Home and Explore |
| 9 | Offline / broken image | Card shows a 🎀 fallback instead of a blank box |

## Backend (Supabase)

The catalogue is moving from local arrays to a Supabase (PostgreSQL) database.
SQL scripts live in [`database/`](database), evidence in [`docs/evidence/`](docs/evidence).

```text
category (1) ─────────< products (many)
  id  ◄──────────────── category_id
```

- **One-to-many:** every product has exactly one `category_id`; a category can have zero or more products.
- The foreign key stops a product pointing at a category that doesn't exist, and `ON DELETE RESTRICT` stops deleting a category that still has products.
- `price` is `numeric` with `CHECK (price >= 0)`; `quantity` is text because it is a pack size ("500 ml"), not a number to calculate with.
- Row Level Security is enabled on both tables. There are no write policies.

| Script | Purpose |
| --- | --- |
| `database/schema.sql` | Creates `category` and `products` (run once) |
| `database/constraint-tests.sql` | Rolled-back tests for the constraints |
| `database/seed.sql` | Seeds 6 categories and 23 products; safe to re-run (no duplicates) |
| `database/queries.sql` | Filter, search, sort, JOIN, COUNT and a targeted UPDATE |
| `database/permissions.sql` | Read-only grants + SELECT policies for `anon` and `authenticated` |
| `database/verify-permissions.sql` | Shows RLS status, policies and effective privileges |

Seeded catalogue: Pretty Pens (4), Sweet Treats (5), Desk Cuties (5 + 1 added by hand in Table Editor), Sip & Carry (4), Cozy Room (5), Gift Corner (0, intentionally empty).

### Security model

| Layer | Setting |
| --- | --- |
| Data API exposure | `public` schema served over REST |
| Grants | `anon` and `authenticated`: **SELECT only** on `category` and `products` |
| RLS | Everyone can read categories; products only where `is_available = true` |
| Writes | No write grants or policies, so a guest PATCH/POST returns `401 permission denied` |

The app only ever gets the project URL and the **publishable** key. The database password and secret/service_role key never go in the app, because they bypass these rules.
API checks (Postman collection in `postman/`) and their results are in `docs/evidence/a8-api-security.md`.

### App connection

- `utils/supabase.ts` creates the client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (see `.env.example`). If either is missing the client is `null` and screens show a configuration message instead of crashing.
- Home fetches `id, name, image, color` from `category` once per mount (`useEffect` with `[]`), converts numeric IDs to strings for routing, and ignores responses that arrive after the screen unmounts.
- Home shows separate loading, error and empty-catalogue states.

> **Temporary (A9):** the category screen and Explore still use the local arrays in `src/data`, with IDs aligned to the database. Evidence: `docs/evidence/a9-live-categories.md`.

## Notes

- All data is local (`src/data`). No backend, cart, Context or storage, as per the brief.
- Product pictures are Microsoft Fluent 3D emoji served from jsDelivr (MIT licensed).
- Animations are an optional extra and use only React Native's built-in `Animated` API, no extra libraries.
