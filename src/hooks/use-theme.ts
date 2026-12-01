import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/theme/theme-preference';

/** Colors for the active scheme (system, or the user's override from Settings). */
export function useTheme() {
  const { colorScheme } = useThemePreference();
  return Colors[colorScheme];
}
