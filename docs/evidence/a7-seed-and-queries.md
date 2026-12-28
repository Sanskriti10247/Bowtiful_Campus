# Assignment 7: Seed and query evidence

All results below are the actual output from the development project after running `database/seed.sql`.
No credentials appear here.

## Seed summary

- **Batch SQL insert** (`database/seed.sql`): 6 categories and 23 products in two `INSERT … SELECT` statements.
- **No duplicates:** the seed was run **twice**. The second run inserted nothing, because of
  `ON CONFLICT (name)` on categories and `ON CONFLICT (category_id, name)` on products.
- **No assumed IDs:** products look up `category_id` by category name. The generated IDs actually start at **5**
  (earlier rolled-back constraint tests used up identity values 1–4), which shows why hard-coding 1, 2, 3 would break.
- **Odd counts for grid testing:** Sweet Treats (5), Desk Cuties (5 before the manual insert), Cozy Room (5).
- **Empty category:** Gift Corner has 0 products, for the empty-state screen.
- **Images:** HTTPS PNGs from the Fluent Emoji set (MIT), used as temporary product pictures. All 24 distinct URLs returned HTTP 200 when checked.

## Manual Table Editor insertion

One product is added by hand in **Table Editor → products → Insert row** (not by SQL), to show a single manual insert:

| column | value |
| --- | --- |
| name | Mini Ruler |
| quantity | 15 cm |
| price | 25 |
| stock | 70 |
| image | `https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Straight%20ruler/3D/straight_ruler_3d.png` |
| category_id | ID of **Desk Cuties** (look it up in the category table) |

Leave `id`, `is_available` and `created_at` empty so their defaults apply.
After this insert, Desk Cuties has 6 products and the catalogue has 24.

## Query results (`database/queries.sql`)

### Q1a. List all categories  (6 rows)

```sql
SELECT id, name, color
FROM public.category
ORDER BY id;
```

| color | id | name |
|---|---|---|
| #FFE3EC | 5 | Pretty Pens |
| #FFF1C7 | 6 | Sweet Treats |
| #EAE2FD | 7 | Desk Cuties |
| #D5F5E8 | 8 | Sip & Carry |
| #FFE1D2 | 9 | Cozy Room |
| #DCEEFF | 10 | Gift Corner |

### Q1b. List all products  (23 rows)

```sql
SELECT id, name, quantity, price, category_id
FROM public.products
ORDER BY id;
```

| category_id | id | name | price | quantity |
|---|---|---|---|---|
| 5 | 7 | Bow Gel Pen Set | 149.00 | Pack of 6 |
| 5 | 8 | Strawberry Milk Crayons | 99.00 | 12 crayons |
| 5 | 9 | Pastel Pencil Bundle | 129.00 | Set of 5 |
| 5 | 10 | Ribbon Fountain Pen | 299.00 | 1 pen + 2 refills |
| 6 | 11 | Strawberry Shortcake Cup | 89.00 | 1 slice |
| 6 | 12 | Pink Glaze Donut | 59.00 | 1 piece |
| 6 | 13 | Swirly Lollipops | 49.00 | Pack of 4 |
| 6 | 14 | Butter Cookie Tin | 179.00 | 200 g |
| 6 | 15 | Choco Study Bites | 99.00 | 100 g |
| 7 | 16 | Bow Alarm Clock | 449.00 | 1 piece |
| 7 | 17 | Blossom Notebook | 129.00 | A5, 120 pages |
| 7 | 18 | Heart Paper Clips | 39.00 | Box of 50 |
| 7 | 19 | Sticky Memo Pad | 59.00 | 100 sheets |
| 7 | 20 | Pastel Scissors | 79.00 | 1 piece |
| 8 | 21 | Boba Tumbler | 349.00 | 500 ml |
| 8 | 22 | Strawberry Straw Cup | 299.00 | 450 ml |
| 8 | 23 | Bow Teacup | 199.00 | 250 ml |
| 8 | 24 | Cocoa Flask | 399.00 | 350 ml |
| 9 | 25 | Snuggle Teddy | 599.00 | 30 cm |
| 9 | 26 | Cherry Blossom Candle | 249.00 | 120 g |
| 9 | 27 | Desk Plant Pal | 199.00 | 1 pot |
| 9 | 28 | Heart Vanity Mirror | 349.00 | 1 piece |
| 9 | 29 | Fairy Night Lamp | 299.00 | 1 lamp |

### Q2. Products belonging to one selected category (resolved by name, not a guessed ID)  (5 rows)

```sql
SELECT p.id, p.name, p.quantity, p.price
FROM public.products p
WHERE p.category_id = (SELECT id FROM public.category WHERE name = 'Sweet Treats')
ORDER BY p.name;
```

| id | name | price | quantity |
|---|---|---|---|
| 14 | Butter Cookie Tin | 179.00 | 200 g |
| 15 | Choco Study Bites | 99.00 | 100 g |
| 12 | Pink Glaze Donut | 59.00 | 1 piece |
| 11 | Strawberry Shortcake Cup | 89.00 | 1 slice |
| 13 | Swirly Lollipops | 49.00 | Pack of 4 |

### Q3. Case-insensitive partial name search  (3 rows)

```sql
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%pen%'
ORDER BY name;
```

