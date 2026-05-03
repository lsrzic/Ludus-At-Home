/**
 * Design tokens — spacing, radii, stroke weights, shadows, layout helpers.
 * 8pt grid scale; tight 3-step radius scale (sm/md/lg) — pill is kept as
 * an alias but resolves to `lg` so the entire app drops the
 * pill-everywhere look in favour of soft rounded rectangles.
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
  sm: 10,
  md: 14,
  lg: 16,
  pill: 16,
} as const;

/**
 * Stroke weights for SVG, dividers and accent rules.
 */
export const Stroke = {
  hair: 1,
  thin: 1.5,
  med: 2,
  thick: 4,
  ring: 8,
} as const;

/* Page-level horizontal padding (8pt grid). */
export const H_PAD = 24;

/* Standard tap-target height for primary buttons. */
export const BTN_H = 52;

/* Legacy aliases — all snap to the rounded-rect Radius scale. */
export const CARD_RADIUS = Radius.lg;       // 16 — cards, image containers
export const BTN_RADIUS_PILL = Radius.md;   // 14 — primary CTA (no longer pill)
export const BTN_RADIUS_RECT = Radius.md;   // 14 — rectangular buttons
export const INPUT_RADIUS = Radius.md;      // 14 — text inputs
export const CHIP_RADIUS = Radius.sm;       // 10 — small chips, badges
export const TAG_RADIUS = Radius.sm;        // 10 — option pills

export const SHADOW_CARD = {
  boxShadow: '0px 1px 0px rgba(0, 0, 0, 0.35)',
  elevation: 0,
} as const;

export const SHADOW_SUBTLE = {
  boxShadow: '0px 1px 0px rgba(0, 0, 0, 0.25)',
  elevation: 0,
} as const;

const WEB_TOP_PAD = 60;
const WEB_BOT_PAD = 32;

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
