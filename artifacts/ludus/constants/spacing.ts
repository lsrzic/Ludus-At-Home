/**
 * Design tokens — spacing, radii, stroke weights, shadows, layout helpers.
 * 8pt grid scale; 4-step radius scale (sm/md/lg/pill).
 */

import { Platform } from 'react-native';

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

/**
 * Stroke weights for SVG, dividers and accent rules.
 * Use these instead of hard-coded `strokeWidth={1|2|6|10}` so chart, ring and
 * card hairlines stay visually consistent.
 */
export const Stroke = {
  hair: 1,    // grid lines, fine borders
  thin: 2,    // accent shapes (radar polygon)
  med: 3,    // accent rules (heroAccent), bar fills
  thick: 6,  // small ring (victory summary)
  ring: 10,  // large readiness ring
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
  boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.25)',
  elevation: 3,
} as const;

export const SHADOW_SUBTLE = {
  boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.18)',
  elevation: 2,
} as const;

const WEB_TOP_PAD = 67;
const WEB_BOT_PAD = 34;

interface PadOpts {
  /** Extra spacing added on top of the safe-area inset (native only). */
  offset?: number;
  /** Minimum total padding (native only). Useful for hero-style screens. */
  min?: number;
}

export function getTopPad(insetTop: number, opts: PadOpts = {}): number {
  if (Platform.OS === 'web') return WEB_TOP_PAD;
  const { offset = 0, min = 0 } = opts;
  return Math.max(insetTop + offset, min);
}

export function getBotPad(insetBottom: number, opts: PadOpts = {}): number {
  if (Platform.OS === 'web') return WEB_BOT_PAD;
  const { offset = 0, min = 0 } = opts;
  return Math.max(insetBottom + offset, min);
}

export const PadPreset = {
  tab: {},
  auth: { offset: 48, min: 64 },
  onboarding: { offset: 16, min: 80 },
} as const;
