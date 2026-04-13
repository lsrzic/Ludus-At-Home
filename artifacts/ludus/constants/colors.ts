export const Colors = {
  arenaBlack: '#0E0E0E',
  iron: '#141414',
  crimson: '#9B1D20',
  gold: '#ffc003',
  stoneGrey: '#888888',
  white: '#FFFFFF',
  surface: '#1A1A1A',
  border: '#2C2C2C',

  divider: 'rgba(255,255,255,0.12)',
  muted: 'rgba(255,255,255,0.42)',

  danger: '#FF8080',

  glass: {
    baseFill: 'rgba(26,26,26,0.95)',
    borderSubtle: '#2C2C2C',
    tintCrimson: 'rgba(155,29,32,0.10)',
    activeCrimsonBorder: 'rgba(155,29,32,0.30)',
    activeCrimsonBg: 'rgba(155,29,32,0.06)',
    whiteFill: 'rgba(255,255,255,0.08)',
    whiteBorder: 'rgba(255,255,255,0.15)',
    whiteHighlight: 'rgba(255,255,255,0.35)',
    whiteMid: 'rgba(255,255,255,0.22)',
    whiteFull: 'rgba(255,255,255,0.50)',
    whiteSoft: 'rgba(255,255,255,0.60)',
    whiteStrong: 'rgba(255,255,255,0.45)',
    whitePressHover: 'rgba(255,255,255,0.32)',
    whiteDim: 'rgba(255,255,255,0.75)',
    whiteFaint: 'rgba(255,255,255,0.10)',
    whiteSkeleton: 'rgba(255,255,255,0.82)',
    overlay: 'rgba(0,0,0,0.55)',
    overlayLight: 'rgba(0,0,0,0.38)',
    crimsonStrong: 'rgba(155,29,32,0.35)',
    crimsonBorder: 'rgba(155,29,32,0.25)',
    dangerBorder: 'rgba(232,64,64,0.55)',
    mirrorBorder: 'rgba(220,235,255,0.75)',
    mirrorFill: 'rgba(160,185,220,0.18)',
  },

  gold_dim: 'rgba(255,192,3,0.18)',
  gold_dim2: 'rgba(255,192,3,0.10)',
  gold_glow: 'rgba(255,192,3,0.42)',
  gold_border: 'rgba(255,192,3,0.20)',
  gold_border2: 'rgba(255,192,3,0.25)',

  crimson_dim: 'rgba(155,29,32,0.12)',

  parchment: {
    bgDark: 'rgba(14,12,4,0.88)',
    bgDeep: 'rgba(10,8,2,0.72)',
    bgDeeper: 'rgba(14,12,4,0.82)',
    borderDim: 'rgba(168,124,40,0.35)',
    borderMid: 'rgba(168,124,40,0.55)',
    borderStrong: 'rgba(168,124,40,0.70)',
    borderBright: 'rgba(180,140,30,0.60)',
  },

  warn: {
    fill: 'rgba(232,64,64,0.18)',
    border: 'rgba(232,64,64,0.50)',
  },

  depth: {
    shadow: 'rgba(0,0,0,0.60)',
    shadowDeep: 'rgba(0,0,0,0.85)',
    surface: '#1A1A1A',
  },

  ember: '#7A1518',
  placeholder: '#555555',
  crimsonStrong: 'rgba(155,29,32,0.80)',

  gradient: {
    arenaScrim: [
      'rgba(14,14,14,0.52)',
      'rgba(14,14,14,0.68)',
      'rgba(14,14,14,0.90)',
      'rgba(14,14,14,0.98)',
      'rgba(14,14,14,1.0)',
    ] as const,
    warmFade: [
      'transparent',
      'rgba(8,5,0,0.55)',
      'rgba(8,5,0,0.95)',
    ] as const,
    warmFadeMd: [
      'transparent',
      'rgba(8,5,0,0.72)',
      '#0E0E0E',
    ] as const,
    heroScrimLight: [
      'rgba(14,14,14,0.55)',
      'rgba(14,14,14,0.80)',
      'rgba(14,14,14,1.0)',
    ] as const,
    heroScrimDeep: [
      'rgba(14,14,14,0.70)',
      'rgba(14,14,14,0.88)',
      'rgba(14,14,14,1.0)',
    ] as const,
    indexTopScrim: [
      'rgba(14,14,14,1)',
      'rgba(14,14,14,0.88)',
      'rgba(14,14,14,0.28)',
      'transparent',
    ] as const,
    indexEdgeDim: [
      'rgba(14,14,14,0.60)',
      'transparent',
      'transparent',
      'rgba(14,14,14,0.60)',
    ] as const,
    indexBottomRise: [
      'transparent',
      'rgba(10,10,10,0.55)',
      'rgba(10,10,10,0.92)',
      '#0E0E0E',
    ] as const,
    shimmerPulse: [
      'rgba(255,255,255,0)',
      'rgba(255,255,255,0.12)',
      'rgba(255,255,255,0.22)',
      'rgba(255,255,255,0.12)',
      'rgba(255,255,255,0)',
    ] as const,
    shimmerEdge: [
      'rgba(255,255,255,0.18)',
      'rgba(255,255,255,0.0)',
    ] as const,
    shimmerShort: [
      'rgba(255,255,255,0)',
      'rgba(255,255,255,0.12)',
      'rgba(255,255,255,0)',
    ] as const,
    mirrorSheen: [
      'rgba(255,255,255,0.55)',
      'rgba(200,220,255,0.18)',
      'rgba(180,160,240,0.10)',
      'rgba(120,200,255,0.14)',
      'rgba(255,255,255,0.04)',
    ] as const,
    mirrorTop: [
      'rgba(255,255,255,0.60)',
      'rgba(255,255,255,0.00)',
    ] as const,
  },
};

export const CategoryColor = {
  cardio: '#888888',
  strength: '#aaaaaa',
  hybrid: '#9B1D20',
} as const;
