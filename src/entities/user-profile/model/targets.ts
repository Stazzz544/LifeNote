import type { UserProfile, DailyTargets, Goal } from './types';

const ACTIVITY_MULTIPLIER = 1.4;

type GoalAdjustment = {
  kcalFactor: number;
  proteinPerKg: number;
  fatPerKg: number;
};

const GOAL_ADJUSTMENTS: Record<Goal, GoalAdjustment> = {
  'gain-muscle': { kcalFactor: 1.10, proteinPerKg: 2.0, fatPerKg: 1.0 },
  'gain-weight': { kcalFactor: 1.15, proteinPerKg: 1.6, fatPerKg: 1.0 },
  'lose-weight-keep-muscle': { kcalFactor: 0.85, proteinPerKg: 2.2, fatPerKg: 0.8 },
  'lose-weight-gain-muscle': { kcalFactor: 1.00, proteinPerKg: 2.4, fatPerKg: 0.8 },
  'lose-muscle': { kcalFactor: 0.90, proteinPerKg: 1.0, fatPerKg: 0.8 },
};

export const computeTargets = (profile: UserProfile): DailyTargets => {
  const { sex, age, heightCm, weightKg, goal } = profile;
  const baseBmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = sex === 'male' ? baseBmr + 5 : baseBmr - 161;
  const tdee = bmr * ACTIVITY_MULTIPLIER;

  const adj = GOAL_ADJUSTMENTS[goal];
  const kcal = Math.round(tdee * adj.kcalFactor);
  const proteinG = Math.round(weightKg * adj.proteinPerKg);
  const fatG = Math.round(weightKg * adj.fatPerKg);
  const carbsKcal = Math.max(0, kcal - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(carbsKcal / 4);

  return { kcal, proteinG, fatG, carbsG };
};
