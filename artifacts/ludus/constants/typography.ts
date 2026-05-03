import { TextStyle } from 'react-native';

export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

const REG = FontFamily.regular;
const MED = FontFamily.medium;
const SEMI = FontFamily.semibold;

export const Typography = {
  display: {
    fontFamily: SEMI,
    fontSize: 76,
    letterSpacing: -3,
    lineHeight: 80,
  } as TextStyle,

  heroNumber: {
    fontFamily: SEMI,
    fontSize: 52,
    letterSpacing: -1.5,
    lineHeight: 56,
  } as TextStyle,

  heading: {
    fontFamily: SEMI,
    fontSize: 28,
    letterSpacing: -0.5,
    lineHeight: 32,
  } as TextStyle,

  title: {
    fontFamily: SEMI,
    fontSize: 18,
    letterSpacing: -0.3,
    lineHeight: 22,
  } as TextStyle,

  stat: {
    fontFamily: SEMI,
    fontSize: 22,
    letterSpacing: -0.4,
    lineHeight: 26,
  } as TextStyle,

  body: {
    fontFamily: REG,
    fontSize: 16,
    letterSpacing: -0.1,
    lineHeight: 22,
  } as TextStyle,

  bodySm: {
    fontFamily: REG,
    fontSize: 13,
    letterSpacing: 0,
    lineHeight: 18,
  } as TextStyle,

  caption: {
    fontFamily: REG,
    fontSize: 11,
    letterSpacing: 0,
    lineHeight: 14,
  } as TextStyle,

  label: {
    fontFamily: MED,
    fontSize: 11,
    letterSpacing: 0.3,
    lineHeight: 14,
  } as TextStyle,

  button: {
    fontFamily: SEMI,
    fontSize: 14,
    letterSpacing: 0.1,
    lineHeight: 18,
  } as TextStyle,
} as const;
