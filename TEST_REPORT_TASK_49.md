# Task #49 — Full app test pass (Ludus)

Verification-only end-to-end pass run via the testing skill (Playwright +
Clerk programmatic auth) on the Expo web build at `/`. No Ludus app code
was modified.

## Test runs executed

| # | Scope | Status |
|---|-------|--------|
| 1 | Broad pass: splash → auth screens → onboarding → plan-ready → trial → home (incl. Coach L chat) → generate (forging/shuffle) → workout → victory | failure (halted at Victory) |
| 2 | Progress + Profile + Edit Profile | failure (edit-profile non-persistence) |
| 3 | Sign-out + Delete (initial attempt) | failure (blank onboarding for new user) |
| 4 | Sign-out + Delete (bypassing onboarding) | success |
| 5 | Manage Subscription deep-link from /profile | failure (control absent) |
| 6 | START FREE TRIAL sandbox flow + entitlement gating | success |
| 7 | Server-side session persistence after Victory | success |
| 8 | Delete-account effect (Clerk user actually deleted?) | success (test) — bug confirmed |

## Per-area verdicts

| # | Area | Verdict | Evidence / notes |
|---|------|---------|------------------|
| 1 | Splash | PASS | Logo + animated CTA rendered. (Run 1 — `9utNrFl.jpeg`) |
| 2 | Sign-in / Sign-up / Forgot-password screens | PASS | All three routes render the expected forms. (Run 1) |
| 3 | Auth guard | PASS | Visiting `/(tabs)/home` while signed-out redirects to `/sign-in`. (Run 1) |
| 4 | Clerk programmatic sign-in | PASS | Worked across all runs. |
| 5 | Onboarding (returning Clerk user) | PASS | Run 1 walked the full prompt chain (name/consistency/duration/equipment/goal) and reached plan-ready. |
| 5b | Onboarding (brand-new Clerk user) | **FAIL** | Run 3: `/onboarding` rendered blank — only "Skip onboarding" + dev controls. Console showed `GET /api/profile 404` and `GET /api/streak 404` during load. (`mFePXqV.jpeg`) |
| 6 | Plan-ready animation | PASS | Reached and continued. (Run 1) |
| 7 | Trial paywall — render | PASS | Perks, price, START FREE TRIAL, Restore Purchases, "No thanks" all render. Restore tapped without crash; "No thanks" routed into the app. (Runs 1, 6) |
| 7a | Trial paywall — START FREE TRIAL (mocked purchase) | PASS | Run 6: tapping START FREE TRIAL stayed on `/trial` and surfaced the mocked message *"Subscriptions are not available in this build"* with no JS error / unhandled rejection. RevenueCat purchase path is safely no-oped on web. |
| 7b | Entitlement gating (non-entitled user) | **PARTIAL / FAIL** | Run 6: a non-entitled user could SHUFFLE / generate workouts 5+ times in a row without ever being gated (no paywall reappearance, no "limit reached" message, generate button remained active). If the product spec is "unlimited generation only for entitled users", this is a regression — gating is currently absent on web. |
| 7c | Entitlement gating (entitled user) | NOT TESTABLE | RevenueCat is mocked to `entitled = false` on web; cannot exercise the entitled path without native sandbox. Recommend a dev override flag to flip entitlement for testing. |
| 8 | Home arena | PASS | Readiness ring, M–S week pills, today's-workout hero tile, and Coach L brief all render. (Run 1) |
| 9 | Coach L chat sheet | PASS | Sheet opened from home, message sent, assistant reply received. (Run 1) |
| 10 | Workout generation | PASS | Forging animation → reveal with name/rounds/work-rest/exercise preview; SHUFFLE re-generated. (Run 1) |
| 11 | Workout execution (Active Arena) | PASS | Phase indicator, round ring, Next Move, exercise images all worked. (Run 1) |
| 12 | Victory & debrief | **FAIL** | Count-up + feel rating worked, but the AI debrief stuck on "Coach L is reviewing your session…" indefinitely; the TALK control never appeared (it is gated on the debrief load completing). (`K4Dt6gd.jpeg`) |
| 12a | Server-side session persistence after Victory | PASS | Run 7: `GET /api/sessions/recent` returned a JSON entry for the just-completed session, and `/(tabs)/progress` reflected `1 session, 636 total reps, 1-day streak`. |
| 13 | Performance Arc (Progress) | PASS | 30-day heatmap, current/longest streak, sessions/total reps/avg duration, and Today's Focus primary+secondary all rendered. (Runs 2, 7) |
| 14 | Profile screen | PASS | Plan summary, identity (matching Clerk email), subscription status (`Free plan`), Sign Out and Delete Account all visible. (Runs 2, 4, 5) |
| 14a | Manage Subscription | **FAIL** | Run 5: there is **no** "Manage Subscription" control on `/profile`. The closest control is a button labeled `Free plan` with subtext `Start your free trial` (aria-ref e72) which routes to the paywall, not to a store deep-link. Per task spec ("'Manage Subscription' opens the correct store deep link") this requirement is not met. (`MB7J6V0.jpeg`, `IaxFq2S.jpeg`) |
| 15 | Edit Profile | **FAIL** | Form prefills correctly and "Save changes" returns to /profile without error, but the change does not persist — profile still shows the default name "Athlete" and unchanged plan summary. (`iqnzqHo.jpeg`) |
| 16 | Sign Out | PASS | Returns the user to the signed-out splash. (Run 4) |
| 17 | Delete Account — confirmation UX | PASS | 2-step destructive confirmation works ("Type DELETE to confirm" → "Delete forever") and the local session ends. (Run 4) |
| 17a | Delete Account — actually removes the user | **FAIL** | Run 8: server returned `DELETE /api/account → 204`, but Clerk-side deletion did not occur. After the flow, signing back in with the same email succeeded immediately and `/profile` still showed all of the user's prior data (`Athlete`, original email, plan fields intact). The previous run's Clerk console log `"You need to provide additional verification to perform this operation"` corroborates this — the server is using a session-scoped client call that requires re-auth, instead of the backend SDK with the secret key. |

