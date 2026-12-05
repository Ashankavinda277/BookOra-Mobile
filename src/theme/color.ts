export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  textOnAccent: string;

  accent: string;
  accentText: string;
  accentDecorative: string;

  favorite: string;
  favoriteSurface: string;

  toastBackground: string;
  toastText: string;
  toastSubtext: string;
  toastAction: string;

  selected: string;
  border: string;
  error: string;
  disabledBackground: string;
  overlay: string;

  white: string;
  black: string;
  transparent: string;
}

export const lightColors: ThemeColors = {
  background: '#F3F2EE',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',

  textPrimary: '#171717',
  textSecondary: '#686868',
  textMuted: '#858585',
  textDisabled: '#626262',
  textOnAccent: '#090909',

  accent: '#A96C08',
  accentText: '#8C5907',
  accentDecorative: '#A96C08',

  favorite: '#A96C08',
  favoriteSurface: '#F5EBDD',

  toastBackground: '#171717',
  toastText: '#FFFFFF',
  toastSubtext: '#C9C6BE',
  toastAction: '#F0B94E',

  selected: '#F5EBDD',
  border: '#E6E3DC',
  error: '#AE3A32',
  disabledBackground: '#E6E3DC',
  overlay: 'rgba(23, 23, 23, 0.48)',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const darkColors: ThemeColors = {
  background: '#090909',
  surface: '#191919',
  surfaceElevated: '#222222',

  textPrimary: '#F5F5F5',
  textSecondary: '#A1A1A1',
  textMuted: '#A1A1A1',
  textDisabled: '#7A7A7A',
  textOnAccent: '#171717',

  accent: '#D69A27',
  accentText: '#D69A27',
  accentDecorative: '#D69A27',

  favorite: '#D69A27',
  favoriteSurface: '#332713',

  toastBackground: '#242424',
  toastText: '#F5F5F5',
  toastSubtext: '#B5B5B5',
  toastAction: '#E6B046',

  selected: '#332713',
  border: '#303030',
  error: '#F09A90',
  disabledBackground: '#303030',
  overlay: 'rgba(0, 0, 0, 0.68)',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

/** Default light palette export for static references. Prefer `useTheme()` in components. */
export const colors = lightColors;
