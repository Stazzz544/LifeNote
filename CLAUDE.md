# LifeNote — справочник для AI-агентов

> **Общение с пользователем — только на русском.**
> **Сразу выполняй задачи, не спрашивай разрешений на локальные изменения — пользователь явно дал зелёный свет.**

Этот файл — единая точка входа в проект. Прочитай его целиком прежде, чем начать работу.

---

## 1. О приложении

**LifeNote** — мобильное приложение (Android-first, iOS попутно) для трекинга питания и веса с помощью LLM.

**Пользовательский сценарий:**
1. При первом запуске — онбординг (имя → пол/возраст → рост/текущий вес → цель из 5 вариантов).
2. На основе профиля считается дневная норма ккал и БЖУ (Mifflin–St Jeor × коэф. активности × поправка цели).
3. Главный экран «Сегодня»: пользователь пишет текстом, что съел; LLM возвращает JSON с разбивкой по блюдам (название, граммы, ккал, Б/Ж/У) и общими дельтами; приложение пересчитывает дневные итоги.
4. Список блюд сгруппирован по приёмам пищи (завтрак/обед/ужин/перекус/другое — LLM сам это распознаёт из текста).
5. Любое блюдо можно удалить — итоги пересчитываются.
6. Вкладка «Прогресс» — ввод веса и SVG-график за неделю/месяц/всё время.
7. Вкладка «Календарь» — навигация по прошлым дням, read-only просмотр истории.
8. Вкладка «Настройки» — редактирование профиля, выбор AI-провайдера, API-ключ, сброс данных.

**Особенности:**
- Полностью offline-first хранилище (AsyncStorage), без бэкенда.
- Контекст последних 7 дней передаётся в каждый запрос к LLM как сжатая сводка (не сырые диалоги).
- Поддержано 6 LLM-провайдеров (Groq дефолт), пользователь вводит свой ключ.

---

## 2. Стек

**Critical: проект работает на Expo SDK 54** (не 56!). Был downgrade с 56 → 54, потому что Expo Go из Play Store не поддерживал свежий SDK 56 и не мог загрузить бандл. Если будешь обновлять — сначала проверь, что Expo Go в маркетах поддерживает целевой SDK.

- **Expo SDK 54** (`expo@~54.0.0`)
- **React Native 0.81.5**
- **React 19.1.0**
- **TypeScript ~5.9.2** (strict)
- **expo-router ~6.0.23** — file-based routing в `app/`
- **Effector 23.4+ / effector-react** — state management
- **AsyncStorage 2.2.0** — персистентность
- **@expo/vector-icons** (Ionicons)
- **react-native-svg** — SVG-график веса
- **uuid + react-native-get-random-values** — id для сущностей
- **patronum** — утилиты Effector (есть, но почти не используется)
- `babel-preset-expo` ~54.0.10, `babel-plugin-module-resolver` — для path-aliases

**Path alias:** `@app/*` → `src/*` (через `tsconfig.json` `paths` и `babel.config.js` `module-resolver`).

**`tsconfig.json`** не использует `baseUrl` (deprecated в TS 7.0) — `paths` относительные к tsconfig.

---

## 3. Структура каталогов (Feature-Sliced Design)

