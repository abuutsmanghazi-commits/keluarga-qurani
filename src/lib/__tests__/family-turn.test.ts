import { describe, expect, it } from 'vitest';
import {
  buildTurnSchedule,
  summarizeFamilyResults,
} from '../family-turn';
import type { FamilyMember } from '../../types/app';

const PLAYERS: Pick<FamilyMember, 'id' | 'name' | 'avatarColor'>[] = [
  { id: 'm1', name: 'Ayah', avatarColor: '#145346' },
  { id: 'm2', name: 'Ibu', avatarColor: '#B8862B' },
  { id: 'm3', name: 'Kakak', avatarColor: '#1B7A56' },
];

describe('family turn-based pass-and-play engine', () => {
  it('alternates turns evenly across all selected family members', () => {
    const schedule = buildTurnSchedule(PLAYERS, 2);
    expect(schedule).toHaveLength(6);
    expect(schedule.map((p) => p.id)).toEqual([
      'm1',
      'm2',
      'm3',
      'm1',
      'm2',
      'm3',
    ]);
  });

  it('returns empty schedule when players or rounds are zero', () => {
    expect(buildTurnSchedule([], 3)).toEqual([]);
    expect(buildTurnSchedule(PLAYERS, 0)).toEqual([]);
  });

  it('tallies per-member scores, missed surahs, and overall family total', () => {
    const outcomes = [
      { playerId: 'm1', isCorrect: true, surahNumber: 112 },
      { playerId: 'm2', isCorrect: false, surahNumber: 113 },
      { playerId: 'm3', isCorrect: true, surahNumber: 114 },
      { playerId: 'm1', isCorrect: true, surahNumber: 108 },
      { playerId: 'm2', isCorrect: true, surahNumber: 110 },
      { playerId: 'm3', isCorrect: false, surahNumber: 111 },
    ];

    const summary = summarizeFamilyResults(PLAYERS, outcomes);
    expect(summary.totalCorrect).toBe(4);
    expect(summary.totalQuestions).toBe(6);
    expect(summary.accuracyPercent).toBe(67);
    expect(summary.perPlayer).toHaveLength(3);

    const ayah = summary.perPlayer.find((p) => p.playerId === 'm1')!;
    const ibu = summary.perPlayer.find((p) => p.playerId === 'm2')!;
    const kakak = summary.perPlayer.find((p) => p.playerId === 'm3')!;

    expect(ayah.score).toBe(2);
    expect(ayah.total).toBe(2);
    expect(ayah.missedSurahNumbers).toEqual([]);

    expect(ibu.score).toBe(1);
    expect(ibu.total).toBe(2);
    expect(ibu.missedSurahNumbers).toEqual([113]);

    expect(kakak.score).toBe(1);
    expect(kakak.total).toBe(2);
    expect(kakak.missedSurahNumbers).toEqual([111]);
  });
});
