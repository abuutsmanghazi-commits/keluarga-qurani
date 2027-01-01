import { SURAH_META, getSurahMeta } from '../data/surah-meta';
import type { GameMode, GameOption, GameQuestion, SurahData } from '../types/app';

function canonicalSurahName(surah: SurahData): string {
  return getSurahMeta(surah.number)?.nameLatin ?? surah.nameLatin;
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function splitAyahIntoChunks(arabicText: string): string[] {
  const words = arabicText.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return words;
  }
  if (words.length <= 4) {
    return words;
  }

  // Group into 4-6 readable chunks for comfortable tapping on mobile
  const targetChunks = words.length <= 8 ? 4 : words.length <= 14 ? 5 : 6;
  const baseSize = Math.floor(words.length / targetChunks);
  const remainder = words.length % targetChunks;

  const chunks: string[] = [];
  let cursor = 0;
  for (let i = 0; i < targetChunks; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    if (size > 0) {
      chunks.push(words.slice(cursor, cursor + size).join(' '));
      cursor += size;
    }
  }
  return chunks;
}

function buildSambungQuestions(
  surahs: SurahData[],
  count: number,
  rng: () => number
): GameQuestion[] {
  interface Pair {
    surah: SurahData;
    promptIndex: number;
  }

  const pairs: Pair[] = [];
  const allAyahTexts: string[] = [];

  for (const surah of surahs) {
    for (let i = 0; i < surah.ayahs.length; i++) {
      allAyahTexts.push(surah.ayahs[i].text);
      if (i < surah.ayahs.length - 1) {
        pairs.push({ surah, promptIndex: i });
      }
    }
  }

  const selectedPairs = shuffle(pairs, rng).slice(0, count);
  const uniquePool = Array.from(new Set(allAyahTexts));

  return selectedPairs.map((pair, idx) => {
    const promptAyah = pair.surah.ayahs[pair.promptIndex];
    const nextAyah = pair.surah.ayahs[pair.promptIndex + 1];

    // Prefer distractors from same surah first, then rest of selected scope
    const sameSurahCandidates = pair.surah.ayahs
      .map((a) => a.text)
      .filter((t) => t !== nextAyah.text && t !== promptAyah.text);

    const otherCandidates = uniquePool.filter(
      (t) =>
        t !== nextAyah.text &&
        t !== promptAyah.text &&
        !sameSurahCandidates.includes(t)
    );

    const distractors: string[] = [];
    for (const candidate of [
      ...shuffle(Array.from(new Set(sameSurahCandidates)), rng),
      ...shuffle(otherCandidates, rng),
    ]) {
      if (distractors.length >= 3) break;
      if (!distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }

    // If very short 3-ayah single surah, allow promptAyah only if fewer than 2 total options
    if (distractors.length === 0 && promptAyah.text !== nextAyah.text) {
      distractors.push(promptAyah.text);
    }

    const optionLabels = shuffle([nextAyah.text, ...distractors], rng);
    const options: GameOption[] = optionLabels.map((label, optIdx) => ({
      id: `opt_${idx}_${optIdx}`,
      label,
      isArabic: true,
    }));

    const surahName = canonicalSurahName(pair.surah);
    return {
      id: `q_sambung_${pair.surah.number}_${promptAyah.numberInSurah}_${idx}`,
      mode: 'sambung',
      surahNumber: pair.surah.number,
      surahName,
      ayahNumber: promptAyah.numberInSurah,
      promptArabic: promptAyah.text,
      promptHint: `QS. ${surahName}: ${promptAyah.numberInSurah} — Pilih ayat lanjutannya`,
      options,
      correctAnswer: nextAyah.text,
    };
  });
}

function buildSusunQuestions(
  surahs: SurahData[],
  count: number,
  rng: () => number
): GameQuestion[] {
  const candidates: Array<{ surah: SurahData; ayahNumber: number; text: string; chunks: string[] }> = [];

  for (const surah of surahs) {
    for (const ayah of surah.ayahs) {
      const chunks = splitAyahIntoChunks(ayah.text);
      if (chunks.length >= 2) {
        candidates.push({
          surah,
          ayahNumber: ayah.numberInSurah,
          text: ayah.text,
          chunks,
        });
      }
    }
  }

  const selected = shuffle(candidates, rng).slice(0, count);

  return selected.map((item, idx) => {
    let scrambled = shuffle(item.chunks, rng);
    // Ensure scrambled differs from correct order when possible
    if (
      item.chunks.length > 1 &&
      scrambled.every((c, i) => c === item.chunks[i])
    ) {
      scrambled = [...item.chunks.slice(1), item.chunks[0]];
    }

    const surahName = canonicalSurahName(item.surah);
    return {
      id: `q_susun_${item.surah.number}_${item.ayahNumber}_${idx}`,
      mode: 'susun',
      surahNumber: item.surah.number,
      surahName,
      ayahNumber: item.ayahNumber,
      promptArabic: item.text,
      promptHint: `Susun potongan QS. ${surahName} ayat ${item.ayahNumber}`,
      correctAnswer: item.chunks.join(' '),
      chunks: scrambled,
      correctChunks: item.chunks,
    };
  });
}

function buildTebakSuratQuestions(
  surahs: SurahData[],
  count: number,
  rng: () => number
): GameQuestion[] {
  const candidates: Array<{ surah: SurahData; ayahNumber: number; text: string }> = [];
  for (const surah of surahs) {
    for (const ayah of surah.ayahs) {
      candidates.push({
        surah,
        ayahNumber: ayah.numberInSurah,
        text: ayah.text,
      });
    }
  }

  const selected = shuffle(candidates, rng).slice(0, count);
  const scopeNames = Array.from(new Set(surahs.map((s) => canonicalSurahName(s))));

  return selected.map((item, idx) => {
    const surahName = canonicalSurahName(item.surah);
    const distractors: string[] = [];

    // First prefer other surahs in the selected scope
    for (const name of shuffle(
      scopeNames.filter((n) => n !== surahName),
      rng
    )) {
      if (distractors.length >= 3) break;
      distractors.push(name);
    }

    // Fill remaining choices with nearby surahs from SURAH_META
    if (distractors.length < 3) {
      const nearby = SURAH_META.filter(
        (m) =>
          m.nameLatin !== surahName &&
          !distractors.includes(m.nameLatin)
      ).sort(
        (a, b) =>
          Math.abs(a.number - item.surah.number) -
          Math.abs(b.number - item.surah.number)
      );

      for (const m of nearby.slice(0, 12)) {
        if (distractors.length >= 3) break;
        distractors.push(m.nameLatin);
      }
    }

    const optionLabels = shuffle([surahName, ...distractors], rng);
    const options: GameOption[] = optionLabels.map((label, optIdx) => ({
      id: `opt_surah_${idx}_${optIdx}`,
      label,
      isArabic: false,
    }));

    return {
      id: `q_tebak_${item.surah.number}_${item.ayahNumber}_${idx}`,
      mode: 'tebak_surat',
      surahNumber: item.surah.number,
      surahName,
      ayahNumber: item.ayahNumber,
      promptArabic: item.text,
      promptHint: 'Potongan ayat di atas berasal dari surat apa?',
      options,
      correctAnswer: surahName,
    };
  });
}

export function generateQuestions(params: {
  mode: GameMode;
  surahs: SurahData[];
  count: number;
  rng?: () => number;
}): GameQuestion[] {
  const { mode, surahs, count, rng = Math.random } = params;
  if (!surahs.length || count <= 0) return [];

  if (mode === 'sambung') {
    return buildSambungQuestions(surahs, count, rng);
  }
  if (mode === 'susun') {
    return buildSusunQuestions(surahs, count, rng);
  }
  return buildTebakSuratQuestions(surahs, count, rng);
}

export function checkAnswer(
  question: GameQuestion,
  answer: string | string[]
): boolean {
  if (question.mode === 'susun') {
    if (!Array.isArray(answer) || !question.correctChunks) return false;
    if (answer.length !== question.correctChunks.length) return false;
    return answer.every((chunk, i) => chunk === question.correctChunks![i]);
  }
  return typeof answer === 'string' && answer === question.correctAnswer;
}
