import { createStore, createEvent, createEffect, sample } from 'effector';

import { sendNutritionApi, type NutritionLlmReply } from '@app/shared/api';
import { todayKey } from '@app/shared/lib';

import { profileStore } from '@app/entities/user-profile';
import {
  dayStore,
  $todaysTotals,
  $weekSummary,
} from '@app/entities/nutrition-day';

import { settingsModel } from '@app/features/ai-settings';

const sendNutritionFx = createEffect(
  async (params: Parameters<typeof sendNutritionApi>[0]): Promise<NutritionLlmReply> => {
    return sendNutritionApi(params);
  },
);

const $input = createStore<string>('');
const $error = createStore<string | null>(null);
const $isSending = sendNutritionFx.pending;

const inputChanged = createEvent<string>();
const sendPressed = createEvent();
const errorCleared = createEvent();

sample({
  clock: inputChanged,
  target: $input,
});

sample({
  clock: inputChanged,
  fn: () => null,
  target: $error,
});

sample({
  clock: errorCleared,
  fn: () => null,
  target: $error,
});

// Готовим параметры запроса и отправляем
sample({
  clock: sendPressed,
  source: {
    input: $input,
    profile: profileStore.$profile,
    targets: profileStore.$targets,
    todayTotals: $todaysTotals,
    weekSummary: $weekSummary,
    providerId: settingsModel.$provider,
    apiKey: settingsModel.$apiKey,
  },
  filter: ({ input, profile, targets, apiKey }) =>
    input.trim().length > 0 &&
    profile !== null &&
    targets !== null &&
    apiKey.trim().length > 0,
  fn: ({ input, profile, targets, todayTotals, weekSummary, providerId, apiKey }) => ({
    providerId,
    apiKey,
    profile: profile!,
    targets: targets!,
    todayTotals,
    weekSummary,
    userText: input.trim(),
  }),
  target: sendNutritionFx,
});

// Перед отправкой добавляем сообщение пользователя в текущий день
sample({
  clock: sendNutritionFx,
  source: $input,
  fn: (text) => ({ date: todayKey(), text: text.trim() }),
  target: dayStore.userMessageAdded,
});

// Очищаем поле ввода
sample({
  clock: sendNutritionFx,
  fn: () => '',
  target: $input,
});

// При успехе — добавляем assistant-сообщение в день
sample({
  clock: sendNutritionFx.doneData,
  fn: (reply) => ({
    date: todayKey(),
    content: reply.advice,
    meals: reply.meals,
    totalsDelta: reply.totalsDelta,
  }),
  target: dayStore.assistantMessageAdded,
});

// При ошибке — пишем сообщение
sample({
  clock: sendNutritionFx.failData,
  fn: (err): string => {
    if (typeof err === 'object' && err !== null && 'message' in err) {
      return (err as { message: string }).message;
    }
    return 'Не удалось получить ответ от AI';
  },
  target: $error,
});

// Сценарий: пользователь нажал «отправить», но настройки AI пустые
sample({
  clock: sendPressed,
  source: {
    apiKey: settingsModel.$apiKey,
    input: $input,
  },
  filter: ({ apiKey, input }) => input.trim().length > 0 && apiKey.trim().length === 0,
  fn: () => 'Введите API-ключ в настройках, чтобы AI считал твою еду.',
  target: $error,
});

export const chatModel = {
  $input,
  $error,
  $isSending,
  inputChanged,
  sendPressed,
  errorCleared,
};
