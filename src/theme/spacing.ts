export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
} as const;

export const radius = {
  cover: 4,
  skeleton: 6,
  control: 12,
  chip: 24,
  full: 9999,
} as const;

export const layout = {
  screenGutter: spacing.xxl,
  sectionGap: spacing.xxxl,
  minTouchTarget: 48,
  controlHeight: 52,
  chipHeight: 48,
  iconSizeSm: 18,
  iconSizeMd: 20,
  iconSizeTab: 22,
  iconSizeLg: 24,
  borderWidth: 1,
} as const;

export const coverDimensions = {
  compact: { width: 106, height: 159 },
  standard: { width: 136, height: 204 },
  thumbnail: { width: 72, height: 108 },
  skeleton: { width: 64, height: 96 },
  aspectRatio: 2 / 3,
} as const;

export const motion = {
  pressDurationMs: 120,
  saveDurationMs: 180,
  toastDurationMs: 3000,
} as const;
