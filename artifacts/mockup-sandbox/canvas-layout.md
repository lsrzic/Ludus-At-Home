# Canvas Layout Reference

This file tracks the canvas board layout for the Ludus At Home design mockups.
Canvas changes are applied via platform API (`applyCanvasActions`) and persist
in the workspace canvas state, but are not reflected in the git diff. This file
serves as the source of truth for the intended canvas layout.

## Main Flow (x = -700 … +1500)

All main-flow sections start at **x = -700**. Frames are 390 × 844 px with a
50 px gap between frames (x-step = 440). Sections are separated by 100 px
vertical gap. Each section label sits 60 px above its first frame row.

| Row | Section label        | y (label) | y (frames) | Frames (left → right)                                                                           |
|-----|----------------------|-----------|------------|-------------------------------------------------------------------------------------------------|
| 1   | ONBOARDING FLOW      | 540       | 600        | Splash · Login · SignUp · ForgotPassword · ForgotPasswordReset · Onboarding · PlanReady        |
| 2   | MAIN APP             | 1524      | 1584       | Home · Generate                                                                                 |
| 3   | WORKOUT SESSION      | 2508      | 2568       | Workout · Victory                                                                               |
| 4   | PROGRESS             | 3512      | 3572       | Progress                                                                                        |
| 5   | PROFILE & ACCOUNT    | 4016      | 4076       | Profile · EditProfile · EditInjuries · WorkoutHistory · ExerciseManager                        |
| 6   | SUBSCRIPTION         | 5020      | 5080       | Trial                                                                                           |
| 7   | COACH TOOLS          | 6024      | 6084       | MyWorkouts · BrowseCoachSets · CoachsCorner · WorkoutCreator                                   |

Frame x-positions for ONBOARDING FLOW (x-step = 440, starting at x = -700):
- Splash:               x = -700
- Login:                x = -260  (component exists; canvas frame pending)
- SignUp:               x =  180  (component exists; canvas frame pending)
- ForgotPassword:       x =  620  (component exists; canvas frame pending)
- ForgotPasswordReset:  x = 1060  (step 2 of forgot-password flow; added in task 90)
- Onboarding:           x = 1500
- PlanReady:            x = 1940

## Design Explorations Cluster (x ≈ 1940 … 4580)

| Label                              | y (label) | y (frames) | Frames                                          |
|------------------------------------|-----------|------------|-------------------------------------------------|
| LIVE APP / DESIGN EXPLORATIONS     | -600      | -600       | Ludus At Home ×3 · Enter the Arena — Redesigned |
| A1 POLISH — SHARPER EDITORIAL      | 1524      | 1584       | A1.1 Tight · A1.2 Magazine · A1 Sharper        |
| PROGRESS POLISH                    | 2508      | 2568       | P1 Anchored · P2 Composed                      |

## Shape IDs reference

| Shape ID                   | Label                  | Notes                                              |
|----------------------------|------------------------|----------------------------------------------------|
| flow-splash                | Splash                 | Onboarding row, x=-700                             |
| (auto)                     | Login                  | Onboarding row, x=-260; component exists, task 87  |
| (auto)                     | Sign Up                | Onboarding row, x=180; component exists, task 87   |
| (auto)                     | Forgot Password        | Onboarding row, x=620; component exists, task 87   |
| niOqFhrQXy2GeihabTfRt      | Forgot Password Reset  | Onboarding row, x=1060; added in task 90           |
| flow-onboarding            | Onboarding             | Onboarding row, x=1500                             |
| flow-plan-ready            | PlanReady              | Onboarding row, x=1940                             |
| flow-home            | Home             | Main App row                    |
| flow-generate        | Generate         | Main App row                    |
| flow-workout         | Workout          | Session row                     |
| flow-victory         | Victory          | Session row                     |
| flow-progress        | Progress         | Progress row                    |

## Component file locations

All main-flow mockup components live in:
`artifacts/mockup-sandbox/src/components/mockups/dir-b-quiet/`

Shared design tokens are exported from `_theme.ts` in that same directory.
