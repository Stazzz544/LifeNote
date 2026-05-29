import type { DayKey } from '@app/shared/lib';

export type { DayKey };

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other';

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
  snack: 'Перекус',
  other: 'Другое',
};

export const MEAL_TYPE_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack', 'other'];

export type MealItem = {
  name: string;
  grams: number;
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  mealType: MealType;
};

export type DayTotals = {
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
};

export type UserMessageStatus = 'pending' | 'sent' | 'failed';

export type UserMessage = {
  id: string;
  role: 'user';
  content: string;
  createdAt: string;
  status?: UserMessageStatus;
};

export type AssistantMessage = {
  id: string;
  role: 'assistant';
  content: string;
  meals: MealItem[];
  totalsDelta: DayTotals;
  createdAt: string;
};

export type ChatMessage = UserMessage | AssistantMessage;

export type NutritionDay = {
  date: DayKey;
  messages: ChatMessage[];
  totals: DayTotals;
  weightKg?: number;
};

export type WeekSummaryItem = {
  date: DayKey;
  totals: DayTotals;
  weightKg?: number;
};

export const emptyTotals = (): DayTotals => ({ kcal: 0, proteinG: 0, fatG: 0, carbsG: 0 });

export const addTotals = (a: DayTotals, b: DayTotals): DayTotals => ({
  kcal: a.kcal + b.kcal,
  proteinG: a.proteinG + b.proteinG,
  fatG: a.fatG + b.fatG,
  carbsG: a.carbsG + b.carbsG,
});
