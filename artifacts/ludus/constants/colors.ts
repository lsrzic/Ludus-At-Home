const BG = '#0B0E12';
const SURFACE = '#13171D';
const SURFACE_2 = '#1A1F26';
const INK = '#E8ECEF';
const INK_DIM = '#7B848D';
const INK_MUTE = '#4A5159';
const RULE = '#1E242C';
const ACCENT = '#FFC003';
const ACCENT_DIM = 'rgba(255,192,3,0.18)';
const ACCENT_FAINT = 'rgba(255,192,3,0.10)';
const PURPLE = '#9B72E8';
const PURPLE_DIM = 'rgba(155,114,232,0.18)';
const DANGER = '#D26B6B';

export const Colors = {
  arenaBlack: BG,
  surface: SURFACE,
  surface2: SURFACE_2,
  ink: INK,
  white: INK,
  inkDim: INK_DIM,
  muted: INK_DIM,
  inkMute: INK_MUTE,
  border: RULE,
  divider: RULE,
  accent: ACCENT,
  accentDim: ACCENT_DIM,
  accentFaint: ACCENT_FAINT,
  purple: PURPLE,
  purpleDim: PURPLE_DIM,
  danger: DANGER,
  placeholder: INK_MUTE,

  glass: {
    baseFill: SURFACE,
    borderSubtle: RULE,
    whiteFill: 'rgba(232,236,239,0.06)',
    whiteBorder: 'rgba(232,236,239,0.10)',
    whiteStrong: 'rgba(232,236,239,0.36)',
    overlay: 'rgba(11,14,18,0.55)',
    overlayLight: 'rgba(11,14,18,0.38)',
    dangerBorder: 'rgba(210,107,107,0.55)',
  },

  warn: {
    fill: 'rgba(210,107,107,0.14)',
    border: 'rgba(210,107,107,0.50)',
  },

  depth: {
    shadow: 'rgba(0,0,0,0.55)',
    shadowDeep: 'rgba(0,0,0,0.78)',
    surface: SURFACE,
  },

  gradient: {
    arenaScrim: [
      'rgba(11,14,18,0.20)',
      'rgba(11,14,18,0.55)',
      'rgba(11,14,18,0.85)',
      'rgba(11,14,18,0.95)',
      BG,
    ] as const,
    warmFade: [
      'transparent',
      'rgba(11,14,18,0.55)',
      'rgba(11,14,18,0.95)',
    ] as const,
    heroScrim: [
      'rgba(11,14,18,0.55)',
      'rgba(11,14,18,0.85)',
      BG,
    ] as const,
  },
};

export const CategoryColor = {
  cardio: INK_DIM,
  strength: INK,
  hybrid: ACCENT,
} as const;
