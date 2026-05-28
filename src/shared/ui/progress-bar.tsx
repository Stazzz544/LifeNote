import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useTheme } from '@app/shared/theme';

type ProgressBarProps = {
  label: string;
  current: number;
  target: number;
  unit: string;
  color?: string;
};

export const ProgressBar = ({ label, current, target, unit, color }: ProgressBarProps): JSX.Element => {
  const { colors } = useTheme();
  const safeTarget = target > 0 ? target : 1;
  const pct = Math.min(100, Math.max(0, (current / safeTarget) * 100));
  const remaining = Math.max(0, target - current);
  const overBudget = current > target;
  const barColor = overBudget ? colors.danger : color ?? colors.primary;

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.value, { color: colors.textPrimary }]}>
          {Math.round(current)} / {Math.round(target)} {unit}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.bgSecondary }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>
      <Text style={[styles.remaining, { color: colors.textSecondary }]}>
        {overBudget ? `+${Math.round(current - target)} ${unit} сверх цели` : `Осталось ${Math.round(remaining)} ${unit}`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  remaining: {
    fontSize: 12,
  },
});
