import { createStore, createEvent, createEffect, sample } from 'effector';
import { v4 as uuidv4 } from 'uuid';

import { storage, todayKey } from '@app/shared/lib';
import { STORAGE_KEYS } from '@app/shared/config';

import { addTotals, emptyTotals } from './types';
import type {
  AssistantMessage,
  ChatMessage,
  DayKey,
  DayTotals,
  MealItem,
  MealType,
  NutritionDay,
  UserMessage,
} from './types';

type DaysMap = Record<DayKey, NutritionDay>;

const VALID_MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];

const normalizeMealType = (value: unknown): MealType => {
  if (typeof value === 'string' && (VALID_MEAL_TYPES as string[]).includes(value)) {
    return value as MealType;
  }
  return 'other';
};

const migrateDays = (raw: DaysMap): DaysMap => {
  const result: DaysMap = {};
  for (const [date, day] of Object.entries(raw)) {
    if (!day || typeof day !== 'object') {
      continue;
    }
    const messages = Array.isArray(day.messages) ? day.messages : [];
    const migratedMessages: ChatMessage[] = messages.map((msg) => {
      if (msg.role === 'assistant') {
        const meals = Array.isArray(msg.meals) ? msg.meals : [];
        return {
          ...msg,
          meals: meals.map((m) => ({
            ...m,
            mealType: normalizeMealType((m as { mealType?: unknown }).mealType),
          })),
        };
      }
      return msg;
    });
    result[date] = {
      ...day,
      messages: migratedMessages,
      totals: day.totals ?? emptyTotals(),
    };
  }
  return result;
};

const loadDaysFx = createEffect(async (): Promise<DaysMap> => {
  const stored = await storage.get<DaysMap>(STORAGE_KEYS.DAYS);
  if (!stored) {
    return {};
  }
  return migrateDays(stored);
});

const saveDaysFx = createEffect(async (days: DaysMap): Promise<void> => {
  await storage.set(STORAGE_KEYS.DAYS, days);
});

const $days = createStore<DaysMap>({});
const $isDaysLoaded = createStore<boolean>(false);

const daysLoaded = createEvent();
const userMessageAdded = createEvent<{
  date: DayKey;
  id: string;
  text: string;
  status?: UserMessage['status'];
}>();
const userMessageStatusChanged = createEvent<{
  date: DayKey;
  messageId: string;
  status: NonNullable<UserMessage['status']>;
}>();
const assistantMessageAdded = createEvent<{
  date: DayKey;
  content: string;
  meals: MealItem[];
  totalsDelta: DayTotals;
}>();
const weightLogged = createEvent<{ date: DayKey; weightKg: number }>();
const dayCleared = createEvent<DayKey>();
const mealRemoved = createEvent<{ date: DayKey; messageId: string; mealIndex: number }>();

const ensureDay = (days: DaysMap, date: DayKey): NutritionDay => {
  const existing = days[date];
  if (existing) {
    return existing;
  }
  return { date, messages: [], totals: emptyTotals() };
};

sample({
  clock: daysLoaded,
  target: loadDaysFx,
});

sample({
  clock: loadDaysFx.doneData,
  target: $days,
});

sample({
  clock: [loadDaysFx.done, loadDaysFx.fail],
  fn: () => true,
  target: $isDaysLoaded,
});

sample({
  clock: userMessageAdded,
  source: $days,
  fn: (days, { date, id, text, status }): DaysMap => {
    const day = ensureDay(days, date);
    const msg: UserMessage = {
      id,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      status,
    };
    return { ...days, [date]: { ...day, messages: [...day.messages, msg] } };
  },
  target: $days,
});

sample({
  clock: userMessageStatusChanged,
  source: $days,
  fn: (days, { date, messageId, status }): DaysMap => {
    const day = days[date];
    if (!day) {
      return days;
    }
    const newMessages = day.messages.map((msg) =>
      msg.role === 'user' && msg.id === messageId ? { ...msg, status } : msg,
    );
    return { ...days, [date]: { ...day, messages: newMessages } };
  },
  target: $days,
});

sample({
  clock: assistantMessageAdded,
  source: $days,
  fn: (days, { date, content, meals, totalsDelta }): DaysMap => {
    const day = ensureDay(days, date);
    const msg: AssistantMessage = {
      id: uuidv4(),
      role: 'assistant',
      content,
      meals,
      totalsDelta,
      createdAt: new Date().toISOString(),
    };
    return {
      ...days,
      [date]: {
        ...day,
        messages: [...day.messages, msg],
        totals: addTotals(day.totals, totalsDelta),
      },
    };
  },
  target: $days,
});

sample({
  clock: weightLogged,
  source: $days,
  fn: (days, { date, weightKg }): DaysMap => {
    const day = ensureDay(days, date);
    return { ...days, [date]: { ...day, weightKg } };
  },
  target: $days,
});

sample({
  clock: dayCleared,
  source: $days,
  fn: (days, date): DaysMap => {
    const next = { ...days };
    delete next[date];
    return next;
  },
  target: $days,
});

sample({
  clock: mealRemoved,
  source: $days,
  fn: (days, { date, messageId, mealIndex }): DaysMap => {
    const day = days[date];
    if (!day) {
      return days;
    }

    let removedMeal: MealItem | null = null;

    const newMessages: NutritionDay['messages'] = [];
    for (const msg of day.messages) {
      if (msg.role !== 'assistant' || msg.id !== messageId) {
        newMessages.push(msg);
        continue;
      }
      const meal = msg.meals[mealIndex];
      if (!meal) {
        newMessages.push(msg);
        continue;
      }
      removedMeal = meal;
      const newMeals = msg.meals.filter((_, i) => i !== mealIndex);
      if (newMeals.length === 0) {
        continue;
      }
      const newDelta: DayTotals = {
        kcal: msg.totalsDelta.kcal - meal.kcal,
        proteinG: msg.totalsDelta.proteinG - meal.proteinG,
        fatG: msg.totalsDelta.fatG - meal.fatG,
        carbsG: msg.totalsDelta.carbsG - meal.carbsG,
      };
      newMessages.push({ ...msg, meals: newMeals, totalsDelta: newDelta });
    }

    if (!removedMeal) {
      return days;
    }

    const newTotals: DayTotals = {
      kcal: day.totals.kcal - removedMeal.kcal,
      proteinG: day.totals.proteinG - removedMeal.proteinG,
      fatG: day.totals.fatG - removedMeal.fatG,
      carbsG: day.totals.carbsG - removedMeal.carbsG,
    };

    return {
      ...days,
      [date]: { ...day, messages: newMessages, totals: newTotals },
    };
  },
  target: $days,
});

// Автосохранение при любом изменении
sample({
  clock: $days,
  target: saveDaysFx,
});

export const dayStore = {
  $days,
  $isDaysLoaded,
  daysLoaded,
  userMessageAdded,
  userMessageStatusChanged,
  assistantMessageAdded,
  weightLogged,
  dayCleared,
  mealRemoved,
};

export const getDay = (days: DaysMap, date: DayKey): NutritionDay => ensureDay(days, date);
export const getTodayKey = (): DayKey => todayKey();
export type { ChatMessage };
