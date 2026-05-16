export const Colors = {
  primary: '#4CAF7D',
  primaryLight: '#E8F5EE',
  primaryMid: '#81C99B',
  primaryDark: '#2E7D52',

  background: '#FAFAFA',
  surface: '#FFFFFF',

  textPrimary: '#1A1A1A',
  textSecondary: '#6B6B6B',
  textTertiary: '#B0B0B0',

  border: '#EBEBEB',
  separator: '#F0F0F0',

  heatmap0: '#EBEBEB',
  heatmap1: '#C6E6D3',
  heatmap2: '#81C99B',
  heatmap3: '#4CAF7D',
  heatmap4: '#2E7D52',

  white: '#FFFFFF',
  black: '#000000',
};

export const Typography = {
  displayMedium: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  title: { fontSize: 18, fontWeight: '600' as const, letterSpacing: -0.2 },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
  captionMedium: { fontSize: 13, fontWeight: '500' as const },
  tiny: { fontSize: 11, fontWeight: '400' as const },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  strong: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};
