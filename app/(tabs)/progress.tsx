import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { JSX, useState } from 'react';

import { useTheme } from '@app/shared/theme';
import { BORDER_RADIUS } from '@app/shared/config';
import { WeightInput } from '@app/features/weight-input';
import { WeightChart, WeightStats, type WeightPeriod } from '@app/widgets/weight-chart';

const PERIODS: Array<{ id: WeightPeriod; label: string }> = [
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'all', label: 'Всё время' },
];

export default function ProgressScreen(): JSX.Element {
  const { colors } = useTheme();
  const [period, setPeriod] = useState<WeightPeriod>('month');

  return (
    <ScrollView
      style={{ backgroundColor: colors.bgPrimary }}
      contentContainerStyle={styles.scroll}
    >
      <WeightInput />
      <WeightStats />

      <View style={styles.periodRow}>
        {PERIODS.map((p) => {
          const active = p.id === period;
          return (
            <Pressable
              key={p.id}
              onPress={() => setPeriod(p.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.bgSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.textInverse : colors.textPrimary },
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <WeightChart period={period} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontWeight: '600' },
});
