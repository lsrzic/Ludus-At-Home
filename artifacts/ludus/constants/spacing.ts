/**
 * Design tokens — spacing, radii, shadows.
 * 8pt grid scale; 4-step radius scale (sm/md/lg/pill).
 */

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/* Page-level horizontal padding (8pt grid). */
export const H_PAD = 20;

/* Standard tap-target height for primary buttons. */
export const BTN_H = 56;

/* Legacy aliases — all snap to the 4-step Radius scale. */
export const CARD_RADIUS = Radius.md;       // 12 — cards, image containers
export const BTN_RADIUS_PILL = Radius.pill; // 999 — pill buttons
export const BTN_RADIUS_RECT = Radius.md;   // 12 — rectangular buttons
export const INPUT_RADIUS = Radius.pill;    // 999 — pill text inputs
export const CHIP_RADIUS = Radius.sm;       // 8 — small chips, badges
export const TAG_RADIUS = Radius.pill;      // 999 — option pills

export const SHADOW_CARD = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.25,
  shadowRadius: 8,
  elevation: 3,
} as const;

export const SHADOW_SUBTLE = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.18,
  shadowRadius: 4,
  elevation: 2,
} as const;
