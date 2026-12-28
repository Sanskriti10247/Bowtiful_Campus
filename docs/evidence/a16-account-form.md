# Assignment 16: Signup / sign-in form evidence

Only made-up test values were used (`test.student@example.com`). At this stage nothing is sent to Supabase.

## Valid form conditions

| Mode | Needs |
| --- | --- |
| Create account | Full name (trimmed, not empty) · valid email (trimmed, lower-cased) · password ≥ 8 characters · confirmation identical to password |
| Sign in | Valid email · password not empty (no length rule, no confirmation) |

Passwords are never trimmed or changed. They're only compared and length-checked (`src/utils/authValidation.ts`).

## Browser checks (web build)

| # | Case | Observed |
| --- | --- | --- |
| 1 | Tap 🌸 account icon on Home | Opens `/signup` |
| 2 | Submit an empty signup form | 4 errors: name, email, password, confirmation [screenshot](../screenshots/a16-blank-errors.png) |
| 3 | Email `student@example`, password of 7 characters | "That email doesn’t look right…" and "Use at least 8 characters." |
| 4 | Confirmation differs | "Passwords don’t match." [screenshot](../screenshots/a16-signup-errors.png) |
| 5 | Input types | Email field `type=email`; both password fields `type=password` (masked) |
| 6 | Switch to Sign in | Email kept; password emptied; errors cleared; no name or confirmation field |
| 7 | Sign in with valid email and 3-character password | Accepted locally (no length rule on sign-in); notice says you're **still browsing as a guest**; stays on `/signup` [screenshot](../screenshots/a16-signin-valid.png) |
| 8 | Switch back to Create account | Both password fields empty, notice gone |
| 9 | Valid signup | Local notice only; no navigation, no account, no session [screenshot](../screenshots/a16-signup-valid.png) |
| 10 | Typed passwords in console output | None found |
| 11 | Back to the shop | Returns to Home |
| 12 | Small screen 320×568 | Form scrolls; submit reachable (y 384–436) and works [screenshot](../screenshots/a16-small-screen.png) |

No console errors.

## Keyboard handling

The form sits in a `KeyboardAvoidingView` (padding on iOS, height on Android) inside a `ScrollView` with `keyboardShouldPersistTaps="handled"`, so the submit button can be scrolled to and tapped while the keyboard is open.
The Return key moves name → email → password → confirm, then submits. A browser has no on-screen keyboard, so this part has to be checked on a phone (demo video).

## Validation boundary checks (`npm run test:auth-form`)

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

16 checks passed
```
