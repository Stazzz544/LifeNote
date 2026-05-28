import { View, Text, Pressable, StyleSheet } from 'react-native';
import { JSX, useState } from 'react';
import { useUnit } from 'effector-react';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { getMonthGrid, formatMonthYear, todayKey } from '@app/shared/lib';
import { dayStore, type DayKey } from '@app/entities/nutrition-day';

type MonthCalendarProps = {
  onDayPress?: (date: DayKey) => void;
};

const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

export const MonthCalendar = ({ onDayPress }: MonthCalendarProps): JSX.Element => {
  const { colors } = useTheme();
  const { days } = useUnit({ days: dayStore.$days });

  const now = new Date();
  const [year, setYear] = useState<number>(now.getFullYear());
  const [month, setMonth] = useState<number>(now.getMonth());

  const grid = getMonthGrid(year, month);
  const today = todayKey();

  const prev = (): void => {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  };
  const next = (): void => {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  };

  return (
    <Card>
      <View style={styles.header}>
        <Pressable onPress={prev} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {formatMonthYear(year, month)}
        </Text>
        <Pressable onPress={next} hitSlop={12} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={22} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.weekdays}>
        {WEEKDAYS.map((w) => (
          <Text key={w} style={[styles.weekday, { color: colors.textSecondary }]}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {grid.map((cell) => {
          const hasData = Boolean(days[cell.key]);
          const isToday = cell.key === today;
          const isFuture = cell.key > today;
          const dimmed = !cell.inMonth || isFuture;
          return (
            <Pressable
              key={cell.key}
              onPress={() => !isFuture && onDayPress?.(cell.key)}
              disabled={isFuture}
              style={[
                styles.cell,
                isToday && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.cellDay,
                  {
                    color: isToday
                      ? colors.textInverse
                      : dimmed
                      ? colors.placeholder
                      : colors.textPrimary,
                  },
                ]}
              >
                {cell.day}
              </Text>
              {hasData ? (
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: isToday ? colors.textInverse : colors.primary },
                  ]}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBtn: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  weekdays: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    gap: 2,
  },
  cellDay: {
    fontSize: 14,
    fontWeight: '500',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 999,
  },
});