```
LifeNote/
├── app/                                # expo-router (pages, file-based routing)
│   ├── _layout.tsx                     # ThemeProvider + Stack + загрузка stores + редирект /onboarding
│   ├── onboarding.tsx                  # первичный ввод профиля
│   ├── (tabs)/
│   │   ├── _layout.tsx                 # 4 таба: Today / Calendar / Progress / Settings
│   │   ├── index.tsx                   # Today: summary + meals list + chat
│   │   ├── calendar.tsx                # MonthCalendar
│   │   ├── progress.tsx                # WeightInput + WeightStats + WeightChart
│   │   └── settings.tsx                # Профиль (edit) + AiSettingsForm + сброс данных
│   └── day/[date].tsx                  # read-only просмотр прошлого дня
├── src/
│   ├── shared/                         # инфраструктура
│   │   ├── api/
│   │   │   ├── api-client.ts           # fetch-обёртка с timeout/auth/error handling
│   │   │   ├── providers.ts            # 6 AI-провайдеров: Groq (default), DeepSeek, OpenAI, Anthropic, GigaChat, YandexGPT
│   │   │   └── nutrition-api.ts        # отправка диалога в LLM, парсинг JSON-ответа
│   │   ├── config/
│   │   │   └── constants.ts            # STORAGE_KEYS, NUTRITION_SYSTEM_PROMPT, API_TIMEOUT_MS, BORDER_RADIUS
│   │   ├── lib/
│   │   │   ├── storage.ts              # типизированная обёртка над AsyncStorage
│   │   │   ├── polyfills.ts            # react-native-get-random-values
│   │   │   ├── date-utils.ts           # DayKey, toDayKey, formatHumanDate, getMonthGrid, getLastNDays
│   │   │   └── use-keyboard-height.ts  # React-хук с реальной высотой клавиатуры
│   │   ├── theme/                      # ColorScheme, light/dark палитра, ThemeContext, useTheme
│   │   └── ui/                         # Button, TextInput, Card, ErrorMessage, ProgressBar
│   ├── entities/
│   │   ├── user-profile/
│   │   │   └── model/
│   │   │       ├── types.ts            # UserProfile, Sex, Goal, GOAL_LABELS, GOAL_HINTS
│   │   │       ├── targets.ts          # computeTargets() — Mifflin–St Jeor + поправка цели
│   │   │       └── profile-store.ts    # $profile, $targets, $isOnboarded, profileSaved/Updated/Loaded
│   │   └── nutrition-day/
│   │       └── model/
│   │           ├── types.ts            # DayKey, MealType, MealItem, ChatMessage, NutritionDay
│   │           ├── day-store.ts        # $days (Record<DayKey, NutritionDay>), CRUD events, миграция
│   │           └── selectors.ts        # $todaysDay, $todaysTotals, $weekSummary, $weightSeries, $todaysWeight
│   ├── features/
│   │   ├── ai-settings/                # выбор провайдера + API-ключ (видимый текст + кнопка «Очистить»)
│   │   ├── onboarding/                 # 4 шага, валидация на каждом, авто-запись стартового веса
│   │   ├── nutrition-chat/             # отправка/retry, pending/sent/failed статус
│   │   └── weight-input/               # ввод и обновление сегодняшнего веса
│   └── widgets/
│       ├── daily-summary/              # карточка: ккал/Б/Ж/У текущее vs цель + ProgressBar
│       ├── daily-meals-list/           # ★ список блюд за день, сгруппированный по mealType, с кнопкой удаления
│       ├── chat-history/               # пузырьки сообщений + MealTable + retry-UI для failed
│       ├── month-calendar/             # самописная сетка месяца, маркеры дней с записями
│       └── weight-chart/               # WeightChart (SVG line) + WeightStats (Старт/Сейчас/Δ)
├── assets/                             # иконки приложения (Android adaptive icon)
├── app.config.ts                       # ExpoConfig (name, slug, bundle id, plugins)
├── babel.config.js                     # babel-preset-expo + module-resolver + reanimated/plugin
├── tsconfig.json                       # strict, paths: { "@app/*": ["./src/*"] }
├── package.json
└── CLAUDE.md                           # ← этот файл
```

### Правила импортов (жёсткие, не нарушать)

1. **Между слоями — только через `@app/*` alias.** Никаких `../../shared`.
2. **Иерархия односторонняя:** `shared → entities → features → widgets → app`. Нижние слои не знают о верхних.
3. **Внутри одного слайса** (например, внутри `entities/user-profile`) относительные импорты разрешены (`./types`, `../model/...`).

---

## 4. Effector — правила и подводные камни

### Naming
- `$camelCase` — stores: `$profile`, `$days`, `$todaysTotals`.
- `camelCase` — events: `profileSaved`, `userMessageAdded`, `weightLogged`, `retryPressed`.
- `camelCaseFx` — effects: `loadDaysFx`, `saveProfileFx`, `sendNutritionFx`.

### Только через `sample`
**ЗАПРЕЩЕНО**:
- `$store.on(event, ...)` — все связи только через `sample`.
- `$store.reset(event)` — то же, через `sample({ clock, fn: () => initialState, target })` или target `$store.reinit` (если store создан с initial).
- `$store.setState(...)` — никогда.

