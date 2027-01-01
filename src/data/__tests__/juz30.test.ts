import { describe, expect, it } from 'vitest';
import { SURAH_META, getSurahsByJuz } from '../surah-meta';
import juz30Raw from '../juz30.json';
import type { SurahData } from '../../types/app';

const juz30 = juz30Raw as Record<string, SurahData>;

describe('Quran metadata and verified Juz 30 bundle', () => {
  it('lists all 114 surahs totaling 6236 ayahs', () => {
    expect(SURAH_META).toHaveLength(114);
    const totalAyahs = SURAH_META.reduce((sum, s) => sum + s.ayahCount, 0);
    expect(totalAyahs).toBe(6236);
  });

  it('maps every Juz 1..30 to at least one surah', () => {
    for (let juz = 1; juz <= 30; juz++) {
      expect(getSurahsByJuz(juz).length).toBeGreaterThan(0);
    }
  });

  it('bundles verified Uthmani text for Al-Fatihah and all Juz 30 surahs (78..114)', () => {
    const expectedNumbers = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
    for (const num of expectedNumbers) {
      const entry = juz30[String(num)];
      const meta = SURAH_META.find((s) => s.number === num);
      expect(entry, `Missing bundled surah ${num}`).toBeDefined();
      expect(meta).toBeDefined();
      expect(entry.ayahs).toHaveLength(meta!.ayahCount);
      for (const ayah of entry.ayahs) {
        expect(ayah.text.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
