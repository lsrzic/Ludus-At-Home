import { TextStyle } from 'react-native';

export const FontFamily = {
  barlowBold: 'BarlowCondensed_700Bold',
  barlowRegular: 'BarlowCondensed_400Regular',
  dmSansSemiBold: 'DMSans_600SemiBold',
  dmSansMedium: 'DMSans_500Medium',
  dmSansRegular: 'DMSans_400Regular',
} as const;

/**
 * Single source of truth for type styles. Letter-spacing held in the
 * 0.5–2 range outside of small all-caps eyebrows; display sizes capped
 * to fit a 390pt-wide screen with horizontal padding on each side.
 */
export const Typography = {
  /* ── Display / Hero ─────────────────────────────────────────────────── */
  display: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 56,
    letterSpacing: 1,
    lineHeight: 58,
  } as TextStyle,

  heroNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 52,
    lineHeight: 54,
    letterSpacing: -0.5,
  } as TextStyle,

  heroTimer: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 64,
    letterSpacing: -1.5,
    lineHeight: 64,
  } as TextStyle,

  heroTimer72: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 56,
    letterSpacing: -1.5,
    lineHeight: 58,
  } as TextStyle,

  heroTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 40,
    letterSpacing: 0.8,
    lineHeight: 44,
  } as TextStyle,

  heading: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 44,
    letterSpacing: 0.5,
    lineHeight: 46,
  } as TextStyle,

  heroExerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    letterSpacing: 0.8,
    lineHeight: 36,
  } as TextStyle,

  badgeNumber: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 44,
    letterSpacing: 1,
    lineHeight: 46,
  } as TextStyle,

  headlineName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 28,
    letterSpacing: 2,
    lineHeight: 32,
  } as TextStyle,

  headlineArena: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 38,
    letterSpacing: 2,
    lineHeight: 44,
  } as TextStyle,

  ringScore: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 44,
    lineHeight: 48,
  } as TextStyle,

  /* ── Section / Card titles ──────────────────────────────────────────── */
  sectionTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    letterSpacing: 1.5,
  } as TextStyle,

  cardTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 24,
    letterSpacing: 0.3,
    lineHeight: 28,
  } as TextStyle,

  cardNameLight: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 26,
    lineHeight: 30,
  } as TextStyle,

  cardNameBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 26,
    lineHeight: 30,
  } as TextStyle,

  /* ── Stats ──────────────────────────────────────────────────────────── */
  statLarge: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 30,
    lineHeight: 34,
  } as TextStyle,

  statMedium: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 26,
    lineHeight: 28,
  } as TextStyle,

  statSmall: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
    letterSpacing: 1,
  } as TextStyle,

  statDisplay: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    lineHeight: 36,
  } as TextStyle,

  statHero: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    letterSpacing: 0.8,
    lineHeight: 36,
  } as TextStyle,

  statValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    lineHeight: 24,
  } as TextStyle,

  statSection: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 20,
    letterSpacing: 2,
  } as TextStyle,

  statNextUp: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 30,
    letterSpacing: 0.8,
    lineHeight: 34,
  } as TextStyle,

  focusValue: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 20,
    letterSpacing: 0.5,
  } as TextStyle,

  focusValueSm: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 15,
    letterSpacing: 0.5,
  } as TextStyle,

  /* ── Body / Coach ───────────────────────────────────────────────────── */
  bodyLarge: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.2,
  } as TextStyle,

  coachText: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.2,
  } as TextStyle,

  bodyMedium: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 13,
    lineHeight: 20,
  } as TextStyle,

  bodySmall: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    lineHeight: 18,
  } as TextStyle,

  bodyDetail: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 14,
    lineHeight: 22,
  } as TextStyle,

  caption: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    lineHeight: 16,
  } as TextStyle,

  pillText: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 16,
  } as TextStyle,

  subHeadline: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 12,
    letterSpacing: 1,
    lineHeight: 18,
  } as TextStyle,

  legalCaption: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 10,
    letterSpacing: 0.2,
    lineHeight: 14,
  } as TextStyle,

  skipTextSm: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 14,
  } as TextStyle,

  writingSub: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 1,
  } as TextStyle,

  timerHint: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.5,
    lineHeight: 14,
  } as TextStyle,

  /* ── Labels / Eyebrows ──────────────────────────────────────────────── */
  label: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    letterSpacing: 1.5,
  } as TextStyle,

  labelSmall: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 1.2,
  } as TextStyle,

  labelTracked: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    letterSpacing: 1.5,
  } as TextStyle,

  labelLoose: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
  } as TextStyle,

  badge: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 11,
    letterSpacing: 1.5,
  } as TextStyle,

  chipText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 10,
    letterSpacing: 1,
  } as TextStyle,

  tag: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1.5,
  } as TextStyle,

  tagSmall: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 10,
    letterSpacing: 1,
  } as TextStyle,

  exerciseName: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 0.5,
  } as TextStyle,

  exerciseCat: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 9,
    letterSpacing: 1.2,
  } as TextStyle,

  exerciseRepsSm: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 0.5,
  } as TextStyle,

  /* ── Buttons ────────────────────────────────────────────────────────── */
  buttonLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2,
  } as TextStyle,

  buttonLabelPrimary: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 15,
    letterSpacing: 2,
  } as TextStyle,

  buttonLabelSmall: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    letterSpacing: 2,
  } as TextStyle,

  buttonLabelDanger: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2,
  } as TextStyle,

  buttonLabelGhost: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
  } as TextStyle,

  buttonLabelMirror: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 1.5,
  } as TextStyle,

  buttonSublabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 13,
    letterSpacing: 1,
  } as TextStyle,

  ctaTextGold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 14,
    letterSpacing: 2,
  } as TextStyle,

  ctaLabelLarge: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
    letterSpacing: 2,
  } as TextStyle,

  /* ── Misc. one-offs ─────────────────────────────────────────────────── */
  navLabel: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 10,
    letterSpacing: 0.3,
  } as TextStyle,

  navTag: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1,
  } as TextStyle,

  ringDelta: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 14,
    letterSpacing: 0.5,
  } as TextStyle,

  ringStatus: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 12,
    letterSpacing: 1.5,
  } as TextStyle,

  roundLabel: {
    fontFamily: FontFamily.barlowRegular,
    fontSize: 11,
    letterSpacing: 1,
  } as TextStyle,

  monogram: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 16,
  } as TextStyle,

  feedbackLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 11,
    letterSpacing: 1.2,
  } as TextStyle,

  perkTitle: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 13,
    letterSpacing: 1.5,
  } as TextStyle,

  pricingFree: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 2,
  } as TextStyle,

  pricingAmount: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    letterSpacing: 1.5,
  } as TextStyle,

  completeLabel: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 2,
    lineHeight: 26,
  } as TextStyle,

  completeLabelBold: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 32,
    letterSpacing: 2,
    lineHeight: 36,
  } as TextStyle,

  heroRepsNum: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 22,
    letterSpacing: 0.5,
    lineHeight: 24,
  } as TextStyle,

  heroScaler: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 14,
  } as TextStyle,

  iconEmoji: {
    fontSize: 36,
  } as TextStyle,

  nameSendIcon: {
    fontFamily: FontFamily.barlowBold,
    fontSize: 18,
  } as TextStyle,

  checkmarkSm: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 14,
    letterSpacing: 1,
    lineHeight: 18,
  } as TextStyle,

  confirmBtnText: {
    fontFamily: FontFamily.dmSansSemiBold,
    fontSize: 15,
    letterSpacing: 1.2,
  } as TextStyle,
} as const;