```ts
// ✅ Правильно
sample({
  clock: someEvent,
  source: $someStore,
  filter: (state) => state !== null,
  fn: (state, payload) => newState,
  target: $someStore,
});
```

### Подводный камень: `skipVoid: false`
**Effector 23+ по умолчанию пропускает `undefined` из `combine`/`.map`** и выдаёт console.error:
> `combine(N): undefined is used to skip updates. To allow undefined as a value provide explicit { skipVoid: false } option`

В этом проекте **все derived stores** (`combine`, `.map`) у которых валидное значение может быть `undefined`, **должны** иметь `{ skipVoid: false }`:

```ts
export const $todaysWeight = combine(
  dayStore.$days,
  (days): number | undefined => days[todayKey()]?.weightKg,
  { skipVoid: false },  // ← обязательно
);

export const $todaysDay = dayStore.$days.map(
  (days): NutritionDay => getDay(days, todayKey()),
  { skipVoid: false },
);
```

**Если добавляешь новый derived store** — сразу думай: может ли он стать undefined? Если хотя бы теоретически — добавь `{ skipVoid: false }`. Это превентивная мера, не вредит, экономит часы дебага.

Использовать `null` вместо `undefined` тоже валидный путь (null не триггерит skipVoid), но в проекте уже выбран первый.

### Модели — singletons
Сейчас все модели — модули-синглтоны (`profileStore`, `dayStore`, `settingsModel`, `chatModel`, `onboardingModel`, `weightInputModel`). `modelFactory`/`modelView` из `effector-factorio` **не используются**. Если появится переиспользуемая форма — можно подключить.

### Effect-ы: возврат и доступ к параметрам
- `effectFx.doneData` — типизирован как `T` (что вернул effect).
- `effectFx.failData` — `unknown` (любая ошибка).
- `effectFx.fail` — `{ params, error }` — пригодится для retry: получить исходные параметры запроса.
- `effectFx.pending` — `Store<boolean>`, можно использовать как `$isSending`.

Пример: для retry я делаю effect, который возвращает не только ответ от API, но и `messageId` из параметров (через `{ ...reply, date, messageId }` в return), чтобы при `doneData` знать какой message пометить как `sent`. Альтернатива — слушать `effectFx.done` и читать `params`.

---

## 5. Структура компонента — обязательный шаблон

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { JSX } from 'react';
import { useUnit } from 'effector-react';

import { Button } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';

import { someModel } from '../model/some-model';

type MyComponentProps = {
  dayKey: string;
  onAction?: () => void;
};

export const MyComponent = ({ dayKey, onAction }: MyComponentProps): JSX.Element => {
  const { colors } = useTheme();
  const { data, isLoading } = useUnit({
    data: someModel.$data,
    isLoading: someModel.$isLoading,
  });

  if (isLoading) {
    return <ActivityIndicator color={colors.primary} />;
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bgCard }]}>
      {/* ... */}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
});
```

### Правила
- **Named export**, не `export default` (кроме экранов `app/` — там Expo Router требует default).
- **Тип props через `type`**, не `interface`.
- **Return type `: JSX.Element`**.
- **Стили — через `StyleSheet.create`**, цвета — **только через `useTheme()`**, никаких хардкодов.
- **`useUnit` с деструктуризацией**: `const { x } = useUnit({ x: model.$x })`. Не `const x = useUnit(model.$x)`.
- **Все условия с фигурными скобками**, даже однострочные.
- **`Pressable`** для интерактива, не `TouchableOpacity` (на проекте не используется).

---

## 6. Доменная модель

### UserProfile
```ts
type Sex = 'male' | 'female';
type Goal =
  | 'gain-muscle'
  | 'gain-weight'
  | 'lose-muscle'
  | 'lose-weight-keep-muscle'
  | 'lose-weight-gain-muscle';

