# Assignment 18: Protected profile evidence

Test account: "Test Student A" (`bowtiful.a.…@example.com`, made-up address). Rows marked "mocked" replace one Supabase reply in the browser to create the condition; everything else uses the real dev project.

| # | Case | Observed |
| --- | --- | --- |
| 1 | Guest taps the 🌸 account icon | Screens seen while it loaded (checked every 25 ms): "Checking your account…", then the signup form. **No private details ever shown**; ended on `/signup` |
| 2 | Guest opens `/profile` directly (deep link) | Redirected to `/signup` |
| 3 | Sign in as Test Student A | Name "Test Student A", email `bowtiful.a.…@example.com`, initials "TS", "Member since 28 Dec 2026", all from `getUser()` [screenshot](../screenshots/a18-profile-a.png) |
| 4 | Back to the shop, then tap the account icon again | Home, then the profile again (session still valid) |
| 5 | Server reply without `full_name` (mocked) | Name falls back to "Campus shopper", initial from the email, note "No name was saved with this account." [screenshot](../screenshots/a18-no-name.png) |
| 6 | `/auth/v1/user` unreachable (offline) | "Couldn’t load your profile" + **Retry**; no name, email or date on screen [screenshot](../screenshots/a18-offline.png) |
| 7 | Connection restored, tap Retry | Profile loads again |
| 8 | Server rejects the session (403 `session_not_found`, mocked) | "Please sign in again" + **Sign in**; no private details on screen [screenshot](../screenshots/a18-expired.png) |
| 9 | Open profile with a slow reply, go Back right away | No errors after the screen closed (the effect's `active` flag ignores the late reply) |
| 10 | Console output | 0 lines with a password or token |

Missing configuration: if `.env` is missing, `supabase` is `null` and the screen starts in the "Accounts aren’t set up" state with no request (same pattern as the catalogue screens).

## Guard order

```text
supabase missing?        → "Accounts aren’t set up"
getSession() error       → offline (network) or "Please sign in again"
no session               → router.replace('/signup')
getUser() error/no user  → offline (network) → Retry · otherwise "Please sign in again"
user                     → show name (user_metadata.full_name, display only), email, initials, joined date
```

`getSession()` only reads what's stored on this device. `getUser()` asks Supabase to confirm the token, so the screen shows the server-confirmed user.
The route guard is for the user's experience; data protection comes from the database grants and RLS (A8).
`user_metadata` can be changed by the user, so the name is only displayed, never used to decide access.

## Dev checks (`npm run test:auth-form`)

```
PASS  valid signup form passes
PASS  blank signup form: every field has an error
PASS  name of only spaces counts as blank
PASS  malformed email "student" blocked
PASS  malformed email "student@" blocked
PASS  malformed email "@example.com" blocked
PASS  malformed email "student@example" blocked
PASS  malformed email "stu dent@example.com" blocked
PASS  malformed email "student@@example.com" blocked
PASS  email is trimmed and lower-cased
PASS  7-character signup password blocked
PASS  exactly 8 characters allowed
PASS  mismatched confirmation blocked
PASS  sign-in needs no name and no confirmation
PASS  password is never trimmed or changed
PASS  confirmation must match exactly (trailing space counts)
PASS  offline error (AuthRetryableFetchError) → network message
PASS  invalid_credentials → friendly wrong-password text
PASS  user_already_exists → suggest signing in
PASS  HTML gateway page is never shown
PASS  profile: name, initials and date from a full user
PASS  profile: missing name falls back safely; initial from email
PASS  profile: non-text name and bad date fall back
PASS  profile: no metadata, no email, no date

24 checks passed
```
