import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';

import { useTheme } from '@app/shared/theme';
import { BORDER_RADIUS } from '@app/shared/config';
import type { MealItem, DayTotals } from '@app/entities/nutrition-day';

type MealTableProps = {
  meals: MealItem[];
  totalsDelta: DayTotals;
};

export const MealTable = ({ meals, totalsDelta }: MealTableProps): JSX.Element | null => {
  const { colors } = useTheme();

  if (meals.length === 0) {
    return null;
  }

  return (
    <View style={[styles.table, { borderColor: colors.border, backgroundColor: colors.bgSecondary }]}>
      <View style={[styles.row, styles.headerRow, { borderBottomColor: colors.border }]}>
        <Text style={[styles.cellName, styles.headerCell, { color: colors.textSecondary }]}>Блюдо</Text>
        <Text style={[styles.cellNum, styles.headerCell, { color: colors.textSecondary }]}>г</Text>
        <Text style={[styles.cellNum, styles.headerCell, { color: colors.textSecondary }]}>ккал</Text>
        <Text style={[styles.cellNum, styles.headerCell, { color: colors.textSecondary }]}>Б</Text>
        <Text style={[styles.cellNum, styles.headerCell, { color: colors.textSecondary }]}>Ж</Text>
        <Text style={[styles.cellNum, styles.headerCell, { color: colors.textSecondary }]}>У</Text>
      </View>
      {meals.map((m, i) => (
        <View
          key={i}
          style={[
            styles.row,
            { borderBottomColor: colors.border },
            i === meals.length - 1 && styles.lastRow,
          ]}
        >
          <Text style={[styles.cellName, { color: colors.textPrimary }]} numberOfLines={2}>
            {m.name}
          </Text>
          <Text style={[styles.cellNum, { color: colors.textPrimary }]}>{m.grams}</Text>
          <Text style={[styles.cellNum, { color: colors.textPrimary }]}>{m.kcal}</Text>
          <Text style={[styles.cellNum, { color: colors.textPrimary }]}>{m.proteinG}</Text>
          <Text style={[styles.cellNum, { color: colors.textPrimary }]}>{m.fatG}</Text>
          <Text style={[styles.cellNum, { color: colors.textPrimary }]}>{m.carbsG}</Text>
        </View>
      ))}
      <View style={[styles.row, styles.totalsRow, { borderTopColor: colors.border }]}>
        <Text style={[styles.cellName, styles.totalsCell, { color: colors.textPrimary }]}>Итого</Text>
        <Text style={[styles.cellNum, styles.totalsCell, { color: colors.textPrimary }]}>—</Text>
        <Text style={[styles.cellNum, styles.totalsCell, { color: colors.primary }]}>{totalsDelta.kcal}</Text>
        <Text style={[styles.cellNum, styles.totalsCell, { color: colors.textPrimary }]}>{totalsDelta.proteinG}</Text>
        <Text style={[styles.cellNum, styles.totalsCell, { color: colors.textPrimary }]}>{totalsDelta.fatG}</Text>
        <Text style={[styles.cellNum, styles.totalsCell, { color: colors.textPrimary }]}>{totalsDelta.carbsG}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  table: {
    borderWidth: 1,
    borderRadius: BORDER_RADIUS,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    borderBottomWidth: 1,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  totalsRow: {
    borderTopWidth: 1,
    borderBottomWidth: 0,
  },
  cellName: {
    flex: 2,
    fontSize: 13,
    paddingRight: 6,
  },
  cellNum: {
    flex: 1,
    fontSize: 13,
    textAlign: 'right',
  },
  headerCell: {
    fontWeight: '600',
    fontSize: 12,
  },
  totalsCell: {
    fontWeight: '700',
  },
});
