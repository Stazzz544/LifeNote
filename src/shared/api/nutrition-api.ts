import { NUTRITION_SYSTEM_PROMPT } from '@app/shared/config';
import { formatShortDate, weekdayShort } from '@app/shared/lib';

import { apiClient } from './api-client';
import { AI_PROVIDERS, AiProviderId } from './providers';

import {
  GOAL_LABELS,
  type DailyTargets,
  type UserProfile,
} from '@app/entities/user-profile';
import type {
  DayTotals,
  MealItem,
  MealType,
  WeekSummaryItem,
} from '@app/entities/nutrition-day';

export type SendNutritionParams = {
  providerId: AiProviderId;
  apiKey: string;
  profile: UserProfile;
  targets: DailyTargets;
  todayTotals: DayTotals;
  weekSummary: WeekSummaryItem[];
  userText: string;
};

export type NutritionLlmReply = {
  meals: MealItem[];
  totalsDelta: DayTotals;
  advice: string;
};

const sexLabel = (sex: UserProfile['sex']): string => (sex === 'male' ? 'муж' : 'жен');

const buildUserMessage = (p: SendNutritionParams): string => {
  const { profile, targets, todayTotals, weekSummary, userText } = p;
  const remaining: DayTotals = {
    kcal: targets.kcal - todayTotals.kcal,
    proteinG: targets.proteinG - todayTotals.proteinG,
    fatG: targets.fatG - todayTotals.fatG,
    carbsG: targets.carbsG - todayTotals.carbsG,
  };

  const profileLine = `ПРОФИЛЬ: ${profile.name}, ${sexLabel(profile.sex)}, ${profile.age} лет, ${profile.weightKg} кг, ${profile.heightCm} см. Цель: ${GOAL_LABELS[profile.goal]}.`;
  const targetLine = `ДНЕВНАЯ ЦЕЛЬ: ${targets.kcal} ккал, белок ${targets.proteinG} г, жир ${targets.fatG} г, углеводы ${targets.carbsG} г.`;
  const eatenLine = `УЖЕ СЪЕДЕНО СЕГОДНЯ: ${todayTotals.kcal} ккал, белок ${todayTotals.proteinG} г, жир ${todayTotals.fatG} г, углеводы ${todayTotals.carbsG} г.`;
  const remainingLine = `ОСТАЛОСЬ: ${remaining.kcal} ккал, белок ${remaining.proteinG} г, жир ${remaining.fatG} г, углеводы ${remaining.carbsG} г.`;

  const weekLines = weekSummary.length
    ? weekSummary
        .map((d) => {
          const delta = d.totals.kcal - targets.kcal;
          const sign = delta >= 0 ? '+' : '';
          const weightPart = typeof d.weightKg === 'number' ? `, вес ${d.weightKg} кг` : '';
          return `- ${formatShortDate(d.date)} (${weekdayShort(d.date)}): ${d.totals.kcal}/${targets.kcal} ккал (${sign}${delta}), белок ${d.totals.proteinG} г${weightPart}.`;
        })
        .join('\n')
    : '- (нет данных за прошлые дни)';

  return [
    profileLine,
    targetLine,
    eatenLine,
    remainingLine,
    '',
    'СВОДКА ЗА НЕДЕЛЮ:',
    weekLines,
    '',
    `СООБЩЕНИЕ ПОЛЬЗОВАТЕЛЯ: "${userText.trim()}"`,
  ].join('\n');
};

const extractJsonObject = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
};

const toNumber = (v: unknown): number => {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Math.round(v);
  }
  if (typeof v === 'string') {
    const parsed = Number(v.replace(',', '.'));
    if (Number.isFinite(parsed)) {
      return Math.round(parsed);
    }
  }
  return 0;
};

const toString = (v: unknown): string => (typeof v === 'string' ? v : '');

const VALID_MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];

const toMealType = (v: unknown): MealType => {
  if (typeof v === 'string' && (VALID_MEAL_TYPES as string[]).includes(v)) {
    return v as MealType;
  }
  return 'other';
};

const parseLlmReply = (raw: string): NutritionLlmReply => {
  const jsonText = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw {
      message: 'Не удалось разобрать ответ AI. Попробуйте ещё раз.',
      code: 'PARSE_ERROR',
    };
  }

  const obj = parsed as Record<string, unknown>;
  const mealsRaw = Array.isArray(obj['meals']) ? (obj['meals'] as unknown[]) : [];
  const meals: MealItem[] = mealsRaw.map((m) => {
    const r = m as Record<string, unknown>;
    return {
      name: toString(r['name']) || 'Без названия',
      mealType: toMealType(r['meal_type']),
      grams: toNumber(r['grams']),
      kcal: toNumber(r['kcal']),
      proteinG: toNumber(r['protein_g']),
      fatG: toNumber(r['fat_g']),
      carbsG: toNumber(r['carbs_g']),
    };
  });

  const totalsRaw = (obj['totals_delta'] ?? {}) as Record<string, unknown>;
  const totalsDelta: DayTotals = {
    kcal: toNumber(totalsRaw['kcal']),
    proteinG: toNumber(totalsRaw['protein_g']),
    fatG: toNumber(totalsRaw['fat_g']),
    carbsG: toNumber(totalsRaw['carbs_g']),
  };

  return {
    meals,
    totalsDelta,
    advice: toString(obj['advice']),
  };
};

export const sendNutritionApi = async (p: SendNutritionParams): Promise<NutritionLlmReply> => {
  const provider = AI_PROVIDERS[p.providerId];
  const userMessage = buildUserMessage(p);

  const effectiveApiKey = provider.getAccessToken
    ? await provider.getAccessToken(p.apiKey)
    : p.apiKey;

  const { path, body, headers } = provider.formatRequest({
    model: provider.defaultModel,
    systemPrompt: NUTRITION_SYSTEM_PROMPT,
    userMessage,
    credentials: p.apiKey,
  });

  const data = await apiClient.request<unknown>({
    baseUrl: provider.baseUrl,
    path,
    method: 'POST',
    body,
    headers,
    apiKey: effectiveApiKey,
    authStyle: provider.authStyle,
  });

  const rawText = provider.parseResponse(data);
  if (!rawText.trim()) {
    throw { message: 'AI вернул пустой ответ. Попробуйте ещё раз.', code: 'EMPTY_RESPONSE' };
  }

  return parseLlmReply(rawText);
};