## Cross-cutting findings

- `/api/profile` and `/api/streak` 404 during initial post-sign-in load for new users. Likely the root cause of the blank `/onboarding` (Bug #1).
- RevenueCat publishable-key warnings on web. Expected (no native SDK) but worth gating to silence noise.
- Clerk dev-key warnings and a few CSP `inline-style refused` messages in the console — non-blocking.
- Intermittent blank/white *screenshots* during navigation transitions in some runs. Aria snapshots and network logs always showed expected state, so this is a screenshot-timing artefact, not a real render bug.
- No broken images observed.
- No layout breakage observed at 400×800 on the screens that did render.

## Severity-ordered fix list

1. **P1 — Onboarding renders blank for brand-new Clerk users.** `/onboarding` shows only "Skip onboarding" + dev controls because `GET /api/profile` and `GET /api/streak` 404 for users that don't yet have rows. Fix: auto-create a draft profile + zero-streak row on first sign-in, OR have the server return an empty default (200 with empty payload) instead of 404, OR have the screen render the first prompt while those queries are in their `loading/empty` state.
2. **P1 — Edit Profile save does not persist.** `PATCH /api/profile` is either not sent, not awaited before navigating back, or its response/cache isn't invalidated. Fix: make Save await the mutation, then `queryClient.invalidateQueries(['profile'])` before navigating.
3. **P1 — Victory debrief stuck.** After tapping a feel rating the card stays on "Coach L is reviewing your session…" forever; the TALK control (gated on the debrief load completing) never appears. Fix: surface debrief errors instead of leaving the loading state, ensure the debrief endpoint is called for the just-saved session, and time-bound the loading state.
4. **P1 — Account deletion incomplete on Clerk.** `DELETE /api/account` returns `204` but the Clerk user remains and the user can sign back in with their email and recover all data. Fix: server-side delete should use the Clerk **backend** SDK (`clerkClient.users.deleteUser(userId)` with the secret key) inside the same `DELETE /api/account` handler.
5. **P1 — Manage Subscription control is absent.** Profile shows a `Free plan` → `Start your free trial` CTA but no store deep-link. Fix: add a "Manage Subscription" entry that calls `Linking.openURL` with the platform-appropriate URL (`itunes.apple.com/account/subscriptions`, `play.google.com/store/account/subscriptions`) or RevenueCat's `managementURL` when entitled.
6. **P2 — Entitlement gating is missing for unlimited generation.** Non-entitled users can SHUFFLE workouts indefinitely. Fix: gate generate / SHUFFLE behind the RevenueCat entitlement check and surface the paywall when the daily limit is hit.
7. **P2 — `/api/profile` and `/api/streak` should not 404 for new users.** Return an empty default so clients don't have to special-case error states.
8. **P3 — RevenueCat publishable-key warnings on web.** Gate RevenueCat init to native platforms (`Platform.OS !== 'web'`) or provide a no-op web shim.

## Out of scope (per task)

- No code fixes were applied. Each bug above is a candidate follow-up task.
- No real RevenueCat purchases / native device-lab tests / store-submission checks.
- No performance / load / security testing.

## Screenshot artefacts (preserved at `/tmp/testing-screenshots/`)

- Run 1: `9utNrFl.jpeg`, `NAIWhZG.jpeg`, `K4Dt6gd.jpeg` (broad pass through Victory)
- Run 2: `iqnzqHo.jpeg` (edit-profile non-persistence)
- Run 3: `mFePXqV.jpeg` (blank onboarding)
- Run 5: `MB7J6V0.jpeg`, `IaxFq2S.jpeg` (Manage Subscription absent)
- Runs 4, 6, 7, 8: aria snapshots + server logs captured in test output (screenshots not separately retained).
