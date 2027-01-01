import { describe, expect, it } from 'vitest';
import {
  checkAnswer,
  generateQuestions,
  splitAyahIntoChunks,
} from '../game-engine';
import juz30Raw from '../../data/juz30.json';
import type { SurahData } from '../../types/app';

const juz30 = juz30Raw as Record<string, SurahData>;
const sampleSurahs: SurahData[] = [
  juz30['108'],
  juz30['112'],
  juz30['113'],
  juz30['114'],
];

const deterministicRng = () => {
  let seed = 42;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
};

describe('Murajaah game engine (3 modes)', () => {
  it('generates Sambung Ayat questions with unique options and exact next ayah answer', () => {
    const qs = generateQuestions({
      mode: 'sambung',
      surahs: sampleSurahs,
      count: 6,
      rng: deterministicRng(),
    });
    expect(qs).toHaveLength(6);
    for (const q of qs) {
      expect(q.mode).toBe('sambung');
      expect(q.options).toBeDefined();
      const labels = q.options!.map((o) => o.label);
      expect(new Set(labels).size).toBe(labels.length);
      expect(labels.filter((l) => l === q.correctAnswer)).toHaveLength(1);

      const surah = sampleSurahs.find((s) => s.number === q.surahNumber)!;
      const nextAyah = surah.ayahs.find((a) => a.numberInSurah === q.ayahNumber + 1)!;
      expect(q.correctAnswer).toBe(nextAyah.text);
      expect(checkAnswer(q, q.correctAnswer)).toBe(true);
      expect(checkAnswer(q, 'jawaban salah')).toBe(false);
    }
  });

  it('splits ayahs into readable chunks and evaluates ordered Susun Potongan Ayat answers', () => {
    const chunks = splitAyahIntoChunks(juz30['114'].ayahs[3].text);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    expect(chunks.length).toBeLessThanOrEqual(6);

    const qs = generateQuestions({
      mode: 'susun',
      surahs: sampleSurahs,
      count: 5,
      rng: deterministicRng(),
    });
    expect(qs).toHaveLength(5);
    for (const q of qs) {
      expect(q.chunks!.length).toBeGreaterThanOrEqual(2);
      expect(q.correctChunks!.length).toBe(q.chunks!.length);
      expect(checkAnswer(q, q.correctChunks!)).toBe(true);
      expect(checkAnswer(q, [...q.correctChunks!].reverse())).toBe(false);
    }
  });

  it('generates Tebak Surat questions with 4 unique surah choices even from a single surah', () => {
    const qs = generateQuestions({
      mode: 'tebak_surat',
      surahs: [juz30['112']],
      count: 4,
      rng: deterministicRng(),
    });
    expect(qs).toHaveLength(4);
    for (const q of qs) {
      expect(q.correctAnswer).toBe('Al-Ikhlas');
      expect(q.options).toHaveLength(4);
      const labels = q.options!.map((o) => o.label);
      expect(new Set(labels).size).toBe(4);
      expect(labels).toContain('Al-Ikhlas');
    }
  });

  it('handles very short single surah (Al-Kausar, 3 ayahs) gracefully without crashing or looping', () => {
    const qs = generateQuestions({
      mode: 'sambung',
      surahs: [juz30['108']],
      count: 10,
      rng: deterministicRng(),
    });
    // Only 2 prompt->next pairs exist in a 3-ayah surah
    expect(qs).toHaveLength(2);
    for (const q of qs) {
      expect(q.options!.length).toBeGreaterThanOrEqual(2);
    }
  });
});
