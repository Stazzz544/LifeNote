import { createStore, createEvent, createEffect, sample } from 'effector';
import { v4 as uuidv4 } from 'uuid';

import { sendNutritionApi, type NutritionLlmReply } from '@app/shared/api';
import { todayKey } from '@app/shared/lib';

import { profileStore } from '@app/entities/user-profile';
import {
  dayStore,
  $todaysTotals,
  $weekSummary,
} from '@app/entities/nutrition-day';

import { settingsModel } from '@app/features/ai-settings';

type SendFxParams = Parameters<typeof sendNutritionApi>[0] & {
  date: string;
  messageId: string;
};

const sendNutritionFx = createEffect(
  async (params: SendFxParams): Promise<NutritionLlmReply & { date: string; messageId: string }> => {
    const reply = await sendNutritionApi(params);
    return { ...reply, date: params.date, messageId: params.messageId };
  },
);

const $input = createStore<string>('');
const $error = createStore<string | null>(null);
const $isSending = sendNutritionFx.pending;

const inputChanged = createEvent<string>();
const sendPressed = createEvent();
const errorCleared = createEvent();
const retryPressed = createEvent<{ date: string; messageId: string }>();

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

const sendRequested = createEvent<{
  date: string;
  messageId: string;
  text: string;
}>();

// Обычная отправка: создаём id, добавляем сообщение со статусом pending, очищаем ввод
sample({
  clock: sendPressed,
  source: {
    input: $input,
    profile: profileStore.$profile,
    targets: profileStore.$targets,
    apiKey: settingsModel.$apiKey,
  },
  filter: ({ input, profile, targets, apiKey }) =>
    input.trim().length > 0 &&
    profile !== null &&
    targets !== null &&
    apiKey.trim().length > 0,
  fn: ({ input }) => ({
    date: todayKey(),
    messageId: uuidv4(),
    text: input.trim(),
  }),
  target: sendRequested,
});

// Добавляем user-сообщение в день со статусом pending
sample({
  clock: sendRequested,
  fn: ({ date, messageId, text }) => ({
    date,
    id: messageId,
    text,
    status: 'pending' as const,
  }),
  target: dayStore.userMessageAdded,
});

// Очищаем поле ввода
sample({
  clock: sendRequested,
  fn: () => '',
  target: $input,
});

// Запускаем effect для отправки в LLM
sample({
  clock: sendRequested,
  source: {
    profile: profileStore.$profile,
    targets: profileStore.$targets,
    todayTotals: $todaysTotals,
    weekSummary: $weekSummary,
    providerId: settingsModel.$provider,
    apiKey: settingsModel.$apiKey,
  },
  fn: ({ profile, targets, todayTotals, weekSummary, providerId, apiKey }, { date, messageId, text }) => ({
    date,
    messageId,
    providerId,
    apiKey,
    profile: profile!,
    targets: targets!,
    todayTotals,
    weekSummary,
    userText: text,
  }),
  target: sendNutritionFx,
});

// При успехе — добавляем assistant-сообщение и помечаем user-сообщение как sent
sample({
  clock: sendNutritionFx.doneData,
  fn: (reply) => ({
    date: reply.date,
    content: reply.advice,
    meals: reply.meals,
    totalsDelta: reply.totalsDelta,
  }),
  target: dayStore.assistantMessageAdded,
});

sample({
  clock: sendNutritionFx.doneData,
  fn: (reply) => ({
    date: reply.date,
    messageId: reply.messageId,
    status: 'sent' as const,
  }),
  target: dayStore.userMessageStatusChanged,
});

// При ошибке — пишем сообщение и помечаем user-сообщение как failed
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

sample({
  clock: sendNutritionFx.fail,
  fn: ({ params }) => ({
    date: params.date,
    messageId: params.messageId,
    status: 'failed' as const,
  }),
  target: dayStore.userMessageStatusChanged,
});

// Повторная отправка failed-сообщения
sample({
  clock: retryPressed,
  source: {
    days: dayStore.$days,
    profile: profileStore.$profile,
    targets: profileStore.$targets,
    todayTotals: $todaysTotals,
    weekSummary: $weekSummary,
    providerId: settingsModel.$provider,
    apiKey: settingsModel.$apiKey,
  },
  filter: ({ days, profile, targets, apiKey }, { date, messageId }) => {
    if (!profile || !targets || apiKey.trim().length === 0) {
      return false;
    }
    const day = days[date];
    if (!day) {
      return false;
    }
    const msg = day.messages.find((m) => m.role === 'user' && m.id === messageId);
    return !!msg && msg.role === 'user' && (msg.content?.trim().length ?? 0) > 0;
  },
  fn: (
    { days, profile, targets, todayTotals, weekSummary, providerId, apiKey },
    { date, messageId },
  ) => {
    const msg = days[date].messages.find((m) => m.role === 'user' && m.id === messageId);
    const text = msg && msg.role === 'user' ? msg.content : '';
    return {
      date,
      messageId,
      providerId,
      apiKey,
      profile: profile!,
      targets: targets!,
      todayTotals,
      weekSummary,
      userText: text,
    };
  },
  target: sendNutritionFx,
});

// При retry — сразу ставим статус pending
sample({
  clock: retryPressed,
  fn: ({ date, messageId }) => ({
    date,
    messageId,
    status: 'pending' as const,
  }),
  target: dayStore.userMessageStatusChanged,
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
  retryPressed,
};
