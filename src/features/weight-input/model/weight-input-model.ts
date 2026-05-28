import { createStore, createEvent, sample } from 'effector';

import { dayStore } from '@app/entities/nutrition-day';
import { todayKey } from '@app/shared/lib';

const $draft = createStore<string>('');
const $error = createStore<string | null>(null);

const draftChanged = createEvent<string>();
const submitted = createEvent();
const draftCleared = createEvent();

sample({
  clock: draftChanged,
  fn: (raw) => {
    const cleaned = raw.replace(/[^0-9.,]/g, '').replace(',', '.');
    const parts = cleaned.split('.');
    return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 1)}` : cleaned;
  },
  target: $draft,
});

sample({
  clock: draftChanged,
  fn: () => null,
  target: $error,
});

sample({
  clock: draftCleared,
  fn: () => '',
  target: $draft,
});

const submitResolved = createEvent<{ ok: boolean; value?: number; error?: string }>();

sample({
  clock: submitted,
  source: $draft,
  fn: (raw) => {
    const value = parseFloat(raw);
    if (!Number.isFinite(value) || value < 20 || value > 400) {
      return { ok: false, error: 'Введите вес от 20 до 400 кг' };
    }
    return { ok: true, value };
  },
  target: submitResolved,
});

sample({
  clock: submitResolved,
  filter: (r) => r.ok && typeof r.value === 'number',
  fn: (r) => ({ date: todayKey(), weightKg: r.value as number }),
  target: dayStore.weightLogged,
});

sample({
  clock: submitResolved,
  filter: (r) => r.ok,
  fn: () => '',
  target: $draft,
});

sample({
  clock: submitResolved,
  filter: (r) => !r.ok,
  fn: (r) => r.error ?? 'Ошибка',
  target: $error,
});

export const weightInputModel = {
  $draft,
  $error,
  draftChanged,
  submitted,
  draftCleared,
};
