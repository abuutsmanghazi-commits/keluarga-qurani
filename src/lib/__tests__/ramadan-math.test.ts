import { describe, expect, it } from 'vitest';
import {
  buildFamilyTodaySummary,
  calculateKhatamPlan,
  calculateMemberStreak,
  clampRamadanDay,
  getCompletedJuzCount,
  getDailyCompletionPercent,
} from '../ramadan-math';
import type { DailyMutabaah, FamilyMember } from '../../types/app';

function makeDay(day: number, overrides: Partial<DailyMutabaah> = {}): DailyMutabaah {
  return {
    day,
    checklist: {
      puasa: true,
      subuh: true,
      dzuhur: true,
      ashar: true,
      maghrib: true,
      isya: true,
      tarawih: true,
      tilawah: true,
      dzikir: false,
      sedekah: false,
    },
    khatamPrayers: {
      subuh: true,
      dzuhur: true,
      ashar: true,
      maghrib: true,
      isya: true,
    },
    pagesRead: 20,
    updatedAt: '2027-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('Ramadan math and family summary calculations', () => {
  it('clamps Ramadan day safely to 1..30', () => {
    expect(clampRamadanDay(0)).toBe(1);
    expect(clampRamadanDay(-5)).toBe(1);
    expect(clampRamadanDay(15)).toBe(15);
    expect(clampRamadanDay(35)).toBe(30);
  });

  it('splits Khatam targets across 30 days and 5 daily prayers', () => {
    expect(calculateKhatamPlan(1)).toEqual({
      totalPages: 604,
      pagesPerDay: 20,
      pagesPerPrayer: 4,
    });
    expect(calculateKhatamPlan(2)).toEqual({
      totalPages: 1208,
      pagesPerDay: 40,
      pagesPerPrayer: 8,
    });
    expect(calculateKhatamPlan(1, 10)).toEqual({
      totalPages: 300,
      pagesPerDay: 10,
      pagesPerPrayer: 2,
    });
  });

  it('computes consecutive daily streaks up to current Ramadan day', () => {
    const byDay: Record<number, DailyMutabaah> = {
      3: makeDay(3),
      4: makeDay(4),
      5: makeDay(5),
    };
    expect(calculateMemberStreak(byDay, 5)).toBe(3);
    // If today (6) is not yet logged, streak ending yesterday (5) is still alive
    expect(calculateMemberStreak(byDay, 6)).toBe(3);
    // If day 7 has a gap (6 missing), streak resets to 0
    expect(calculateMemberStreak(byDay, 7)).toBe(0);
  });

  it('calculates completion percentage, completed juz count, and family summary', () => {
    const day5 = makeDay(5);
    expect(getDailyCompletionPercent(day5)).toBe(80);
    expect(getDailyCompletionPercent(undefined)).toBe(0);

    const member: FamilyMember = {
      id: 'm1',
      name: 'Ayah',
      role: 'ayah',
      avatarColor: '#145346',
      khatamTarget: 1,
      mutabaahByDay: {
        1: makeDay(1, { pagesRead: 20 }),
        2: makeDay(2, { pagesRead: 20 }),
        5: day5,
      },
      murajaahLogs: [],
      gameHistory: [],
    };

    expect(getCompletedJuzCount(member)).toBe(3);

    // 2x Khatam target should allow completed juz count up to 60 (not capped at 30)
    const twoXMember: FamilyMember = {
      ...member,
      khatamTarget: 2,
      mutabaahByDay: {
        1: makeDay(1, { pagesRead: 700 }),
      },
    };
    expect(getCompletedJuzCount(twoXMember)).toBe(35);

    const summary = buildFamilyTodaySummary([member], 5);
    expect(summary).toHaveLength(1);
    expect(summary[0].memberName).toBe('Ayah');
    expect(summary[0].checklistPercent).toBe(80);
    expect(summary[0].pagesToday).toBe(20);
  });
});
