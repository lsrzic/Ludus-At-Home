import { TextStyle } from 'react-native';

export const FontFamily = {
  barlowBold: 'BarlowCondensed_700Bold',
  barlowRegular: 'BarlowCondensed_400Regular',
  dmSansSemiBold: 'DMSans_600SemiBold',
  dmSansMedium: 'DMSans_500Medium',
  dmSansRegular: 'DMSans_400Regular',
} as const;

export const Typography = {
  display: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 74,
    letterSpacing: 1.2,
    lineHeight: 76,
  } as TextStyle,

  heroNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 64,
    lineHeight: 64,
    letterSpacing: -1,
  } as TextStyle,

  heroTimer: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 84,
    letterSpacing: -3,
    lineHeight: 84,
  } as TextStyle,

  heroTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 48,
    letterSpacing: 1,
    lineHeight: 50,
  } as TextStyle,

  heading: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 58,
    letterSpacing: 0.5,
    lineHeight: 58,
  } as TextStyle,

  sectionTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    letterSpacing: 1.5,
  } as TextStyle,

  cardTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 26,
    letterSpacing: 0.3,
    lineHeight: 30,
  } as TextStyle,

  statLarge: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    lineHeight: 36,
  } as TextStyle,

  statMedium: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    lineHeight: 28,
  } as TextStyle,

  statSmall: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 20,
    letterSpacing: 1,
  } as TextStyle,

  exerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 0.8,
  } as TextStyle,

  bodyLarge: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 28,
    lineHeight: 38,
    letterSpacing: -0.3,
  } as TextStyle,

  bodyMedium: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    lineHeight: 21,
  } as TextStyle,

  bodySmall: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    lineHeight: 18,
  } as TextStyle,

  caption: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    lineHeight: 16,
  } as TextStyle,

  label: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2.5,
  } as TextStyle,

  labelSmall: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 8,
    letterSpacing: 1.8,
  } as TextStyle,

  buttonLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2.5,
  } as TextStyle,

  buttonLabelPrimary: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 4,
  } as TextStyle,

  buttonLabelSmall: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    letterSpacing: 5,
  } as TextStyle,

  buttonSublabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
  } as TextStyle,

  tag: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 3,
  } as TextStyle,

  tagSmall: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 10,
    letterSpacing: 1,
  } as TextStyle,

  navLabel: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 10,
    letterSpacing: 0.3,
  } as TextStyle,

  navTag: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1.5,
  } as TextStyle,

  coachText: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 28,
    lineHeight: 38,
    letterSpacing: -0.3,
  } as TextStyle,

  pillText: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 16,
  } as TextStyle,

  ringScore: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 52,
    lineHeight: 56,
  } as TextStyle,

  ringDelta: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 16,
    letterSpacing: 1,
  } as TextStyle,

  ringStatus: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 2.5,
  } as TextStyle,

  roundLabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1.5,
  } as TextStyle,

  buttonLabelDanger: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2.5,
  } as TextStyle,

  buttonLabelGhost: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
  } as TextStyle,

  buttonLabelMirror: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 2,
  } as TextStyle,

  monogram: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
  } as TextStyle,

  badge: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 11,
    letterSpacing: 2,
  } as TextStyle,

  chipText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
  } as TextStyle,

  statDisplay: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    lineHeight: 38,
  } as TextStyle,

  cardNameLight: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 28,
    lineHeight: 32,
  } as TextStyle,

  cardNameBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    lineHeight: 32,
  } as TextStyle,

  /* Specific scale steps */
  statHero: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    letterSpacing: 1,
    lineHeight: 40,
  } as TextStyle,

  statValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    lineHeight: 26,
  } as TextStyle,

  statSection: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 4,
  } as TextStyle,

  statSectionSm: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 3.5,
  } as TextStyle,

  statNextUp: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 34,
    letterSpacing: 0.8,
    lineHeight: 38,
  } as TextStyle,

  focusValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 0.5,
  } as TextStyle,

  focusValueSm: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 15,
    letterSpacing: 0.5,
  } as TextStyle,

  labelTracked: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 2,
  } as TextStyle,

  labelLoose: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 8,
    letterSpacing: 2,
  } as TextStyle,

  bodyDetail: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    lineHeight: 22,
  } as TextStyle,

  feedbackLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 1.5,
  } as TextStyle,

  exerciseCat: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 1.5,
  } as TextStyle,

  exerciseRepsSm: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 0.8,
  } as TextStyle,

  timerHint: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.5,
    lineHeight: 16,
  } as TextStyle,

  heroTimer72: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 72,
    letterSpacing: -3,
    lineHeight: 72,
  } as TextStyle,

  heroExerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 40,
    letterSpacing: 1,
    lineHeight: 42,
  } as TextStyle,

  heroRepsNum: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    letterSpacing: 1,
    lineHeight: 26,
  } as TextStyle,

  heroScaler: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 16,
  } as TextStyle,

  iconEmoji: {
    fontSize: 40,
  } as TextStyle,

  badgeNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 56,
    letterSpacing: 1,
    lineHeight: 58,
  } as TextStyle,

  headlineName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 30,
    letterSpacing: 4,
    lineHeight: 34,
  } as TextStyle,

  headlineArena: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 46,
    letterSpacing: 5,
    lineHeight: 56,
  } as TextStyle,

  perkTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 2,
  } as TextStyle,

  pricingFree: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 3.5,
  } as TextStyle,

  pricingAmount: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    letterSpacing: 2,
  } as TextStyle,

  subHeadline: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    letterSpacing: 1.5,
    lineHeight: 20,
  } as TextStyle,

  skipTextSm: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 16,
  } as TextStyle,

  nameSendIcon: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
  } as TextStyle,

  checkmarkSm: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    letterSpacing: 2,
    lineHeight: 18,
  } as TextStyle,

  confirmBtnText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 15,
    letterSpacing: 1.2,
  } as TextStyle,

  ctaTextGold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    letterSpacing: 3,
  } as TextStyle,

  completeLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    letterSpacing: 6,
    lineHeight: 28,
  } as TextStyle,

  completeLabelBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 36,
    letterSpacing: 6,
    lineHeight: 40,
  } as TextStyle,

  ctaLabelLarge: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 17,
    letterSpacing: 2.5,
  } as TextStyle,

  writingSub: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 1.5,
  } as TextStyle,

  legalCaption: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    letterSpacing: 0.2,
    lineHeight: 16,
  } as TextStyle,
} as const;
