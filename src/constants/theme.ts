/**
 * Design tokens for light and dark mode.
 * Screens read them through `useTheme()` so the user's theme preference is respected.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#60646C',
    background: '#FFFFFF',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    border: '#D9DBE0',
    primary: '#3B5BDB',
    onPrimary: '#FFFFFF',
    success: '#2B8A3E',
    warning: '#B76E00',
    danger: '#C92A2A',
    levelBasic: '#2B8A3E',
    levelIntermediate: '#B76E00',
    levelAdvanced: '#C92A2A',
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#B0B4BA',
    background: '#000000',
    backgroundElement: '#1A1B1E',
    backgroundSelected: '#2E3135',
    border: '#34373C',
    primary: '#748FFC',
    onPrimary: '#0B1020',
    success: '#69DB7C',
    warning: '#FFC078',
    danger: '#FF8787',
    levelBasic: '#69DB7C',
    levelIntermediate: '#FFC078',
    levelAdvanced: '#FF8787',
  },
} as const;

export type ColorScheme = keyof typeof Colors;
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 8,
  medium: 16,
  large: 24,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
