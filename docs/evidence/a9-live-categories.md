# Assignment 9: Live categories evidence

Observed in the web build (390×844 phone viewport) against the development project. No keys shown.

| # | Test | Observed |
| --- | --- | --- |
| 1 | Home loads categories from Supabase | 6 cards: Pretty Pens, Sweet Treats, Desk Cuties, Sip & Carry, Cozy Room, Gift Corner ([screenshot](../screenshots/a9-home-live.png)) |
| 2 | Tap a live category | Opens `/category/6` (a real database ID) with the Sweet Treats title |
| 3 | Rename a category in the database, then remount Home | Card changed to "Sweet Treats & Snacks" with no source edit ([screenshot](../screenshots/a9-home-after-edit.png)); name restored afterwards |
| 4 | Request fails (network blocked) | "Couldn’t load categories / TypeError: Failed to fetch", no crash ([screenshot](../screenshots/a9-home-error.png)) |
| 5 | Controlled empty response (`[]`) | "No shelves yet" message ([screenshot](../screenshots/a9-home-empty.png)) |
| 6 | `.env` values missing | "Supabase is not configured…" message, no crash ([screenshot](../screenshots/a9-home-no-config.png)) |
| 7 | Search preview and clear button | Still work |

Browser console: no page errors in any run.

## Known limitation at this milestone

The category screen and Explore tab still read the temporary local arrays in `src/data`.
Their IDs were changed to the real database IDs (5–10) so that tapping a live category still opens the matching local shelf.
Assignment 10 removes the local arrays.
