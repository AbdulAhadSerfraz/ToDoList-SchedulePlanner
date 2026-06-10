/**
 * Neo-Bento Design Tokens (Refined)
 * Soft, sophisticated shadows - NOT harsh neo-brutal
 * Premium feel with purple-tinted elevations
 */

// ============================================================
// COLOR PALETTE
// ============================================================

export const NEO_COLORS = {
  // Primary Brand Colors
  primary: '#895af6',
  primaryLight: '#a855f7',
  primaryDark: '#7c3aed',
  vividViolet: '#a855f7',
  primary10: 'rgba(137, 90, 246, 0.1)',
  primary20: 'rgba(137, 90, 246, 0.2)',
  primary40: 'rgba(137, 90, 246, 0.4)',
  
  // Background Colors (Soft, warm)
  backgroundLight: '#f6f5f8',
  backgroundDark: '#151022',
  
  // Surface Colors
  surfaceLight: '#ffffff',
  surfaceDark: '#1f1a2e',
  surfaceVariantLight: '#f0f2f5',
  surfaceVariantDark: '#251e3a',
  
  // Text Colors
  textPrimary: '#131118',
  textSecondary: '#6d608a',
  textTertiary: '#9ca3af',
  textInverse: '#ffffff',
  textMuted: 'rgba(19, 17, 24, 0.4)',
  
  // Accent Colors (Soft pastels)
  accentYellow: '#fbbf24',
  accentGold: '#ffde59',
  accentAmber: '#FFC107',
  accentOrange: '#ff9f66',
  accentSunset: '#ff8264',
  accentGreen: '#00d084',
  accentEmerald: '#22c55e',
  accentBlue: '#4cc9f0',
  accentSky: '#60a5fa',
  accentPink: '#ec4899',
  accentRed: '#ef4444',
  accentCoral: '#FF5252',
  
  // Category Colors (Soft pastels - not saturated)
  categoryWork: '#B4D4FF',
  categoryPersonal: '#FFD1E3',
  categoryHealth: '#C1F2B0',
  categoryGrocery: '#FFB000',
  categoryFitness: '#d1fadf',
  categoryCooking: '#fee4e2',
  categoryFocus: '#e9e3ff',
  categorySocial: '#fef0c7',
  
  // Semantic Colors
  success: '#22c55e',
  successLight: '#dcfce7',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  error: '#ef4444',
  errorLight: '#fee2e2',
  info: '#3b82f6',
  infoLight: '#dbeafe',
  
  // Border Colors
  border: '#131118',
  borderLight: 'rgba(19, 17, 24, 0.1)',
  borderMuted: 'rgba(19, 17, 24, 0.05)',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  scrim: 'rgba(0, 0, 0, 0.32)',
} as const;

// ============================================================
// TYPOGRAPHY SCALE
// ============================================================

export const NEO_TYPOGRAPHY = {
  fontFamily: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semiBold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    extraBold: 'Inter_800ExtraBold',
  },
  
  sizes: {
    '2xs': 8,
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
    '7xl': 72,
  },
  
  lineHeights: {
    none: 1,
    tight: 1.1,
    snug: 1.25,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  
  letterSpacings: {
    tighter: -0.05,
    tight: -0.025,
    normal: 0,
    wide: 0.025,
    wider: 0.05,
    widest: 0.1,
    superWide: 0.15,
  },
} as const;

// ============================================================
// SPACING SCALE (4pt grid)
// ============================================================

export const NEO_SPACING = {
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
  10: 40,
  12: 48,
  16: 64,
  20: 80,
} as const;

// ============================================================
// BORDER RADIUS (Friendly, not harsh)
// ============================================================

export const NEO_RADIUS = {
  none: 0,
  xs: 4,
  sm: 8,
  base: 12,
  md: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  full: 9999,
  
  // Named variants
  card: 20,
  cardLarge: 24,
  button: 9999,
  checkbox: 9999,
} as const;

// ============================================================
// BORDER WIDTHS
// ============================================================

export const NEO_BORDERS = {
  thin: 1,
  base: 2,
  thick: 3,
} as const;

// ============================================================
// SOFT SHADOWS (Premium feel, NOT harsh neo-brutal)
// ============================================================

export const NEO_SHADOWS = {
  // Soft lift - primary shadow for cards
  softLift: {
    shadowColor: '#895af6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 5,
  },
  
  // Soft shadow for smaller elements
  soft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  
  // Minimal shadow for subtle elevation
  minimal: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  
  // Primary glow - for emphasis/focus
  glowPrimary: {
    shadowColor: '#895af6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 0,
  },
  
  // Accent glow for special elements
  glowAccent: {
    shadowColor: '#ff8264',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 0,
  },
  
  // FAB shadow - strong but soft
  fab: {
    shadowColor: '#895af6',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 10,
  },
  
  // None
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
} as const;

// ============================================================
// ANIMATION PRESETS
// ============================================================

export const NEO_ANIMATIONS = {
  duration: {
    instant: 0,
    fast: 100,
    normal: 200,
    slow: 300,
  },
  
  pressScale: 0.98,
  
  easing: {
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// ============================================================
// GAMIFICATION TOKENS
// ============================================================

export const NEO_GAMIFICATION = {
  xpPerTask: 25,
  xpPerPriorityTask: 50,
  xpPerStreakDay: 10,
  
  levelThresholds: [0, 100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000],
  ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster', 'Legend'],
  
  badgeColors: {
    bronze: '#cd7f32',
    silver: '#c0c0c0',
    gold: '#ffd700',
    platinum: '#e5e4e2',
    diamond: '#b9f2ff',
    master: '#895af6',
    grandmaster: '#ff6b6b',
    legend: '#fbbf24',
  },
} as const;

// ============================================================
// HELPER FUNCTIONS
// ============================================================

export const getProgressColor = (percentage: number): string => {
  if (percentage >= 100) return NEO_COLORS.success;
  if (percentage >= 75) return NEO_COLORS.primary;
  if (percentage >= 50) return NEO_COLORS.accentYellow;
  if (percentage >= 25) return NEO_COLORS.accentOrange;
  return NEO_COLORS.accentRed;
};

export const getRankColor = (xp: number): string => {
  const rankIndex = NEO_GAMIFICATION.levelThresholds.findIndex(threshold => xp < threshold) - 1;
  const safeIndex = Math.max(0, Math.min(rankIndex, NEO_GAMIFICATION.ranks.length - 1));
  const rank = NEO_GAMIFICATION.ranks[safeIndex];
  return NEO_GAMIFICATION.badgeColors[rank.toLowerCase() as keyof typeof NEO_GAMIFICATION.badgeColors] || NEO_GAMIFICATION.badgeColors.bronze;
};

// ============================================================
// TYPE EXPORTS
// ============================================================

export type NeoColor = typeof NEO_COLORS[keyof typeof NEO_COLORS];
export type NeoShadow = typeof NEO_SHADOWS[keyof typeof NEO_SHADOWS];
export type NeoRadius = typeof NEO_RADIUS[keyof typeof NEO_RADIUS];
