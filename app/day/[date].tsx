import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useUnit } from 'effector-react';

import { useTheme } from '@app/shared/theme';
import { Card } from '@app/shared/ui';
import { formatHumanDate } from '@app/shared/lib';
import { dayStore } from '@app/entities/nutrition-day';
import { DailySummary } from '@app/widgets/daily-summary';
import { DailyMealsList } from '@app/widgets/daily-meals-list';
import { ChatHistory } from '@app/widgets/chat-history';

export default function DayScreen(): JSX.Element {
  const { colors } = useTheme();
  const { date } = useLocalSearchParams<{ date: string }>();
  const dateKey = date ?? '';

  const { days } = useUnit({ days: dayStore.$days });
  const day = days[dateKey];

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      style={{ backgroundColor: colors.bgPrimary }}
    >
      <View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{formatHumanDate(dateKey)}</Text>
        {typeof day?.weightKg === 'number' ? (
          <Text style={[styles.weight, { color: colors.textSecondary }]}>
            Вес в этот день: {day.weightKg} кг
          </Text>
        ) : null}
      </View>

      <DailySummary dayKey={dateKey} />
      <DailyMealsList dayKey={dateKey} readOnly />

      <Card>
        <Text style={[styles.section, { color: colors.textPrimary }]}>История диалога</Text>
        <ChatHistory dayKey={dateKey} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  weight: {
    fontSize: 14,
    marginTop: 4,
  },
  section: {
    fontSize: 16,
    fontWeight: '700',
  },
});
