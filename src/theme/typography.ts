import type { TextStyle } from 'react-native';

export const fontFamilies = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semiBold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
} as const;

export type TypographyVariant =
  | 'foundationDisplay'
  | 'display'
  | 'screenTitle'
  | 'sectionHeading'
  | 'bookTitle'
  | 'body'
  | 'button'
  | 'description'
  | 'caption';

export const typography: Record<TypographyVariant, TextStyle> = {
  foundationDisplay: {
    fontFamily: fontFamilies.bold,
    fontSize: 48,
    lineHeight: 58,
    letterSpacing: 0,
  },
  display: {
    fontFamily: fontFamilies.bold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: 0,
  },
  screenTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: 0,
  },
  sectionHeading: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: 0,
  },
  bookTitle: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  button: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
};
