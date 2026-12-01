import type { PropsWithChildren } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
}>;

/** Scrollable tab screen with a large title, safe-area padding and a max content width. */
export function Screen({ title, subtitle, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const paddingTop = Platform.OS === 'web' ? Spacing.six + Spacing.four : insets.top + Spacing.three;
  const paddingBottom = insets.bottom + BottomTabInset + Spacing.four;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingTop, paddingBottom }]}>
      <View style={styles.inner}>
        <View style={styles.header}>
          {subtitle ? (
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.subtitle}>
              {subtitle}
            </ThemedText>
          ) : null}
          <ThemedText type="subtitle" accessibilityRole="header">
            {title}
          </ThemedText>
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  inner: {
    flex: 1,
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.half,
  },
  subtitle: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
