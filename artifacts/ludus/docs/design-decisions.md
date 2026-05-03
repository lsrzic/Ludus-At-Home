# Ludus design polish — decisions log

This pass was a polish + consistency sweep, not a redesign. The visual
language did not change; the goal was to remove duplication, unify CTAs
onto a single component, and tighten the design-token foundations.

## Primary CTAs unified onto `GoldButton`

Every screen used to ship its own white-pill `Pressable` with the same
`height: BTN_H`, `Colors.white` background, and `Typography.buttonLabel`.
They are now all `<GoldButton variant="primary" />`, which already
supports `loading` and `disabled` states:

- `app/(auth)/sign-in.tsx` — `SIGN IN`
- `app/(auth)/sign-up.tsx` — `CONTINUE` and `VERIFY`
- `app/(auth)/forgot-password.tsx` — `SEND CODE` and `SET NEW PASSWORD`
- `app/(tabs)/home.tsx` — `ENTER THE ARENA`
- `app/(tabs)/trial.tsx` — `START FREE TRIAL`
- `app/(tabs)/workout.tsx` — `START`
- `app/(tabs)/edit-profile.tsx` — `SAVE CHANGES`
- `app/(tabs)/victory.tsx` — `DONE` (uses `GoldButton` `mirror`
  variant — same component, frosted treatment fits the victory hero)
- `app/(tabs)/onboarding.tsx` — `CONFIRM` (wrapped in the existing
  `Animated.View` so the reveal animation is preserved)

### Documented exception

`app/(tabs)/index.tsx` `BUILD MY PLAN` is the splash hero. Its
chevron-capsule expansion and shimmer sweep are driven by seven
animation values; collapsing it onto `GoldButton` would require
redesigning the hero. That is out of scope for a polish pass and is
tracked as a separate splash-CTA refresh task.

The home screen's hero workout *card* is intentionally a custom
`Pressable` with its own press-scale animation. The animation helpers
were renamed `cardScale` / `handleCardPress*` so they cannot be
mistaken for leftover CTA scaffolding.

## Auth fields share a focus-state component

All auth inputs now go through `components/AuthField.tsx` which renders
the shared label / input / error block and applies a gold focus border
plus a faint highlight fill on focus, and a crimson border when an
error is shown for the field. This replaces three duplicate inline
input styles.

## Centralised copy maps in `lib/labels.ts`

`workoutCopy()` and `getTierLabel()` were inline in `home.tsx`, while
`GOAL_LABEL`, `LEVEL_LABEL`, and `EQUIPMENT_LABEL` were duplicated in
`profile.tsx`, `edit-profile.tsx`, and `onboarding.tsx`. They now live
in one dependency-free `lib/labels.ts` module and every screen imports
from it.

## Colour token consolidation

`constants/colors.ts` previously declared 11 distinct
`Colors.glass.white*` opacity tokens, several with near-identical
values. They are collapsed to one canonical 8-step white-overlay scale:

| Token            | Opacity | Role                                 |
| ---------------- | ------- | ------------------------------------ |
| `whiteFill`      | `0.08`  | surface fill, faint skeleton         |
| `whiteBorder`    | `0.15`  | subtle borders                       |
| `whiteMid`       | `0.22`  | mid borders, mirror fill             |
| `whiteHighlight` | `0.35`  | highlight stripe, press hover        |
| `whiteStrong`    | `0.50`  | strong border, progress fill         |
| `whiteSoft`      | `0.60`  | soft secondary text                  |
| `whiteDim`       | `0.75`  | dim body text                        |
| `whiteSkeleton`  | `0.82`  | bright body text / skeleton          |

The deprecated names (`whiteFaint`, `whitePressHover`, `whiteFull`) were
removed; the only remaining callsite was migrated to `whiteFill`.
Consumers can no longer drift between near-duplicate names.

## Stroke-width scale in `constants/spacing.ts`

A new `Stroke` token (`hair: 1, thin: 2, med: 3, thick: 6, ring: 10`)
is the single source of truth for SVG stroke widths. Adopted by
`ReadinessRing`, `RadarChart`, the victory ring, and
`RoundProgressBar` (segment height + gap now flow through `Stroke`,
`Spacing`, and `Radius` instead of magic numbers).

## `getTopPad` / `getBotPad` helpers + `PadPreset`

`Platform.OS === 'web' ? 67 : insets.top` was repeated by hand across
the app. The formula now lives in `constants/spacing.ts` and accepts
`{ offset, min }` so screens can preserve their native rhythm without
inlining the formula:

| Preset                | Offset | Min | Used by                              |
| --------------------- | ------ | --- | ------------------------------------ |
| `PadPreset.tab`       | 0      | 0   | every tab root                       |
| `PadPreset.auth`      | 48     | 64  | sign-in, sign-up, forgot-password    |
| `PadPreset.onboarding`| 16     | 80  | onboarding (hero spacing)            |

Tab roots use the bare helper. Auth and onboarding pass their preset
so the native top/bottom inset rhythm matches the iOS reference.

## Tab roots no longer carry a back button

`progress.tsx` is in `BottomNav`, so its redundant back-arrow header
was removed and the title now sits flush like the other bottom-nav
roots. `profile.tsx` is reached via `router.push('/profile')` from
home (it is not in `BottomNav`), so it keeps its back button as the
only in-app way back.

## Palette reconciliation

`Colors.placeholder` was a near-duplicate alias of `Colors.muted` with
the exact same opacity. The alias has been removed and its only
consumer (`onboarding.tsx`) was migrated to `Colors.muted`, so all
placeholder text now flows through one token.

## 🔥 emoji on progress → Feather icon

`app/(tabs)/progress.tsx` renders the streak hero with `<Feather
name="zap" />` instead of the 🔥 emoji glyph, so it matches the Feather
iconography used in `BottomNav`, `home.tsx`, and the workout phase
pill.