type UserProfile = {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  createdAt: string;  // ISO
};
```

`GOAL_LABELS` и `GOAL_HINTS` (длинные пояснения с упоминанием тренировок) — в [types.ts](src/entities/user-profile/model/types.ts).

### DailyTargets — расчёт ([targets.ts](src/entities/user-profile/model/targets.ts))
1. BMR = Mifflin–St Jeor: `10*kg + 6.25*cm - 5*age + (5 для muж / -161 для жен)`.
2. TDEE = BMR × 1.4 (фиксированный множитель активности).
3. ккал = TDEE × `kcalFactor` цели (от 0.85 для дефицита до 1.15 для профицита).
4. белок = вес × `proteinPerKg` (1.0–2.4 г/кг в зависимости от цели).
5. жир = вес × `fatPerKg` (0.8–1.0 г/кг).
6. углеводы = (ккал − белок×4 − жир×9) / 4 (≥0).

### NutritionDay
```ts
type DayKey = string;  // 'YYYY-MM-DD'
type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'other';

type MealItem = {
  name: string;
  grams: number;
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  mealType: MealType;
};

type DayTotals = { kcal: number; proteinG: number; fatG: number; carbsG: number };

type UserMessageStatus = 'pending' | 'sent' | 'failed';
type UserMessage = {
  id: string;
  role: 'user';
  content: string;
  createdAt: string;
  status?: UserMessageStatus;  // undefined = 'sent' (старые данные)
};

type AssistantMessage = {
  id: string;
  role: 'assistant';
  content: string;             // advice от LLM
  meals: MealItem[];
  totalsDelta: DayTotals;      // что прибавилось этим ответом
  createdAt: string;
};

type ChatMessage = UserMessage | AssistantMessage;

type NutritionDay = {
  date: DayKey;
  messages: ChatMessage[];
  totals: DayTotals;           // нарастающим итогом за день
  weightKg?: number;           // одно взвешивание на день
};
```

---

## 7. LLM-интеграция — критические детали

### Провайдеры ([providers.ts](src/shared/api/providers.ts))
Поддержано 6 провайдеров через единый интерфейс `AiProviderConfig`. Дефолт — **Groq** (`llama-3.3-70b-versatile`), бесплатный ключ на console.groq.com/keys.

### Что НЕ делать в запросах к LLM
**Запрещено** (научен болью):
- ❌ `response_format: { type: 'json_object' }` (JSON mode) — некоторые модели/провайдеры на этом ломаются. Особенно Groq Llama: рабочий ключ может возвращать 400 если поле есть.
- ❌ `temperature: ...` для Groq и OpenAI-совместимых — не передаём, дефолт провайдера и так нормальный.

**Парсер ответа** в [nutrition-api.ts](src/shared/api/nutrition-api.ts) **устойчив к мусору**: вырезает JSON-объект из текста (даже если модель завернула в ```json ... ```), валидирует enum для `meal_type` (фолбэк → `other`), приводит числа к integer.

### Системный промпт
В [src/shared/config/constants.ts](src/shared/config/constants.ts) `NUTRITION_SYSTEM_PROMPT`. Меняй очень аккуратно — модель должна:
1. Возвращать строго JSON без обёрток.
2. Определять `meal_type` из ключевых слов («на завтрак», «на обед», «перекус» и т.д.).
3. Оценивать вес если не указан.
4. Возвращать advice по оставшемуся коридору.

Few-shot пример в промпте есть — пользы от него много, удалять нельзя.

### Формат user-message
Один user-message содержит **весь контекст**: профиль + дневная цель + что уже съедено + сводка за неделю (агрегаты, не диалоги) + сам текст пользователя. См. `buildUserMessage()` в [nutrition-api.ts](src/shared/api/nutrition-api.ts).

Зачем так, а не массив `messages` с историей: дешёвые модели лучше работают с одним сжатым сообщением; экономия токенов.

---

## 8. Персистентность и миграции

### STORAGE_KEYS
```ts
{
  PROFILE: 'lifenote_profile',
  DAYS: 'lifenote_days',
  THEME_OVERRIDE: 'lifenote_theme',
  AI_PROVIDER: 'lifenote_ai_provider',
  AI_API_KEY: 'lifenote_ai_api_key',
}
```

### Автосохранение
В каждом store: `sample({ clock: $store, target: saveFx })`. При любом изменении store пишется в AsyncStorage. Не нужно вызывать save вручную.

### Миграции
При загрузке `loadDaysFx` ([day-store.ts](src/entities/nutrition-day/model/day-store.ts)) проходим по всем сохранённым meals и **проставляем `mealType: 'other'`** тем, у которых поля нет (для записей, сделанных до того, как `mealType` появился). Аналогично для других полей, если будешь добавлять.

**Правило:** если добавляешь новое обязательное поле в сохраняемый тип — обновляй `migrateDays()` чтобы старые записи не крашили UI.

---

## 9. UX-фичи и их реализация

### Клавиатура (Android Expo Go)
`KeyboardAvoidingView` на Android в Expo Go работает плохо. Решение в [app/(tabs)/index.tsx](app/(tabs)/index.tsx):
- Хук `useKeyboardHeight()` слушает `keyboardDidShow/Hide`, возвращает реальную высоту.
- К контейнеру поля ввода применяется `marginBottom: keyboardHeight` — он поднимается.
- В `(tabs)/_layout.tsx` стоит `tabBarHideOnKeyboard: true` — таб-бар уходит при клавиатуре.

### Авто-скролл чата
**Только при увеличении** числа сообщений, не при удалении и не при появлении клавиатуры:
```ts
const prevCountRef = useRef<number>(messagesCount);
useEffect(() => {
  if (messagesCount > prevCountRef.current) {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }
  prevCountRef.current = messagesCount;
}, [messagesCount]);
```

### Удаление блюд
В `dayStore.mealRemoved({ date, messageId, mealIndex })`:
- Находит сообщение, убирает блюдо из массива.
- Если в сообщении не осталось блюд — сообщение целиком удаляется.
- Из `day.totals` и из `msg.totalsDelta` вычитаются БЖУ удалённого блюда.

UI: кнопка корзины в строке каждого блюда и в `<DailyMealsList />`, и в `<MealTable />` внутри ассистент-пузырька. На прошлых днях (`day/[date].tsx`) — `readOnly`, кнопок нет.

### Retry для неотправленных сообщений
1. При отправке: генерируется UUID, user-сообщение добавляется со статусом `pending`, `$input` очищается, запускается effect.
2. `doneData` → assistant-message + статус `sent`.
3. `failData` → ошибка в `$error`, статус `failed`.
4. На failed-сообщении в UI рисуется красная пометка «Не отправлено» + кнопка «Повторить».
5. `chatModel.retryPressed({ date, messageId })` — находит текст этого сообщения, ставит pending, заново вызывает effect.

UI ([chat-history.tsx](src/widgets/chat-history/ui/chat-history.tsx)):
- `pending` → ActivityIndicator рядом со временем.
- `failed` → строка под пузырьком с иконками и текстом.
- `sent` или `undefined` → обычный вид.

---

## 10. Запуск и сборка

```powershell
cd E:\cooding\mobile\LifeNote
npm install --legacy-peer-deps   # peer conflicts от Expo SDK 54 + Effector
npx expo start                   # Metro + QR-код
# на телефоне сканируем QR в Expo Go (Android/iOS)

