import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Card, ProgressBar } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { profileStore } from '@app/entities/user-profile';
import {
  dayStore,
  emptyTotals,
  type DayKey,
  type DayTotals,
} from '@app/entities/nutrition-day';

type DailySummaryProps = {
  dayKey: DayKey;
};

export const DailySummary = ({ dayKey }: DailySummaryProps): JSX.Element => {
  const { colors } = useTheme();
  const { days, targets } = useUnit({
    days: dayStore.$days,
    targets: profileStore.$targets,
  });

  const totals: DayTotals = days[dayKey]?.totals ?? emptyTotals();

  if (!targets) {
    return (
      <Card>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Дневной баланс</Text>
        <Text style={[styles.empty, { color: colors.textSecondary }]}>
          Заверши онбординг, чтобы видеть цели.
        </Text>
      </Card>
    );
  }

  return (
    <Card>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Дневной баланс</Text>
        <Text style={[styles.kcalBig, { color: colors.primary }]}>
          {Math.round(totals.kcal)} / {targets.kcal} ккал
        </Text>
      </View>
      <ProgressBar label="Белки" current={totals.proteinG} target={targets.proteinG} unit="г" />
      <ProgressBar label="Жиры" current={totals.fatG} target={targets.fatG} unit="г" />
      <ProgressBar label="Углеводы" current={totals.carbsG} target={targets.carbsG} unit="г" />
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: { fontSize: 16, fontWeight: '700' },
  kcalBig: { fontSize: 18, fontWeight: '700' },
  empty: { fontSize: 14 },
});
