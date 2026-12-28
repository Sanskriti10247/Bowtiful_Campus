# Assignment 17: Supabase Auth evidence

Test accounts use made-up `@example.com` addresses. Passwords were generated randomly, typed only into the app and never written to this repo, logs or screenshots (password fields are masked).

## Dev project setting: immediate sessions

The brief allows a **separate development project** to skip email confirmation. Before testing, the dev project `bowtiful-campus` had `auth.email.enable_confirmations = true`.
It was changed to `false` with the Supabase CLI (`supabase config push` from a config file declaring only that one key). The CLI showed exactly one change: `auth.email.enable_confirmations: true → false`. Nothing else was touched.
**Never do this on a production project.** If confirmation is switched back on, the app shows the "please confirm" message (case 6) and grants no access.

## Results (web build, real dev project unless marked "mocked")

| # | Case | Observed |
| --- | --- | --- |
| 1 | Create account "Test Student A" | One request to `/auth/v1/signup`; Supabase returned a session; app moved to `/profile` (placeholder) [screenshot](../screenshots/a17-profile-placeholder.png) |
| 1b | Account in Supabase Auth | `auth.users` has `bowtiful.a.…@example.com` with `user_metadata.full_name = "Test Student A"`, confirmed, created 2026-12-28 16:11 UTC. No password is stored in our own tables |
| 2 | Create account again with the same email | "An account with this email already exists. Try signing in instead." Stayed on `/signup` |
| 3 | Sign in with a wrong password | "That email and password don’t match an account." Stayed on `/signup` [screenshot](../screenshots/a17-wrong-password.png) |
| 4 | Sign in while offline (auth requests blocked) | "Couldn’t reach the account service. Check your connection and try again." Stayed on `/signup`; button usable again [screenshot](../screenshots/a17-offline.png) |
| 5 | Slow network (2.5 s delay): press Sign in, force-click it twice more, then press Enter | **1** token request; button showed "Signing you in…" with a spinner; inputs locked; then `/profile` [screenshot](../screenshots/a17-pending.png) |
| 6 | Signup response with a user but **no session** (mocked, as if confirmation were on) | "Account created! Please confirm it from the email we sent, then sign in here. You’re still browsing as a guest." Stayed on `/signup`; both password fields cleared [screenshot](../screenshots/a17-no-session.png) |
| 7 | Sign in as Test Student A | `/profile` |
| 8 | Console output across all runs | 0 lines containing a password, a JWT (`eyJ…`), `access_token` or `refresh_token` |

Known gap, closed in A18: in A17, `/profile` is still an unguarded placeholder, so typing the URL directly shows it. The app itself only navigates there after a real session.

## How the handler decides "signed in"

```text
validate form ── invalid ──► field errors, no request
     │ valid
pendingRef already true? ── yes ──► ignore the tap (no duplicate request)
     │
signUp({ email, password, options.data.full_name })  or  signInWithPassword({ email, password })
     │
 error? ──► friendly message (network / wrong password / exists …), stay
 no session? ──► signup: "please confirm" notice · sign-in: error; passwords cleared; stay
 session ──► clear passwords → router.replace('/profile')
```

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

20 checks passed
```
