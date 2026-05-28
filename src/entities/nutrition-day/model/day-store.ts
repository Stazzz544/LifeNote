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
  NutritionDay,
  UserMessage,
} from './types';

type DaysMap = Record<DayKey, NutritionDay>;

const loadDaysFx = createEffect(async (): Promise<DaysMap> => {
  const stored = await storage.get<DaysMap>(STORAGE_KEYS.DAYS);
  return stored ?? {};
});

const saveDaysFx = createEffect(async (days: DaysMap): Promise<void> => {
  await storage.set(STORAGE_KEYS.DAYS, days);
});

const $days = createStore<DaysMap>({});
const $isDaysLoaded = createStore<boolean>(false);

const daysLoaded = createEvent();
const userMessageAdded = createEvent<{ date: DayKey; text: string }>();
const assistantMessageAdded = createEvent<{
  date: DayKey;
  content: string;
  meals: MealItem[];
  totalsDelta: DayTotals;
}>();
const weightLogged = createEvent<{ date: DayKey; weightKg: number }>();
const dayCleared = createEvent<DayKey>();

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
  fn: (days, { date, text }): DaysMap => {
    const day = ensureDay(days, date);
    const msg: UserMessage = {
      id: uuidv4(),
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    return { ...days, [date]: { ...day, messages: [...day.messages, msg] } };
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
  assistantMessageAdded,
  weightLogged,
  dayCleared,
};

export const getDay = (days: DaysMap, date: DayKey): NutritionDay => ensureDay(days, date);
export const getTodayKey = (): DayKey => todayKey();
export type { ChatMessage };
