import type { DailyMutabaah, FamilyMember } from '../types/app';

const MUSHAF_PAGES = 604;
const RAMADAN_DAYS = 30;
const PAGES_PER_JUZ = 20;

export interface KhatamPlan {
  totalPages: number;
  pagesPerDay: number;
  pagesPerPrayer: number;
}

export interface FamilyTodayItem {
  memberId: string;
  memberName: string;
  role: FamilyMember['role'];
  avatarColor: string;
  checklistPercent: number;
  pagesToday: number;
  targetPagesPerDay: number;
  streak: number;
}

export function clampRamadanDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  return Math.max(1, Math.min(RAMADAN_DAYS, Math.round(day)));
}

export function calculateKhatamPlan(
  khatamTarget: number,
  customPagesPerDay?: number,
  daysInMonth: number = RAMADAN_DAYS
): KhatamPlan {
  const safeDays = Math.max(28, Math.min(31, Math.round(daysInMonth) || 30));
  if (customPagesPerDay && customPagesPerDay > 0) {
    const pagesPerDay = Math.round(customPagesPerDay);
    return {
      totalPages: pagesPerDay * safeDays,
      pagesPerDay,
      pagesPerPrayer: Math.max(1, Math.round(pagesPerDay / 5)),
    };
  }

  const safeTarget = Math.max(1, Math.round(khatamTarget) || 1);
  const totalPages = MUSHAF_PAGES * safeTarget;
  const pagesPerDay = Math.max(
    1,
    Math.round(totalPages / safeDays / 2) * 2
  );
  const pagesPerPrayer = Math.max(1, Math.round(pagesPerDay / 5));

  return {
    totalPages,
    pagesPerDay,
    pagesPerPrayer,
  };
}

export function getDailyCompletionPercent(entry: DailyMutabaah | undefined): number {
  if (!entry) return 0;
  const values = Object.values(entry.checklist);
  if (values.length === 0) return 0;
  const done = values.filter(Boolean).length;
  return Math.round((done / values.length) * 100);
}

function isDayActive(entry: DailyMutabaah | undefined): boolean {
  if (!entry) return false;
  if (entry.pagesRead > 0) return true;
  return Object.values(entry.checklist).some(Boolean);
}

export function calculateMemberStreak(
  mutabaahByDay: Record<number, DailyMutabaah>,
  currentDay: number
): number {
  const clamped = clampRamadanDay(currentDay);
  let cursor = clamped;
  if (!isDayActive(mutabaahByDay[cursor])) {
    cursor = clamped - 1;
  }
  let streak = 0;
  while (cursor >= 1 && isDayActive(mutabaahByDay[cursor])) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function getTotalPagesRead(member: FamilyMember): number {
  const fromDays = Object.values(member.mutabaahByDay).reduce(
    (sum, day) => sum + (day.pagesRead || 0),
    0
  );
  const fromCheckedPages = (member.completedPages ?? []).length;
  return Math.max(fromDays, fromCheckedPages);
}

export function getCompletedJuzCount(member: FamilyMember): number {
  const maxJuz = Math.max(30, (member.khatamTarget || 1) * 30);
  return Math.min(maxJuz, Math.floor(getTotalPagesRead(member) / PAGES_PER_JUZ));
}

export function getCurrentJuzForMember(member: FamilyMember, ramadanDay: number): number {
  const completed = getCompletedJuzCount(member);
  const juzInCurrentCycle = (completed % 30) + 1;
  return completed > 0 ? juzInCurrentCycle : clampRamadanDay(ramadanDay);
}

export function buildFamilyTodaySummary(
  members: FamilyMember[],
  ramadanDay: number
): FamilyTodayItem[] {
  const day = clampRamadanDay(ramadanDay);
  return members.map((member) => {
    const entry = member.mutabaahByDay[day];
    const plan = calculateKhatamPlan(member.khatamTarget, member.customPagesPerDay);
    return {
      memberId: member.id,
      memberName: member.name,
      role: member.role,
      avatarColor: member.avatarColor,
      checklistPercent: getDailyCompletionPercent(entry),
      pagesToday: entry?.pagesRead ?? 0,
      targetPagesPerDay: plan.pagesPerDay,
      streak: calculateMemberStreak(member.mutabaahByDay, day),
    };
  });
}
