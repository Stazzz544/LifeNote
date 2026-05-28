import { createStore, createEvent, sample } from 'effector';

import { profileStore, type Goal, type Sex, type UserProfile } from '@app/entities/user-profile';
import { dayStore } from '@app/entities/nutrition-day';
import { todayKey } from '@app/shared/lib';

export type OnboardingDraft = {
  name: string;
  sex: Sex;
  age: string;
  heightCm: string;
  weightKg: string;
  goal: Goal | null;
};

export type OnboardingStep = 0 | 1 | 2 | 3;

const initialDraft: OnboardingDraft = {
  name: '',
  sex: 'male',
  age: '',
  heightCm: '',
  weightKg: '',
  goal: null,
};

const $step = createStore<OnboardingStep>(0);
const $draft = createStore<OnboardingDraft>(initialDraft);
const $error = createStore<string | null>(null);

const nameChanged = createEvent<string>();
const sexChanged = createEvent<Sex>();
const ageChanged = createEvent<string>();
const heightChanged = createEvent<string>();
const weightChanged = createEvent<string>();
const goalSelected = createEvent<Goal>();

const nextPressed = createEvent();
const backPressed = createEvent();
const submitted = createEvent();

sample({
  clock: nameChanged,
  source: $draft,
  fn: (d, name) => ({ ...d, name }),
  target: $draft,
});

sample({
  clock: sexChanged,
  source: $draft,
  fn: (d, sex) => ({ ...d, sex }),
  target: $draft,
});

sample({
  clock: ageChanged,
  source: $draft,
  fn: (d, age) => ({ ...d, age: age.replace(/[^0-9]/g, '').slice(0, 3) }),
  target: $draft,
});

sample({
  clock: heightChanged,
  source: $draft,
  fn: (d, heightCm) => ({ ...d, heightCm: heightCm.replace(/[^0-9]/g, '').slice(0, 3) }),
  target: $draft,
});

sample({
  clock: weightChanged,
  source: $draft,
  fn: (d, weightKg) => {
    const cleaned = weightKg.replace(/[^0-9.,]/g, '').replace(',', '.');
    const parts = cleaned.split('.');
    const normalized = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 1)}` : cleaned;
    return { ...d, weightKg: normalized.slice(0, 5) };
  },
  target: $draft,
});

sample({
  clock: goalSelected,
  source: $draft,
  fn: (d, goal) => ({ ...d, goal }),
  target: $draft,
});

const validateStep = (step: OnboardingStep, draft: OnboardingDraft): string | null => {
  if (step === 0) {
    if (draft.name.trim().length < 2) {
      return 'Введите имя (минимум 2 символа)';
    }
    return null;
  }
  if (step === 1) {
    const age = parseInt(draft.age, 10);
    if (!Number.isFinite(age) || age < 10 || age > 100) {
      return 'Возраст должен быть от 10 до 100 лет';
    }
    return null;
  }
  if (step === 2) {
    const h = parseInt(draft.heightCm, 10);
    const w = parseFloat(draft.weightKg);
    if (!Number.isFinite(h) || h < 100 || h > 250) {
      return 'Рост должен быть от 100 до 250 см';
    }
    if (!Number.isFinite(w) || w < 20 || w > 400) {
      return 'Вес должен быть от 20 до 400 кг';
    }
    return null;
  }
  if (step === 3) {
    if (!draft.goal) {
      return 'Выберите цель';
    }
    return null;
  }
  return null;
};

const stepResolved = createEvent<{ error: string | null; step: OnboardingStep }>();

sample({
  clock: nextPressed,
  source: { step: $step, draft: $draft },
  fn: ({ step, draft }) => {
    const err = validateStep(step, draft);
    if (err) {
      return { error: err, step };
    }
    if (step < 3) {
      return { error: null, step: (step + 1) as OnboardingStep };
    }
    return { error: null, step };
  },
  target: stepResolved,
});

sample({
  clock: stepResolved,
  fn: ({ step }) => step,
  target: $step,
});

sample({
  clock: stepResolved,
  fn: ({ error }) => error,
  target: $error,
});

sample({
  clock: backPressed,
  source: $step,
  fn: (step): OnboardingStep => (step === 0 ? 0 : ((step - 1) as OnboardingStep)),
  target: $step,
});

sample({
  clock: backPressed,
  fn: () => null,
  target: $error,
});

sample({
  clock: submitted,
  source: $draft,
  filter: (draft) => validateStep(3, draft) === null,
  fn: (draft): UserProfile => ({
    name: draft.name.trim(),
    sex: draft.sex,
    age: parseInt(draft.age, 10),
    heightCm: parseInt(draft.heightCm, 10),
    weightKg: parseFloat(draft.weightKg),
    goal: draft.goal as Goal,
    createdAt: new Date().toISOString(),
  }),
  target: profileStore.profileSaved,
});

sample({
  clock: submitted,
  source: $draft,
  filter: (draft) => validateStep(3, draft) !== null,
  fn: (draft) => validateStep(3, draft) ?? '',
  target: $error,
});

// при сохранении профиля — записываем стартовый вес в сегодняшний день, если ещё нет
sample({
  clock: profileStore.profileSaved,
  source: dayStore.$days,
  filter: (days) => {
    const day = days[todayKey()];
    return !day || typeof day.weightKg !== 'number';
  },
  fn: (_, profile) => ({ date: todayKey(), weightKg: profile.weightKg }),
  target: dayStore.weightLogged,
});

export const onboardingModel = {
  $step,
  $draft,
  $error,
  nameChanged,
  sexChanged,
  ageChanged,
  heightChanged,
  weightChanged,
  goalSelected,
  nextPressed,
  backPressed,
  submitted,
};
