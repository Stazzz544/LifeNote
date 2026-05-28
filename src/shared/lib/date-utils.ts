export type DayKey = string;

const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

const pad2 = (n: number): string => (n < 10 ? `0${n}` : String(n));

export const toDayKey = (date: Date): DayKey =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const todayKey = (): DayKey => toDayKey(new Date());

export const parseDayKey = (key: DayKey): Date => {
  const [y, m, d] = key.split('-').map((n) => parseInt(n, 10));
  return new Date(y, m - 1, d);
};

export const formatHumanDate = (key: DayKey): string => {
  const date = parseDayKey(key);
  const weekday = WEEKDAYS[date.getDay()];
  return `${weekday}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatShortDate = (key: DayKey): string => {
  const date = parseDayKey(key);
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}`;
};

export const getLastNDays = (n: number, from: Date = new Date()): DayKey[] => {
  const result: DayKey[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(from);
    d.setDate(d.getDate() - i);
    result.push(toDayKey(d));
  }
  return result;
};

export type GridCell = {
  key: DayKey;
  day: number;
  inMonth: boolean;
};

// Возвращает 42 ячейки (6 недель × 7 дней), неделя начинается с понедельника
export const getMonthGrid = (year: number, month: number): GridCell[] => {
  const first = new Date(year, month, 1);
  // понедельник = 0, воскресенье = 6
  const dayOfWeek = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - dayOfWeek);

  const cells: GridCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({
      key: toDayKey(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
    });
  }
  return cells;
};

export const formatMonthYear = (year: number, month: number): string => {
  const date = new Date(year, month, 1);
  const m = MONTHS[date.getMonth()];
  return `${m.charAt(0).toUpperCase() + m.slice(1)} ${date.getFullYear()}`;
};

const WEEKDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export const weekdayShort = (key: DayKey): string => {
  const date = parseDayKey(key);
  return WEEKDAYS_SHORT[date.getDay()];
};