npx expo start --tunnel          # если LAN не работает (нужен @expo/ngrok)
npx expo start --lan             # принудительно LAN
npx expo run:android             # сборка APK (нужен Android SDK + adb)

npx tsc --noEmit                 # тайп-чек (должен быть чистым)
npx expo export --platform android --output-dir .test  # smoke-сборка бандла
```

### Подводные камни запуска
- **Wi-Fi:** телефон и комп **в одной сети**, без AP isolation. Если у компа несколько IP (VPN, WSL, Docker) — Metro может выбрать не тот. Принудительный IP: `$env:REACT_NATIVE_PACKAGER_HOSTNAME = "192.168.X.X"`.
- **VPN активен на компе** — обычно ломает LAN-отдачу. Отключи или используй USB-tether через `adb reverse tcp:8081 tcp:8081`.
- **Ngrok может падать** — `--tunnel` периодически возвращает «remote gone away» или 503. Запасной путь — `--lan` или USB.
- **Expo Go в Play Store отстаёт от SDK.** SDK 56 на старте поддержки в Expo Go не было — поэтому проект на 54.
- **`--legacy-peer-deps` обязателен** для `npm install`: Effector и Expo тянут несовместимые peer ranges, без флага npm отказывается ставить.

---

## 11. Известные проблемы и обходы

| Проблема | Где проявляется | Решение |
|---|---|---|
| `combine(N): undefined is used to skip updates` | console.error при старте | Добавить `{ skipVoid: false }` ко всем derived stores. См. раздел Effector выше. |
| Старые сохранённые данные без `mealType` крашат `DailyMealsList` | при открытии Today после обновления типа | Миграция `migrateDays()` в `loadDaysFx`. Делать всегда при изменении схемы хранилища. |
| Клавиатура перекрывает поле ввода на Android | в Expo Go | `useKeyboardHeight()` + `marginBottom` + `tabBarHideOnKeyboard`. См. UX-фичи. |
| Groq отвергает запрос с рабочим ключом | при отправке еды | НЕ передавать `response_format: json_object` и `temperature` — Groq на этом ломается с Llama 3.3. |
| `expo export` падает «Cannot find module 'babel-preset-expo'` | сборка бандла | Установить `babel-preset-expo@~54.0.10` в devDependencies. |
| TypeScript ругается на `baseUrl` deprecated | tsc | Удалить `baseUrl` из tsconfig — `paths` работают и без него. |

