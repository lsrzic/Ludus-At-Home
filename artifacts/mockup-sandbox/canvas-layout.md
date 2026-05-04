# Canvas Layout Reference

This file tracks the canvas board layout for the Ludus At Home design mockups.
Canvas changes are applied via platform API (`applyCanvasActions`) and persist
in the workspace canvas state, but are not reflected in the git diff. This file
serves as the source of truth for the intended canvas layout.

## Actual Canvas Positions

The canvas uses a base offset of **y = 540** for the first row. Each section
is **984 px** apart vertically. Section labels sit **60 px above** their first
frame row. Frames are 390 × 844 px with a 50 px gap between frames (x-step = 440).
All main-flow sections start at **x = −700**.

### Main Flow (x = −700)

| Row | Section label     | shapeId               | y (label) | y (frames) | Frames (left → right)                                                                           |
|-----|-------------------|-----------------------|-----------|------------|-------------------------------------------------------------------------------------------------|
| 1   | ONBOARDING FLOW   | flow-label-onboarding | 540       | 600        | Splash · Login · SignUp · ForgotPassword · ForgotPasswordReset · Onboarding · PlanReady        |
| 2   | MAIN APP          | flow-label-main       | 1524      | 1584       | Home · Generate · ThisWeek                                                                      |
| 3   | WORKOUT SESSION   | flow-label-session    | 2508      | 2568       | Workout · Victory                                                                               |
| 4   | PROGRESS          | flow-label-progress   | 3492      | 3552       | Progress                                                                                        |
| 5   | PROFILE & ACCOUNT | flow-label-profile    | 4476      | 4536       | Profile · EditProfile · EditInjuries · WorkoutHistory · ExerciseManager                        |
| 6   | SUBSCRIPTION      | flow-label-sub        | 5460      | 5520       | Trial                                                                                           |
| 7   | COACH TOOLS       | flow-label-coach      | 6444      | 6504       | MyWorkouts · BrowseCoachSets · CoachsCorner · WorkoutCreator                                   |

Frame x-positions for MAIN APP row (x-step = 440, starting at x = -700):
- Home:      x = -700
- Generate:  x = -260
- ThisWeek:  x =  180  (shapeId: iPx7PshpumzpTqJsVO9Gd; added in task 93)

Frame x-positions for ONBOARDING FLOW (x-step = 440, starting at x = -700):
- Splash:               x = -700
- Login:                x = -260  (component exists; canvas frame pending)
- SignUp:               x =  180  (component exists; canvas frame pending)
- ForgotPassword:       x =  620  (component exists; canvas frame pending)
- ForgotPasswordReset:  x = 1060  (step 2 of forgot-password flow; added in task 90)
- Onboarding:           x = 1500
- PlanReady:            x = 1940

All main-flow labels use `shapeType: "text"`, `color: "white"`, `size: "m"`,
`font: "sans"`, `w: 800`.

### Design Explorations Cluster (x ≈ 1940–4580)

| Label                                           | shapeId              | x    | y (label) | y (frames) | Frames                                                                  |
|-------------------------------------------------|----------------------|------|-----------|------------|-------------------------------------------------------------------------|
| LIVE APP / DESIGN EXPLORATIONS                  | flow-label-live      | 3700 | 540       | 600        | Ludus At Home ×3 · Enter the Arena — Redesigned                        |
| A1 POLISH — REFINEMENTS OF SHARPER EDITORIAL    | trial-pol-label      | 3700 | 1524      | 1584       | A1.1 Tight & Substantive · A1.2 Magazine Display · A1 Sharper Editorial |
| PROGRESS POLISH — REFINEMENTS OF LIVE SCREEN    | progress-pol-label   | 1940 | 2508      | 2568       | P1 Anchored & Substantive · P2 Cinematic & Composed                     |

## Pending Section Labels

Five section labels are planned but could not be created because the canvas
platform API (`applyCanvasActions create`) does not currently support creating
new shapes. Once the API gains create support, add these as `shapeType: "text"`
shapes (matching the style of the existing labels above):

| shapeId               | x    | y    | text                            |
|-----------------------|------|------|---------------------------------|
| flow-label-progress   | -700 | 3492 | PROGRESS                        |
| flow-label-profile    | -700 | 4476 | PROFILE & ACCOUNT               |
| flow-label-sub        | -700 | 5460 | SUBSCRIPTION                    |
| flow-label-coach      | -700 | 6444 | COACH TOOLS                     |
| flow-label-live       | 3700 | 540  | LIVE APP / DESIGN EXPLORATIONS  |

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
| flow-home                  | Home             | Main App row, x=-700                            |
| flow-generate              | Generate         | Main App row, x=-260                            |
| iPx7PshpumzpTqJsVO9Gd      | ThisWeek         | Main App row, x=180; added in task 93           |
| flow-workout         | Workout          | Session row                     |
| flow-victory         | Victory          | Session row                     |
| flow-progress        | Progress         | Progress row                    |

## Component file locations

All main-flow mockup components live in:
`artifacts/mockup-sandbox/src/components/mockups/dir-b-quiet/`

Shared design tokens are exported from `_theme.ts` in that same directory.
