import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { INITIAL_CATEGORIES } from '@/constants/categories';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function CategoriesScreen() {
  const theme = useTheme();

  return (
    <Screen title="Categorias">
      <View style={styles.list}>
        {INITIAL_CATEGORIES.map((category) => (
          <Card key={category.slug} style={styles.row}>
            <View style={[styles.icon, { backgroundColor: theme.backgroundSelected }]}>
              <SymbolView name={category.icon} size={22} tintColor={theme.primary} />
            </View>
            <View style={styles.text}>
              <ThemedText type="smallBold">{category.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {category.description}
              </ThemedText>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: Radius.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
