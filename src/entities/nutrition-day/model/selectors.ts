import { combine } from 'effector';

import { getLastNDays, todayKey } from '@app/shared/lib';

import { dayStore, getDay } from './day-store';
import type { DayKey, NutritionDay, WeekSummaryItem } from './types';

export const $todaysDay = dayStore.$days.map(
  (days): NutritionDay => getDay(days, todayKey()),
  { skipVoid: false },
);

export const $todaysTotals = $todaysDay.map((day) => day.totals, { skipVoid: false });

export const $weekSummary = dayStore.$days.map(
  (days): WeekSummaryItem[] => {
    const keys = getLastNDays(7);
    return keys
      .map((key): WeekSummaryItem | null => {
        const day = days[key];
        if (!day) {
          return null;
        }
        const hasMeals = day.totals.kcal > 0 || day.messages.length > 0;
        const hasWeight = typeof day.weightKg === 'number';
        if (!hasMeals && !hasWeight) {
          return null;
        }
        return { date: key, totals: day.totals, weightKg: day.weightKg };
      })
      .filter((x): x is WeekSummaryItem => x !== null);
  },
  { skipVoid: false },
);

export type WeightPoint = { date: DayKey; weightKg: number };

export const $weightSeries = dayStore.$days.map(
  (days): WeightPoint[] => {
    return Object.values(days)
      .filter((d) => typeof d.weightKg === 'number')
      .map((d) => ({ date: d.date, weightKg: d.weightKg as number }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },
  { skipVoid: false },
);

export const $todaysWeight = combine(
  dayStore.$days,
  (days): number | undefined => {
    const day = days[todayKey()];
    return day?.weightKg;
  },
  { skipVoid: false },
);
