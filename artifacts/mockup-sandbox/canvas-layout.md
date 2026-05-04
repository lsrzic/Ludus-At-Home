# Canvas Layout Reference

This file tracks the canvas board layout for the Ludus At Home design mockups.
Canvas changes are applied via platform API (`applyCanvasActions`) and persist
in the workspace canvas state, but are not reflected in the git diff. This file
serves as the source of truth for the intended canvas layout.

## Main Flow (x = -700 … +1500)

All main-flow sections start at **x = -700**. Frames are 390 × 844 px with a
50 px gap between frames (x-step = 440). Sections are separated by 100 px
vertical gap. Each section label sits 60 px above its first frame row.

| Row | Section label        | y (label) | y (frames) | Frames (left → right)                                                    |
|-----|----------------------|-----------|------------|---------------------------------------------------------------------------|
| 1   | ONBOARDING FLOW      | 0         | 60         | Splash · Login · Onboarding · PlanReady                                  |
| 2   | HOME                 | 1004      | 1064       | Home · Generate                                                           |
| 3   | WORKOUT SESSION      | 2008      | 2068       | Workout · Victory                                                         |
| 4   | PROGRESS             | 3012      | 3072       | Progress                                                                  |
| 5   | PROFILE & ACCOUNT    | 4016      | 4076       | Profile · EditProfile · EditInjuries · WorkoutHistory · ExerciseManager  |
| 6   | SUBSCRIPTION         | 5020      | 5080       | Trial                                                                     |
| 7   | COACH TOOLS          | 6024      | 6084       | MyWorkouts · BrowseCoachSets · CoachsCorner · WorkoutCreator             |

## Design Explorations Cluster (x ≈ 3000)

Moved far to the right so they don't interrupt the main flow.

| Label                              | y (label) | y (frames) | Frames                                          |
|------------------------------------|-----------|------------|-------------------------------------------------|
| LIVE APP / DESIGN EXPLORATIONS     | 0         | 60         | Ludus At Home ×3 · Enter the Arena — Redesigned |
| A1 POLISH — SHARPER EDITORIAL      | 1070      | 1130       | A1.1 Tight · A1.2 Magazine · A1 Sharper        |
| PROGRESS POLISH                    | 2074      | 2134       | P1 Anchored · P2 Composed                      |

## Component file locations

All main-flow mockup components live in:
`artifacts/mockup-sandbox/src/components/mockups/dir-b-quiet/`

Shared design tokens are exported from `_theme.ts` in that same directory.
