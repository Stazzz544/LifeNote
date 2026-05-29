import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import {
  dayStore,
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  type DayKey,
  type MealItem,
  type MealType,
} from '@app/entities/nutrition-day';

type DailyMealsListProps = {
  dayKey: DayKey;
  readOnly?: boolean;
};

type LocatedMeal = {
  messageId: string;
  mealIndex: number;
  meal: MealItem;
};

type GroupTotals = {
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
};

const sumGroup = (meals: LocatedMeal[]): GroupTotals => {
  return meals.reduce<GroupTotals>(
    (acc, { meal }) => ({
      kcal: acc.kcal + meal.kcal,
      proteinG: acc.proteinG + meal.proteinG,
      fatG: acc.fatG + meal.fatG,
      carbsG: acc.carbsG + meal.carbsG,
    }),
    { kcal: 0, proteinG: 0, fatG: 0, carbsG: 0 },
  );
};

export const DailyMealsList = ({ dayKey, readOnly = false }: DailyMealsListProps): JSX.Element | null => {
  const { colors } = useTheme();
  const { days, mealRemoved } = useUnit({
    days: dayStore.$days,
    mealRemoved: dayStore.mealRemoved,
  });

  const day = days[dayKey];
  if (!day) {
    return null;
  }

  const grouped: Record<MealType, LocatedMeal[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
    other: [],
  };

  for (const msg of day.messages) {
    if (msg.role !== 'assistant') {
      continue;
    }
    msg.meals.forEach((meal, mealIndex) => {
      const type: MealType = grouped[meal.mealType] ? meal.mealType : 'other';
      grouped[type].push({ messageId: msg.id, mealIndex, meal });
    });
  }

  const hasAny = MEAL_TYPE_ORDER.some((t) => grouped[t].length > 0);
  if (!hasAny) {
    return null;
  }

  const handleRemove = (messageId: string, mealIndex: number, name: string): void => {
    if (readOnly) {
      return;
    }
    Alert.alert(
      'Удалить блюдо?',
      `«${name}» будет вычтено из дневных итогов.`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => mealRemoved({ date: dayKey, messageId, mealIndex }),
        },
      ],
    );
  };

  return (
    <Card>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Что съел за день</Text>
      {MEAL_TYPE_ORDER.map((type) => {
        const meals = grouped[type];
        if (meals.length === 0) {
          return null;
        }
        const totals = sumGroup(meals);
        return (
          <View key={type} style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={[styles.groupTitle, { color: colors.textPrimary }]}>
                {MEAL_TYPE_LABELS[type]}
              </Text>
              <Text style={[styles.groupTotal, { color: colors.primary }]}>
                {totals.kcal} ккал
              </Text>
            </View>
            <View style={[styles.list, { borderColor: colors.border }]}>
              {meals.map(({ messageId, mealIndex, meal }, idx) => (
                <View
                  key={`${messageId}-${mealIndex}`}
                  style={[
                    styles.row,
                    idx < meals.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
                  ]}
                >
                  <View style={styles.rowInfo}>
                    <Text style={[styles.mealName, { color: colors.textPrimary }]} numberOfLines={2}>
                      {meal.name}
                    </Text>
                    <Text style={[styles.mealMeta, { color: colors.textSecondary }]}>
                      {meal.grams} г · {meal.kcal} ккал · Б {meal.proteinG} / Ж {meal.fatG} / У {meal.carbsG}
                    </Text>
                  </View>
                  {!readOnly ? (
                    <Pressable
                      onPress={() => handleRemove(messageId, mealIndex, meal.name)}
                      hitSlop={10}
                      style={styles.deleteBtn}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  group: {
    gap: 6,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  groupTotal: {
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    borderWidth: 1,
    borderRadius: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  mealName: {
    fontSize: 14,
    fontWeight: '600',
  },
  mealMeta: {
    fontSize: 12,
  },
  deleteBtn: {
    padding: 4,
  },
});
