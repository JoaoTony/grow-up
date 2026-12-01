import { Pressable, StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useThemePreference, type ThemePreference } from '@/theme/theme-preference';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();

  return (
    <Screen title="Definições">
      <View style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
          Aparência
        </ThemedText>
        <Card>
          <ThemedText>Tema</ThemedText>
          <View
            accessibilityRole="radiogroup"
            style={[styles.segmented, { backgroundColor: theme.backgroundSelected }]}>
            {THEME_OPTIONS.map((option) => {
              const selected = option.value === preference;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setPreference(option.value)}
                  style={({ pressed }) => [
                    styles.segment,
                    selected && { backgroundColor: theme.background },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText
                    type={selected ? 'smallBold' : 'small'}
                    themeColor={selected ? 'text' : 'textSecondary'}>
                    {option.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            “Sistema” segue a definição do teu telemóvel.
          </ThemedText>
        </Card>
      </View>

      <View style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionTitle}>
          Lembretes
        </ThemedText>
        <Card>
          <ThemedText type="small" themeColor="textSecondary">
            Em breve: escolhe a hora e quantas vezes por dia queres receber o teu próximo tema.
          </ThemedText>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.one,
  },
  segmented: {
    flexDirection: 'row',
    borderRadius: Radius.small,
    padding: Spacing.half,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Radius.small - 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
