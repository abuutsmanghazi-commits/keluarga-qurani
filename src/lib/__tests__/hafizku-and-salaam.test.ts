import { describe, expect, it } from 'vitest';
import juz30Raw from '../../data/juz30.json';
import { HIJAIYAH_LETTERS } from '../../data/hijaiyah';
import { ADAB_LESSONS, ADAB_QUIZ } from '../../data/adab-quran';
import { RAMADAN_DUAS } from '../../data/ramadan-duas';
import { checkAnswer, generateQuestions } from '../game-engine';
import { getSalaamPrayerPhase } from '../prayer-service';
import {
  buildRaporHafalan,
  buildWhatsAppRaporUrl,
  computeStarsEarned,
  getUnlockedStickers,
} from '../rewards';
import { createInitialState } from '../storage';
import type { PrayerTimings, SurahData } from '../../types/app';

const juz30 = juz30Raw as Record<string, SurahData>;
const sampleSurahs: SurahData[] = [juz30['112'], juz30['113'], juz30['114']];

const TIMINGS: PrayerTimings = {
  Imsak: '04:30',
  Fajr: '04:40',
  Sunrise: '05:56',
  Dhuhr: '12:00',
  Asr: '15:15',
  Maghrib: '18:04',
  Isha: '19:13',
};

describe('Hafizku 8-in-1 features, 6 games, rewards & S-Salaam prayer phases', () => {
  it('bundles 29 Hijaiyah letters, 6 Adab lessons, 5 Adab quiz items, and complete Duas & Dzikir', () => {
    expect(HIJAIYAH_LETTERS).toHaveLength(29);
    expect(ADAB_LESSONS).toHaveLength(6);
    expect(ADAB_QUIZ).toHaveLength(5);
    expect(RAMADAN_DUAS.length).toBeGreaterThanOrEqual(30);
  });

  it('generates Lengkapi Kata, Tebak Arti (with verified Indonesian translations), and Tebak Tahsin games', () => {
    const kataQs = generateQuestions({
      mode: 'lengkapi_kata',
      surahs: sampleSurahs,
      count: 4,
      ageMode: 'mutqin',
    });
    expect(kataQs).toHaveLength(4);
    for (const q of kataQs) {
      expect(q.promptArabic).toContain('........');
      expect(q.options!.length).toBeGreaterThanOrEqual(4);
      expect(checkAnswer(q, q.correctAnswer)).toBe(true);
    }

    const artiQs = generateQuestions({
      mode: 'tebak_arti',
      surahs: sampleSurahs,
      count: 4,
      ageMode: 'bintang_kecil',
    });
    expect(artiQs).toHaveLength(4);
    for (const q of artiQs) {
      expect(q.options).toHaveLength(3); // Bintang Kecil age mode = 3 choices
      expect(q.correctAnswer.length).toBeGreaterThan(3);
      expect(checkAnswer(q, q.correctAnswer)).toBe(true);
    }

    const tahsinQs = generateQuestions({
      mode: 'tebak_tahsin',
      surahs: [],
      count: 5,
      ageMode: 'penjelajah',
    });
    expect(tahsinQs).toHaveLength(5);
    for (const q of tahsinQs) {
      expect(q.options).toHaveLength(4);
      expect(q.explanation).toBeTruthy();
      expect(checkAnswer(q, q.correctAnswer)).toBe(true);
    }
  });

  it('detects all 5 S-Salaam sky phases accurately across the day', () => {
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 5, 10, 0)).phase).toBe('subuh');
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 13, 0, 0)).phase).toBe('dzuhur');
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 16, 0, 0)).phase).toBe('ashar');
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 18, 30, 0)).phase).toBe('maghrib');
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 21, 0, 0)).phase).toBe('isya');
    expect(getSalaamPrayerPhase(TIMINGS, new Date(2027, 2, 1, 5, 10, 0)).countdownSpaced).toMatch(
      /^\d{2} : \d{2} : \d{2}$/
    );
  });

  it('computes 1-3 stars, stickers, 3-tier Rapor Hafalan, and WhatsApp share URL', () => {
    expect(computeStarsEarned(5, 5)).toBe(3);
    expect(computeStarsEarned(3, 5)).toBe(2);
    expect(computeStarsEarned(1, 5)).toBe(1);
    expect(computeStarsEarned(0, 5)).toBe(0);

    const state = createInitialState();
    const member = {
      ...state.members[0],
      stars: 12,
      learnedHijaiyah: ['alif', 'ba', 'ta', 'tsa', 'jim'],
      adabCompleted: true,
      gameHistory: [
        {
          id: 'g1',
          mode: 'sambung' as const,
          scopeLabel: 'Juz 30',
          score: 9,
          total: 10,
          starsEarned: 3,
          ramadanDay: 5,
          missedSurahNumbers: [],
          playedAt: '2027-01-01T00:00:00.000Z',
        },
      ],
    };

    const stickers = getUnlockedStickers(member);
    expect(stickers.filter((s) => s.unlocked).length).toBeGreaterThanOrEqual(4);

    const rapor = buildRaporHafalan(member, 5);
    expect(rapor.level).toBe('mutqin');
    expect(rapor.averageAccuracy).toBe(90);

    const waUrl = buildWhatsAppRaporUrl(rapor, 5);
    expect(waUrl).toContain('https://wa.me/?text=');
    expect(decodeURIComponent(waUrl)).toContain('Mutqin');
  });
});