---

## 12. Что НЕ делать

- ❌ **НЕ создавать unit-тесты.** Их нет, и пока не нужны.
- ❌ **НЕ добавлять `react-native-calendars`, `victory-native`, `chart-kit`.** У нас свой календарь (~70 строк) и свой график на SVG (~120 строк). Не плодим зависимости.
- ❌ **НЕ использовать `@react-navigation/*` напрямую.** Только expo-router.
- ❌ **НЕ использовать `TouchableOpacity`** — только `Pressable`.
- ❌ **НЕ возвращать `undefined`** из combine/.map без `{ skipVoid: false }`.
- ❌ **НЕ мутировать stores** через `.on()`, `.reset()`, `.setState()` — только через `sample`.
- ❌ **НЕ хардкодить цвета** в компонентах — только через `useTheme().colors`.
- ❌ **НЕ ходить в нижние слои из верхних** через относительные пути — только `@app/*`.
- ❌ **НЕ передавать `response_format: { type: 'json_object' }`** в провайдеры — это ломает Groq.

---

## 13. Карта файлов — куда смотреть в первую очередь

### Логика приложения
- [app/_layout.tsx](app/_layout.tsx) — корневой Stack, ThemeProvider, загрузка stores, редирект на онбординг.
- [app/(tabs)/index.tsx](app/(tabs)/index.tsx) — экран «Сегодня», основной touch-point для пользователя.
- [src/shared/api/nutrition-api.ts](src/shared/api/nutrition-api.ts) — отправка диалога в LLM, парсинг JSON, формирование user-message.
- [src/shared/api/providers.ts](src/shared/api/providers.ts) — конфиг 6 AI-провайдеров.
- [src/shared/config/constants.ts](src/shared/config/constants.ts) — `NUTRITION_SYSTEM_PROMPT`, `STORAGE_KEYS`, остальные константы.

### Доменная модель
- [src/entities/user-profile/model/types.ts](src/entities/user-profile/model/types.ts) — `UserProfile`, `Goal`, `GOAL_LABELS`, `GOAL_HINTS`.
- [src/entities/user-profile/model/targets.ts](src/entities/user-profile/model/targets.ts) — Mifflin-St Jeor + коэффициенты по цели.
- [src/entities/user-profile/model/profile-store.ts](src/entities/user-profile/model/profile-store.ts) — `$profile`, `$targets`, `$isOnboarded`, `profileSaved/Updated`.
- [src/entities/nutrition-day/model/types.ts](src/entities/nutrition-day/model/types.ts) — `NutritionDay`, `ChatMessage`, `MealItem`, `MealType`, `MEAL_TYPE_LABELS`, `MEAL_TYPE_ORDER`.
- [src/entities/nutrition-day/model/day-store.ts](src/entities/nutrition-day/model/day-store.ts) — `$days`, события (userMessageAdded, assistantMessageAdded, mealRemoved, userMessageStatusChanged, weightLogged), `migrateDays()`.
- [src/entities/nutrition-day/model/selectors.ts](src/entities/nutrition-day/model/selectors.ts) — derived: `$todaysDay`, `$todaysTotals`, `$weekSummary`, `$weightSeries`, `$todaysWeight`.

