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

  coachTextQuestion: {
    fontFamily: FontFamily.dmSansRegular,
    fontSize: 28,
    lineHeight: 38,
    letterSpacing: -0.3,
  } as TextStyle,

  pillText: {
    fontFamily: FontFamily.dmSansMedium,
    fontSize: 16,
  } as TextStyle,
} as const;
