# Assignment 19: Session persistence and logout evidence

Accounts: "Test Student A" and "Test Student B" (made-up `@example.com` addresses). Web build against the real dev project; rows marked "forced" change one browser behaviour to create the condition.

## Setup

- `utils/supabase.ts`: `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: false`. On phones the SDK stores its own session through **AsyncStorage** (`@react-native-async-storage/async-storage`, installed with `npx expo install`). On web it uses the browser's default storage. `react-native-url-polyfill/auto` is loaded for React Native.
- `src/app/_layout.tsx`: on phones, an `AppState` listener calls `startAutoRefresh()` when the app is active and `stopAutoRefresh()` when it isn't. The listener is removed on cleanup. Web is skipped because the browser handles it.
- The app writes no tokens, passwords or "isLoggedIn" flags anywhere. After sign-in, browser storage held exactly one key, the SDK's own `sb-gglekdfxytyffapyyehj-auth-token`.

## Results

| # | Case | Observed |
| --- | --- | --- |
| 1 | Sign in as A, **quit the whole browser**, start a new one with the saved browser storage, tap the account icon | Profile shows Test Student A again (session restored by the SDK, confirmed with `getUser()`) |
| 2 | Sign-out failure (forced: browser storage refuses to delete the session) | "Couldn’t sign you out. Please try again." Stayed on the profile; **bag kept** (2 items · ₹228.00); no false success [screenshot](../screenshots/a19-signout-failed.png) |
| 2b | Reopen the profile after that failure | The SDK had still asked the server to end the session, so the leftover local copy was rejected: "Please sign in again", no private details [screenshot](../screenshots/a19-stale-session.png) |
| 3 | Sign out (server slowed to 1.5 s) | Button disabled with a spinner while waiting [screenshot](../screenshots/a19-signing-out.png); then `/signup`; no `sb-*` key left in storage |
| 4 | Browser **Back** after sign-out | Stayed on `/signup`; no name, email or date visible |
| 5 | Deep link to `/profile` after sign-out | Redirected to `/signup`; nothing private visible |
| 6 | In-app (no reload): bag "1 item · ₹149.00", sign out, Back to the shop | Home has **no bag bar**, so the bag was cleared [screenshot](../screenshots/a19-after-signout-home.png) |
| 7 | Sign in as B in the same browser | Profile shows only Test Student B / `bowtiful.b.…@example.com`; no trace of A on screen [screenshot](../screenshots/a19-profile-b.png) |
| 8 | Sign out while the server is unreachable | Still signed out on this device (`/signup`, no `sb-*` key). With `scope: 'local'` the SDK deletes the local session before calling the server; only the server-side revoke was skipped |
| 9 | Guest after sign-out | Cozy Room products load; adding Snuggle Teddy shows "1 item · ₹599.00" |
| 10 | Console output | 0 lines with a password or token; no page errors |

## How sign-out decides success

```text
signOut({ scope: 'local' })   // SDK: delete this device's session, then ask the server to revoke it
getSession()                  // is a session still stored here?
  ├─ yes → "Couldn’t sign you out" (bag and screen unchanged)
  └─ no  → clearCart() → forget profile details → router.replace('/signup')
```

The profile re-checks the session every time it comes into focus (first open, Back, deep link), and forgets the displayed details when it loses focus. Old details are never shown while it checks again.

## To check on a phone (demo)

Fully close and reopen the app, then open the profile: the session should survive through AsyncStorage (network permitting). Background the app for a while and return: token refresh resumes through the `AppState` listener. A browser can't simulate either of these.
