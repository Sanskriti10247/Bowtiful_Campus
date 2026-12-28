# Assignment 11: Shared cart foundation evidence

Observed in the web build. A temporary line in the category header ("🛍️ Bag: N items · M rows") and an
"N in bag" note on each card show the shared state for testing.

| # | Acceptance case | Observed |
| --- | --- | --- |
| 1 | Empty initial state, no context error on a product screen | "Bag has 0 items in 0 rows"; no console errors |
| 2 | Add Blossom Notebook twice | "2 items in 1 rows"; card shows "2 in bag" (one row, count 2) [screenshot](../screenshots/a11-bag-count.png) |
| 3 | Go to Sweet Treats (in-app Back + tap), add Swirly Lollipops, return to Desk Cuties | Sweet Treats showed "2 items in 1 rows"; back in Desk Cuties "3 items in 2 rows" and the notebook still "2 in bag" |
| 4 | Two products both named "Twin Notebook" with IDs 9001 and 9002 (mocked catalogue response), add one of each | "2 items in 2 rows"; each card "1 in bag", so they're tracked by ID, not name |

Note: a full page reload empties the bag. That's expected, because the cart only lives in memory at this stage.