| id | name | price |
|---|---|---|
| 7 | Bow Gel Pen Set | 149.00 |
| 9 | Pastel Pencil Bundle | 129.00 |
| 10 | Ribbon Fountain Pen | 299.00 |

### Q4a. Products priced below ₹100  (8 rows)

```sql
SELECT id, name, price
FROM public.products
WHERE price < 100
ORDER BY price;
```

| id | name | price |
|---|---|---|
| 18 | Heart Paper Clips | 39.00 |
| 13 | Swirly Lollipops | 49.00 |
| 19 | Sticky Memo Pad | 59.00 |
| 12 | Pink Glaze Donut | 59.00 |
| 20 | Pastel Scissors | 79.00 |
| 11 | Strawberry Shortcake Cup | 89.00 |
| 15 | Choco Study Bites | 99.00 |
| 8 | Strawberry Milk Crayons | 99.00 |

### Q4b. All products sorted by ascending price  (23 rows)

```sql
SELECT id, name, price
FROM public.products
ORDER BY price ASC, name;
```

| id | name | price |
|---|---|---|
| 18 | Heart Paper Clips | 39.00 |
| 13 | Swirly Lollipops | 49.00 |
| 12 | Pink Glaze Donut | 59.00 |
| 19 | Sticky Memo Pad | 59.00 |
| 20 | Pastel Scissors | 79.00 |
| 11 | Strawberry Shortcake Cup | 89.00 |
| 15 | Choco Study Bites | 99.00 |
| 8 | Strawberry Milk Crayons | 99.00 |
| 17 | Blossom Notebook | 129.00 |
| 9 | Pastel Pencil Bundle | 129.00 |
| 7 | Bow Gel Pen Set | 149.00 |
| 14 | Butter Cookie Tin | 179.00 |
| 23 | Bow Teacup | 199.00 |
| 27 | Desk Plant Pal | 199.00 |
| 26 | Cherry Blossom Candle | 249.00 |
| 29 | Fairy Night Lamp | 299.00 |
| 10 | Ribbon Fountain Pen | 299.00 |
| 22 | Strawberry Straw Cup | 299.00 |
| 21 | Boba Tumbler | 349.00 |
| 28 | Heart Vanity Mirror | 349.00 |
| 24 | Cocoa Flask | 399.00 |
| 16 | Bow Alarm Clock | 449.00 |
| 25 | Snuggle Teddy | 599.00 |

### Q5. Join products to their category names  (23 rows)

```sql
SELECT p.name AS product, c.name AS category, p.price
FROM public.products p
JOIN public.category c ON c.id = p.category_id
ORDER BY c.name, p.name;
```

| category | price | product |
|---|---|---|
| Cozy Room | 249.00 | Cherry Blossom Candle |
| Cozy Room | 199.00 | Desk Plant Pal |
| Cozy Room | 299.00 | Fairy Night Lamp |
| Cozy Room | 349.00 | Heart Vanity Mirror |
| Cozy Room | 599.00 | Snuggle Teddy |
| Desk Cuties | 129.00 | Blossom Notebook |
| Desk Cuties | 449.00 | Bow Alarm Clock |
| Desk Cuties | 39.00 | Heart Paper Clips |
| Desk Cuties | 79.00 | Pastel Scissors |
| Desk Cuties | 59.00 | Sticky Memo Pad |
| Pretty Pens | 149.00 | Bow Gel Pen Set |
| Pretty Pens | 129.00 | Pastel Pencil Bundle |
| Pretty Pens | 299.00 | Ribbon Fountain Pen |
| Pretty Pens | 99.00 | Strawberry Milk Crayons |
| Sip & Carry | 349.00 | Boba Tumbler |
| Sip & Carry | 199.00 | Bow Teacup |
| Sip & Carry | 399.00 | Cocoa Flask |
| Sip & Carry | 299.00 | Strawberry Straw Cup |
| Sweet Treats | 179.00 | Butter Cookie Tin |
| Sweet Treats | 99.00 | Choco Study Bites |
| Sweet Treats | 59.00 | Pink Glaze Donut |
| Sweet Treats | 89.00 | Strawberry Shortcake Cup |
| Sweet Treats | 49.00 | Swirly Lollipops |

### Q6. Count products per category, including categories with no products  (6 rows)

```sql
SELECT c.name AS category, COUNT(p.id) AS product_count
FROM public.category c
LEFT JOIN public.products p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
```

| category | product_count |
|---|---|
| Pretty Pens | 4 |
| Sweet Treats | 5 |
| Desk Cuties | 5 |
| Sip & Carry | 4 |
| Cozy Room | 5 |
| Gift Corner | 0 |

### Q7. Targeted update of ONE product's image, then verify only that row changed

```sql
UPDATE public.products
SET image = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cactus/3D/cactus_3d.png'
WHERE name = 'Desk Plant Pal'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Cozy Room');

SELECT id, name, image
FROM public.products
WHERE name = 'Desk Plant Pal';
```

| id | image | name |
|---|---|---|
| 27 | https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/Cactus/3D/cactus_3d.png | Desk Plant Pal |

Fingerprint (md5) of every *other* product's id+image: before `a3dc219e0c28b1a9d5b76f416373d1ab`, after `a3dc219e0c28b1a9d5b76f416373d1ab`. Unchanged, so only the intended row was updated.