### Фичи
- [src/features/nutrition-chat/model/chat-model.ts](src/features/nutrition-chat/model/chat-model.ts) — `sendPressed`, `retryPressed`, pending/sent/failed lifecycle.
- [src/features/ai-settings/](src/features/ai-settings) — выбор провайдера и API-ключ.
- [src/features/onboarding/](src/features/onboarding) — пошаговая форма из 4 шагов.
- [src/features/weight-input/](src/features/weight-input) — обновление сегодняшнего веса.

### UI-блоки
- [src/widgets/daily-summary/ui/daily-summary.tsx](src/widgets/daily-summary/ui/daily-summary.tsx) — карточка с ккал и тремя ProgressBar.
- [src/widgets/daily-meals-list/ui/daily-meals-list.tsx](src/widgets/daily-meals-list/ui/daily-meals-list.tsx) — таблица блюд по приёмам пищи (Завтрак/Обед/Ужин/Перекус/Другое).
- [src/widgets/chat-history/ui/chat-history.tsx](src/widgets/chat-history/ui/chat-history.tsx) — пузырьки сообщений + retry-UI.
- [src/widgets/chat-history/ui/meal-table.tsx](src/widgets/chat-history/ui/meal-table.tsx) — компактная таблица в ассистент-сообщении.
- [src/widgets/month-calendar/ui/month-calendar.tsx](src/widgets/month-calendar/ui/month-calendar.tsx) — сетка 7×6, маркеры дней с данными.
- [src/widgets/weight-chart/ui/weight-chart.tsx](src/widgets/weight-chart/ui/weight-chart.tsx) — SVG-график (polyline + circles).
- [src/widgets/weight-chart/ui/weight-stats.tsx](src/widgets/weight-chart/ui/weight-stats.tsx) — Старт / Сейчас / Δ.

### Shared UI
- [src/shared/ui/button.tsx](src/shared/ui/button.tsx) — `Button` с variant (fill/outline/ghost) и appearance (primary/danger/success).
- [src/shared/ui/text-input.tsx](src/shared/ui/text-input.tsx) — `TextInput` с label/hint, поддерживает `keyboardType`, `secureTextEntry`.
- [src/shared/ui/card.tsx](src/shared/ui/card.tsx) — основная карточка.
- [src/shared/ui/progress-bar.tsx](src/shared/ui/progress-bar.tsx) — линейный прогресс с лейблом и остатком.
- [src/shared/ui/error-message.tsx](src/shared/ui/error-message.tsx) — красный плашка ошибки.
- [src/shared/theme/colors.ts](src/shared/theme/colors.ts) — `lightColors` и `darkColors` (primary `#2cbea0`).
- [src/shared/theme/theme-context.tsx](src/shared/theme/theme-context.tsx) — `ThemeProvider`, auto/light/dark, сохранение выбора.

---

## 14. Полезные паттерны из истории проекта

### Расширение типа с миграцией
1. Расширил `MealItem` полем `mealType`.
2. Обновил парсер `nutrition-api.ts` — извлекать поле, валидировать enum, фолбэк `other`.
3. Обновил миграцию `migrateDays()` — старые записи получают `mealType: 'other'`.
4. UI компоненты при чтении делают `meal.mealType ?? 'other'` или `grouped[type] ?? grouped.other` — защитные фолбэки на крайний случай.

Это шаблон для любого расширения схемы хранилища — следуй ему.

### Retry для async действий
1. Расширь сущность статусом `'pending' | 'sent' | 'failed'`.
2. Создавай сущность сразу со статусом `pending` (UI показывает спиннер).
3. На `doneData` — `sent`.
4. На `failData` / `fail` (с params) — `failed` + ошибка в `$error`.
5. Отдельное событие `retryPressed(id)`: находит сущность, ставит pending, перезапускает effect.

Это шаблон для любых async-операций с возможностью повтора.

### Защита от undefined в Effector
- При создании любого derived store сразу задавай себе вопрос: «может ли значение быть undefined?». Если да — `{ skipVoid: false }`.
- При мутации store в `sample` — `fn` всегда должен возвращать значение нужного типа, не undefined.
- При фильтрации (`filter`) — type guards для сужения типа: `filter: (x): x is Foo => x !== null`.
