# Assignment 10: Live catalogue evidence

Observed in the web build (390×844) against the development project. No keys shown.
Every category and product shown in the app now comes from Supabase; `src/data/` was deleted.

| # | Test | Observed |
| --- | --- | --- |
| 1 | Each category's products in the app vs. the database | Pretty Pens 4/4, Sweet Treats 5/5, Desk Cuties 5/5, Sip & Carry 4/4, Cozy Room 5/5, Gift Corner 0/0, with identical names and order |
| 2 | Odd count grid (Sweet Treats, 5 products) | All five cards measured 108 px wide; the 5th is not stretched. Header reads "5 cute finds" (the padding cell isn't counted). [screenshot](../screenshots/a10-category-odd.png) |
| 3 | Home → Pretty Pens → Back → Cozy Room | First card "Bow Gel Pen Set", then "Snuggle Teddy"; URL `/category/9`; no products carried over |
| 4 | Valid empty category (Gift Corner) | "This shelf is napping", header "0 cute finds" [screenshot](../screenshots/a10-empty.png) |
| 5 | `/category/999` (valid number, no row) | "Category not found" [screenshot](../screenshots/a10-not-found.png) |
| 6 | `/category/abc` (not a number) | "Category not found" without sending a query |
| 7 | Products request blocked (offline) | "Couldn’t load this shelf / Products: TypeError: Failed to fetch". supabase-js retried 4 times; the error showed after ~9 s. Not-found was **not** shown. [screenshot](../screenshots/a10-error.png) |
| 8 | Price of Pink Glaze Donut changed to 65 in Supabase, category reopened | ₹65 displayed (then restored to 59) |
| 9 | New product "Glitter Bow Marker" inserted into Pretty Pens, reopened | Appeared; header went 4 → 5 (test row then deleted) |
| 10 | Tap ADD on Swirly Lollipops | Alert: "Cart coming soon 🎀 / Swirly Lollipops will be ready to add once the cart opens!" |
| 11 | Explore tab | "6 shelves · 23 cute campus essentials" with live per-category counts [screenshot](../screenshots/a10-explore.png) |

Browser console: no page errors.

## Issue found while testing

The first run showed the **old** local numbers (Desk Cuties 6, 24 products in total) even though the API returned 5 and 23.
The cause was the dev server running with file watching off, which served the A9 bundle. After restarting Metro with `-c`, every check above matched the database.
