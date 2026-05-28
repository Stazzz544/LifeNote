export type Sex = 'male' | 'female';

export type Goal =
  | 'gain-muscle'
  | 'gain-weight'
  | 'lose-muscle'
  | 'lose-weight-keep-muscle'
  | 'lose-weight-gain-muscle';

export type UserProfile = {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  createdAt: string;
};

export type DailyTargets = {
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
};

export const GOAL_LABELS: Record<Goal, string> = {
  'gain-muscle': 'Набрать мышечную массу',
  'gain-weight': 'Набрать обычный вес',
  'lose-muscle': 'Снизить мышечную массу',
  'lose-weight-keep-muscle': 'Снизить вес, сохранить мышцы',
  'lose-weight-gain-muscle': 'Снизить вес и нарастить мышцы',
};

export const GOAL_HINTS: Record<Goal, string> = {
  'gain-muscle': 'Профицит калорий 10%, белок 2 г/кг — для роста мышц при силовых нагрузках',
  'gain-weight': 'Профицит 15%, белок 1.6 г/кг — общий набор веса без акцента на мышцы',
  'lose-muscle': 'Дефицит 10%, низкий белок 1 г/кг — потеря объёмов мышечной массы',
  'lose-weight-keep-muscle': 'Дефицит 15%, белок 2.2 г/кг — снижение жира с защитой мышц',
  'lose-weight-gain-muscle': 'Баланс калорий, белок 2.4 г/кг — рекомпозиция тела (для опытных)',
};
