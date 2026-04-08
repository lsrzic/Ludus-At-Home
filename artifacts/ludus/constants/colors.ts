export const Colors = {
  arenaBlack: '#0A0A0A',
  iron: '#141414',
  arenaGold: '#FFC003',
  championGold: '#FFD54F',
  highlightGold: '#FFE082',
  deepAmber: '#C8860A',
  shadowBronze: '#7A4F00',
  forgeRed: '#888888',
  steelBlue: '#888888',
  stoneGrey: '#6B6B6B',
  white: '#FFFFFF',
  surface: '#1C1C1C',
  border: '#2A2A2A',
  successGreen: '#aaaaaa',

  glass: {
    baseFill: 'rgba(20,16,6,0.88)',
    shimmerHighlight: 'rgba(255,255,255,0.18)',
    borderGlow: 'rgba(255,192,3,0.35)',
    borderSubtle: 'rgba(255,255,255,0.10)',
    tintGold: 'rgba(255,192,3,0.14)',
    tintGoldWarm: 'rgba(200,134,10,0.22)',
  },

  depth: {
    shadow: 'rgba(0,0,0,0.60)',
    shadowDeep: 'rgba(0,0,0,0.85)',
    specular: 'rgba(255,255,255,0.22)',
    specularGold: 'rgba(255,224,130,0.28)',
    ambientGold: 'rgba(200,134,10,0.07)',
    glowGold: 'rgba(255,192,3,0.18)',
  },
};

export const GoldGradient: readonly [string, string, string, string] = [
  '#FFE082',
  '#FFC003',
  '#C8860A',
  '#7A4F00',
];

export const GoldGradientDark: readonly [string, string, string, string] = [
  '#FFD54F',
  '#FFC003',
  '#C8860A',
  '#7A4F00',
];

export const GoldGradientButton: readonly [string, string, string] = [
  '#FFD54F',
  '#FFC003',
  '#B87A00',
];

export const CategoryColor = {
  cardio: '#888888',
  strength: '#aaaaaa',
  hybrid: '#ffc003',
} as const;
