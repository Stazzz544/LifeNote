import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Card } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { profileStore, type Goal } from '@app/entities/user-profile';
import { $weightSeries } from '@app/entities/nutrition-day';

const GOAL_DIRECTION: Record<Goal, 'down' | 'up' | 'flat'> = {
  'gain-muscle': 'up',
  'gain-weight': 'up',
  'lose-muscle': 'down',
  'lose-weight-keep-muscle': 'down',
  'lose-weight-gain-muscle': 'down',
};

export const WeightStats = (): JSX.Element => {
  const { colors } = useTheme();
  const { series, profile } = useUnit({
    series: $weightSeries,
    profile: profileStore.$profile,
  });

  if (series.length === 0) {
    return (
      <Card>
        <Text style={[styles.empty, { color: colors.textSecondary }]}>
          Введи свой первый вес, чтобы отслеживать прогресс.
        </Text>
      </Card>
    );
  }

  const start = series[0].weightKg;
  const current = series[series.length - 1].weightKg;
  const delta = +(current - start).toFixed(1);
  const goalDir = profile ? GOAL_DIRECTION[profile.goal] : 'flat';
  const isPositiveProgress =
    (goalDir === 'down' && delta < 0) || (goalDir === 'up' && delta > 0);
  const isNegativeProgress =
    (goalDir === 'down' && delta > 0) || (goalDir === 'up' && delta < 0);

  const deltaColor = isPositiveProgress
    ? colors.success
    : isNegativeProgress
    ? colors.danger
    : colors.textSecondary;
  const deltaPrefix = delta > 0 ? '+' : '';

  return (
    <Card>
      <View style={styles.row}>
        <Stat label="Старт" value={`${start} кг`} color={colors.textPrimary} />
        <Stat label="Сейчас" value={`${current} кг`} color={colors.textPrimary} />
        <Stat label="Δ" value={`${deltaPrefix}${delta} кг`} color={deltaColor} />
      </View>
    </Card>
  );
};

type StatProps = { label: string; value: string; color: string };

const Stat = ({ label, value, color }: StatProps): JSX.Element => {
  const { colors } = useTheme();
  return (
    <View style={styles.stat}>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  empty: {
    fontSize: 14,
    textAlign: 'center',
  },
});
