export type CalendarSystem = 'hijri' | 'masehi';

export interface MonthOption {
  index: number; // 1..12
  name: string;
  days: number;
}

export const HIJRI_MONTHS: MonthOption[] = [
  { index: 1, name: 'Muharram', days: 30 },
  { index: 2, name: 'Safar', days: 29 },
  { index: 3, name: 'Rabiul Awal', days: 30 },
  { index: 4, name: 'Rabiul Akhir', days: 29 },
  { index: 5, name: 'Jumadil Awal', days: 30 },
  { index: 6, name: 'Jumadil Akhir', days: 29 },
  { index: 7, name: 'Rajab', days: 30 },
  { index: 8, name: "Sya'ban", days: 29 },
  { index: 9, name: 'Ramadan', days: 30 },
  { index: 10, name: 'Syawal', days: 29 },
  { index: 11, name: "Dzulqa'dah", days: 30 },
  { index: 12, name: 'Dzulhijjah', days: 30 },
];

export const MASEHI_MONTHS: MonthOption[] = [
  { index: 1, name: 'Januari', days: 31 },
  { index: 2, name: 'Februari', days: 28 },
  { index: 3, name: 'Maret', days: 31 },
  { index: 4, name: 'April', days: 30 },
  { index: 5, name: 'Mei', days: 31 },
  { index: 6, name: 'Juni', days: 30 },
  { index: 7, name: 'Juli', days: 31 },
  { index: 8, name: 'Agustus', days: 31 },
  { index: 9, name: 'September', days: 30 },
  { index: 10, name: 'Oktober', days: 31 },
  { index: 11, name: 'November', days: 30 },
  { index: 12, name: 'Desember', days: 31 },
];

export const DEFAULT_HIJRI_YEAR = 1448;
export const DEFAULT_MASEHI_YEAR = new Date().getFullYear();

export function getMonthsForSystem(system: CalendarSystem): MonthOption[] {
  return system === 'masehi' ? MASEHI_MONTHS : HIJRI_MONTHS;
}

export function getMonthInfo(
  system: CalendarSystem,
  monthIndex: number,
  year?: number
): MonthOption {
  const list = getMonthsForSystem(system);
  const clamped = Math.max(1, Math.min(12, Math.round(monthIndex) || 1));
  const base = list[clamped - 1] ?? list[0];
  if (system === 'masehi' && clamped === 2 && year) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return { ...base, days: isLeap ? 29 : 28 };
  }
  return base;
}

export function getDaysInMonth(
  system: CalendarSystem,
  monthIndex: number,
  year?: number
): number {
  return getMonthInfo(system, monthIndex, year).days;
}

export function buildMonthKey(
  system: CalendarSystem,
  monthIndex: number,
  year: number
): string {
  const m = Math.max(1, Math.min(12, Math.round(monthIndex) || 1));
  return `${system}-${year}-${String(m).padStart(2, '0')}`;
}

export function formatMonthLabel(
  system: CalendarSystem,
  monthIndex: number,
  year: number
): string {
  const info = getMonthInfo(system, monthIndex, year);
  return system === 'hijri'
    ? `${info.name} ${year} H`
    : `${info.name} ${year}`;
}

export function isRamadanMonth(
  system: CalendarSystem,
  monthIndex: number
): boolean {
  return system === 'hijri' && monthIndex === 9;
}

export function clampDayForMonth(
  day: number,
  system: CalendarSystem,
  monthIndex: number,
  year?: number
): number {
  if (!Number.isFinite(day)) return 1;
  const maxDays = getDaysInMonth(system, monthIndex, year);
  return Math.max(1, Math.min(maxDays, Math.round(day)));
}

export interface ComputedDateRange {
  startDay: number;
  startMonth: number;
  startYear: number;
  endDay: number;
  endMonth: number;
  endYear: number;
  startLabel: string;
  endLabel: string;
}

export function computeDateRange(
  system: CalendarSystem,
  startYear: number,
  startMonth: number,
  startDay: number,
  totalDays: number
): ComputedDateRange {
  const safeStartMonth = Math.max(1, Math.min(12, Math.round(startMonth) || 1));
  const safeStartDay = clampDayForMonth(
    startDay,
    system,
    safeStartMonth,
    startYear
  );
  const safeTotal = Math.max(1, Math.min(365, Math.round(totalDays) || 1));

  let curYear = startYear;
  let curMonth = safeStartMonth;
  let curDay = safeStartDay;
  let remaining = safeTotal - 1;

  while (remaining > 0) {
    const dim = getDaysInMonth(system, curMonth, curYear);
    const spaceInMonth = dim - curDay;
    if (remaining <= spaceInMonth) {
      curDay += remaining;
      remaining = 0;
    } else {
      remaining -= spaceInMonth + 1;
      curDay = 1;
      curMonth += 1;
      if (curMonth > 12) {
        curMonth = 1;
        curYear += 1;
      }
    }
  }

  const startMonthInfo = getMonthInfo(system, safeStartMonth, startYear);
  const endMonthInfo = getMonthInfo(system, curMonth, curYear);
  const suffix = system === 'hijri' ? ' H' : '';

  return {
    startDay: safeStartDay,
    startMonth: safeStartMonth,
    startYear,
    endDay: curDay,
    endMonth: curMonth,
    endYear: curYear,
    startLabel: `${safeStartDay} ${startMonthInfo.name} ${startYear}${suffix}`,
    endLabel: `${curDay} ${endMonthInfo.name} ${curYear}${suffix}`,
  };
}
