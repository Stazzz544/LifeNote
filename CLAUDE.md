# LifeNote — инструкции для разработки

> Общение со мной только на русском.

## О проекте

**LifeNote** — мобильное приложение (Android + iOS) для трекинга питания и веса с помощью LLM.

- Пользователь описывает текстом, что съел; LLM (по умолчанию Groq Llama 3.3) считает БЖУ и калории, возвращает строгий JSON.
- Поддерживается ежедневный ввод веса и линейный график прогресса.
- История по дням доступна через календарь.

## Стек

- Expo SDK 56, React Native 0.85, React 19.2, TypeScript strict
- expo-router (file-based routing в `app/`)
- Effector + effector-react (state management)
- AsyncStorage (персистентность)
- @expo/vector-icons (Ionicons)
- react-native-svg (график веса)

## Архитектура: Feature-Sliced Design

Жёсткая иерархия — нижние слои НЕ импортируют верхние:

```
shared/      → utils, ui, theme, api, config
  ↓
entities/    → доменные сущности (user-profile, nutrition-day)
  ↓
features/    → use-cases (onboarding, ai-settings, nutrition-chat, weight-input)
  ↓
widgets/     → композитные блоки UI (daily-summary, chat-history, month-calendar, weight-chart)
  ↓
app/         → роуты expo-router (pages)
```

### Правила импортов

- Только через `@app/*` path alias (соответствует `src/*`).
- Никаких относительных путей через границы слоёв (`../../shared`).
- Внутри одного слоя — относительные импорты разрешены только между соседними файлами.

## Effector — правила

### Naming
- `$camelCase` для stores: `$profile`, `$days`, `$todaysTotals`
- `camelCase` для events: `profileSaved`, `userMessageAdded`, `weightLogged`
- `camelCaseFx` для effects: `loadDaysFx`, `saveProfileFx`, `sendNutritionFx`

### Только через sample
- НИКАКИХ `$store.on(event, ...)` и `$store.reset(event)` (запрещено в проекте).
- НИКАКОЙ `$store.setState()` — всё через `sample`.

```ts
// ✅ Правильно
sample({
  clock: someEvent,
  source: $someStore,
  fn: (state, payload) => newState,
  target: $someStore,
});

// ❌ Нельзя
$someStore.on(someEvent, (state, payload) => newState);
```

### modelFactory / modelView — пока не используем
Сейчас все модели — singletons (`profileStore`, `dayStore`, `settingsModel`). modelFactory подключим, когда появятся переиспользуемые формы.

## Структура компонента

```tsx
// my-component.tsx
import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Button } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { someModel } from '../model/some-model';

type MyComponentProps = {
  dayKey: string;
};

export const MyComponent = ({ dayKey }: MyComponentProps): JSX.Element => {
  const { colors } = useTheme();
  const { data } = useUnit({ data: someModel.$data });
  return <View style={[styles.wrap, { backgroundColor: colors.bgCard }]}>...</View>;
};

const styles = StyleSheet.create({
  wrap: { padding: 16 },
});
```

### Обязательные правила
- Named export, не default.
- Тип props отдельно (через `type`, не `interface`).
- Return type `: JSX.Element`.
- Стили через `StyleSheet.create`, цвета — через `useTheme()`.
- `useUnit` всегда с деструктуризацией: `const { x } = useUnit({ x: model.$x })`.
- Все условия — с фигурными скобками.

## LLM-промпты

Системный промпт для NUTRITION_SYSTEM_PROMPT лежит в [src/shared/config/constants.ts](src/shared/config/constants.ts). Меняй очень аккуратно: модель ожидает строгий JSON в выходе, а вход — единый user-message со всем контекстом (профиль + дневная цель + что съедено + сводка недели + сам текст).

Парсер `nutrition-api.ts` устойчив к мусору вокруг JSON, но всё равно: уходим от естественного языка в ответе любой ценой.

## Цвета

- Палитра — `src/shared/theme/colors.ts` (light + dark, основной тон зелёный `#2cbea0`).
- Все цвета — через `useTheme().colors`, никаких хардкодов в компонентах.

## Что НЕ делаем
- НЕ создаём unit-тесты (нет в проекте).
- НЕ используем container queries (только media — но в RN это вообще нерелевантно).
- НЕ добавляем `react-native-calendars` или `victory-native`/`chart-kit` — есть свой календарь и график на SVG.
- НЕ используем `react-navigation` напрямую — только expo-router.

## Запуск

```bash
cd E:\cooding\mobile\LifeNote
npm install
npx expo start              # Metro + QR-код
npx expo run:android        # сборка APK (нужен Android SDK)
npx tsc --noEmit            # тайп-чек
```

## Ключевые файлы

- [app/_layout.tsx](app/_layout.tsx) — корневой Stack, загрузка stores, редирект на онбординг
- [app/(tabs)/index.tsx](app/(tabs)/index.tsx) — экран «Сегодня» (саммари + чат)
- [src/shared/api/nutrition-api.ts](src/shared/api/nutrition-api.ts) — отправка диалога в LLM, парсинг JSON
- [src/entities/user-profile/model/targets.ts](src/entities/user-profile/model/targets.ts) — Mifflin-St Jeor + множители цели
- [src/entities/nutrition-day/model/day-store.ts](src/entities/nutrition-day/model/day-store.ts) — стор дней + автосохранение в AsyncStorage
- [src/widgets/weight-chart/ui/weight-chart.tsx](src/widgets/weight-chart/ui/weight-chart.tsx) — SVG-график веса
