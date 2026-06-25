import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#0058bd',
  primaryContainer: '#0c70ea',
  onPrimary: '#ffffff',
  secondary: '#546067',
  secondaryContainer: '#d8e4ed',
  onSecondaryContainer: '#5a666e',
  tertiary: '#006a47',
  tertiaryContainer: '#00855a',
  onTertiary: '#ffffff',
  background: '#f7f9fb',
  onBackground: '#191c1e',
  surface: '#ffffff',
  surfaceVariant: '#e0e3e5',
  onSurface: '#191c1e',
  onSurfaceVariant: '#414754',
  outline: '#727785',
  outlineVariant: '#c1c6d6',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  // Premium extras
  medicalDarkRadial: ['#001a41', '#000814'] as const,
  glassBackground: 'rgba(255, 255, 255, 0.75)',
  glassBorder: 'rgba(255, 255, 255, 0.3)',
};

export const SPACING = {
  unit: 4,
  containerPadding: 20,
  stackSm: 8,
  stackMd: 16,
  stackLg: 24,
  sectionGap: 40,
};

export const BORDER_RADIUS = {
  default: 4,
  lg: 8,
  xl: 12,
  xxl: 20,
  card: 30, // Reference style rounded corners
  full: 9999,
};

export const TYPOGRAPHY = {
  fontFamily: 'Inter',
  fontSize: {
    displayLg: 32,
    displayLgMobile: 28,
    displayMd: 24,
    headlineSm: 20,
    bodyLg: 18,
    bodyMd: 16,
    labelMd: 14,
    labelSm: 12,
  },
};

export const COMMON_STYLES = StyleSheet.create({
  glassCard: {
    backgroundColor: COLORS.glassBackground,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.stackMd,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 4,
  },
  premiumShadow: {
    shadowColor: '#2d7ff9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 5,
  },
});
