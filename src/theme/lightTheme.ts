import { Theme } from './theme.types';
import { NEO_COLORS, NEO_SHADOWS, NEO_TYPOGRAPHY, NEO_RADIUS } from './neoTokens';

/**
 * Light Theme - Neo-Bento Design System
 * Complete design tokens for light mode
 */
export const lightTheme: Theme = {
  name: 'light',
  
  colors: {
    // Background colors
    background: NEO_COLORS.backgroundLight,
    surface: NEO_COLORS.surfaceLight,
    surfaceVariant: NEO_COLORS.surfaceVariantLight,
    
    // Primary brand colors
    primary: NEO_COLORS.primary,
    primaryContainer: NEO_COLORS.categoryFocus,
    
    // Secondary accent colors
    secondary: NEO_COLORS.vividViolet,
    secondaryContainer: NEO_COLORS.categoryFocus,
    
    // Semantic colors
    error: NEO_COLORS.error,
    errorContainer: NEO_COLORS.errorLight,
    success: NEO_COLORS.success,
    successContainer: NEO_COLORS.successLight,
    warning: NEO_COLORS.warning,
    warningContainer: NEO_COLORS.warningLight,
    
    // Text colors
    text: NEO_COLORS.textPrimary,
    textSecondary: NEO_COLORS.textSecondary,
    textTertiary: NEO_COLORS.textTertiary,
    textInverse: NEO_COLORS.textInverse,
    
    // Border colors
    border: NEO_COLORS.border,
    borderVariant: NEO_COLORS.borderLight,
    
    // Divider
    divider: NEO_COLORS.borderLight,
    
    // Overlay/Modal
    overlay: NEO_COLORS.overlay,
    scrim: NEO_COLORS.scrim,
    
    // Shadow
    shadow: '#131118',
  },

  typography: {
    fontFamily: {
      regular: NEO_TYPOGRAPHY.fontFamily.regular,
      medium: NEO_TYPOGRAPHY.fontFamily.medium,
      semiBold: NEO_TYPOGRAPHY.fontFamily.semiBold,
      bold: NEO_TYPOGRAPHY.fontFamily.bold,
    },
    sizes: {
      xs: NEO_TYPOGRAPHY.sizes.xs,
      sm: NEO_TYPOGRAPHY.sizes.sm,
      base: NEO_TYPOGRAPHY.sizes.base,
      md: NEO_TYPOGRAPHY.sizes.md,
      lg: NEO_TYPOGRAPHY.sizes.lg,
      xl: NEO_TYPOGRAPHY.sizes.xl,
      '2xl': NEO_TYPOGRAPHY.sizes['2xl'],
      '3xl': NEO_TYPOGRAPHY.sizes['3xl'],
      '4xl': NEO_TYPOGRAPHY.sizes['4xl'],
    },
    lineHeight: {
      none: NEO_TYPOGRAPHY.lineHeights.none,
      tight: NEO_TYPOGRAPHY.lineHeights.tight,
      snug: NEO_TYPOGRAPHY.lineHeights.snug,
      normal: NEO_TYPOGRAPHY.lineHeights.normal,
      relaxed: NEO_TYPOGRAPHY.lineHeights.relaxed,
      loose: NEO_TYPOGRAPHY.lineHeights.loose,
    },
    letterSpacing: {
      tighter: NEO_TYPOGRAPHY.letterSpacings.tighter,
      tight: NEO_TYPOGRAPHY.letterSpacings.tight,
      normal: NEO_TYPOGRAPHY.letterSpacings.normal,
      wide: NEO_TYPOGRAPHY.letterSpacings.wide,
      wider: NEO_TYPOGRAPHY.letterSpacings.wider,
      widest: NEO_TYPOGRAPHY.letterSpacings.widest,
    },
  },

  spacing: {
    0: 0,
    0.5: 2,
    1: 4,
    1.5: 6,
    2: 8,
    2.5: 10,
    3: 12,
    3.5: 14,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    11: 44,
    12: 48,
    14: 56,
    16: 64,
    20: 80,
    24: 96,
    28: 112,
    32: 128,
    36: 144,
    40: 160,
    44: 176,
    48: 192,
    52: 208,
    56: 224,
    60: 240,
    64: 256,
    72: 288,
    80: 320,
    96: 384,
  },

  borderRadius: {
    none: NEO_RADIUS.none,
    xs: NEO_RADIUS.xs,
    sm: NEO_RADIUS.sm,
    base: NEO_RADIUS.base,
    md: NEO_RADIUS.md,
    lg: NEO_RADIUS.lg,
    xl: NEO_RADIUS.xl,
    '2xl': NEO_RADIUS['2xl'],
    '3xl': NEO_RADIUS['3xl'],
    full: NEO_RADIUS.full,
  },

  shadows: {
    none: NEO_SHADOWS.none,
    xs: NEO_SHADOWS.soft,
    sm: NEO_SHADOWS.soft,
    base: NEO_SHADOWS.softLift,
    md: NEO_SHADOWS.softLift,
    lg: NEO_SHADOWS.softLift,
    xl: NEO_SHADOWS.glowPrimary,
    '2xl': NEO_SHADOWS.fab,
  },

  transitions: {
    duration: {
      instant: 0,
      fast: 100,
      normal: 200,
      slow: 300,
      slower: 500,
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    },
  },
};

export default lightTheme;
