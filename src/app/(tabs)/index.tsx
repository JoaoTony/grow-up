import { StyleSheet } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

function formatToday() {
  const text = new Intl.DateTimeFormat('pt-PT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function TodayScreen() {
  return (
    <Screen title="Hoje" subtitle={formatToday()}>
      <Card>
        <ThemedText type="smallBold" themeColor="primary">
          A tua sugestão do dia
        </ThemedText>
        <ThemedText>Ainda não há conteúdo para estudar.</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.body}>
          Assim que o conteúdo de Pagamentos, IA e Python estiver ligado, o próximo subtema a
          estudar aparece aqui, do básico ao avançado.
        </ThemedText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    lineHeight: 20,
  },
});
