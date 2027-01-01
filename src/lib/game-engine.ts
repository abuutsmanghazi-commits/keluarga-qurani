import { SURAH_META, getSurahMeta } from '../data/surah-meta';
import { TAHSIN_QUESTION_BANK } from '../data/tahsin-quiz';
import type {
  AgeMode,
  GameMode,
  GameOption,
  GameQuestion,
  SurahData,
} from '../types/app';
import { getAgeModeConfig } from './rewards';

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
  optionCount: number,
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
  const neededDistractors = Math.max(1, optionCount - 1);

  return selectedPairs.map((pair, idx) => {
    const promptAyah = pair.surah.ayahs[pair.promptIndex];
    const nextAyah = pair.surah.ayahs[pair.promptIndex + 1];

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
      if (distractors.length >= neededDistractors) break;
      if (!distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }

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

function buildLengkapiKataQuestions(
  surahs: SurahData[],
  count: number,
  blankOptionCount: number,
  rng: () => number
): GameQuestion[] {
  const wordPool: string[] = [];
  const candidates: Array<{
    surah: SurahData;
    ayahNumber: number;
    words: string[];
  }> = [];

  for (const surah of surahs) {
    for (const ayah of surah.ayahs) {
      const words = ayah.text.trim().split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (w.length >= 2) wordPool.push(w);
      }
      if (words.length >= 3) {
        candidates.push({ surah, ayahNumber: ayah.numberInSurah, words });
      }
    }
  }

  const uniqueWordPool = Array.from(new Set(wordPool));
  const selected = shuffle(candidates, rng).slice(0, count);
  const neededDistractors = Math.max(3, blankOptionCount - 1);

  return selected.map((item, idx) => {
    const blankIndex = Math.floor(rng() * item.words.length);
    const missingWord = item.words[blankIndex];
    const maskedAyah = item.words
      .map((w, i) => (i === blankIndex ? '........' : w))
      .join(' ');

    const distractors = shuffle(
      uniqueWordPool.filter((w) => w !== missingWord),
      rng
    ).slice(0, neededDistractors);

    const optionLabels = shuffle([missingWord, ...distractors], rng);
    const options: GameOption[] = optionLabels.map((label, optIdx) => ({
      id: `opt_kata_${idx}_${optIdx}`,
      label,
      isArabic: true,
    }));

    const surahName = canonicalSurahName(item.surah);
    return {
      id: `q_kata_${item.surah.number}_${item.ayahNumber}_${idx}`,
      mode: 'lengkapi_kata',
      surahNumber: item.surah.number,
      surahName,
      ayahNumber: item.ayahNumber,
      promptArabic: maskedAyah,
      promptHint: `Lengkapi kata yang hilang pada QS. ${surahName}: ${item.ayahNumber}`,
      options,
      correctAnswer: missingWord,
      explanation: item.words.join(' '),
    };
  });
}

function buildSusunQuestions(
  surahs: SurahData[],
  count: number,
  rng: () => number
): GameQuestion[] {
  const candidates: Array<{
    surah: SurahData;
    ayahNumber: number;
    text: string;
    chunks: string[];
  }> = [];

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
  optionCount: number,
  rng: () => number
): GameQuestion[] {
  const candidates: Array<{
    surah: SurahData;
    ayahNumber: number;
    text: string;
  }> = [];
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
  const neededDistractors = Math.max(2, optionCount - 1);

  return selected.map((item, idx) => {
    const surahName = canonicalSurahName(item.surah);
    const distractors: string[] = [];

    for (const name of shuffle(
      scopeNames.filter((n) => n !== surahName),
      rng
    )) {
      if (distractors.length >= neededDistractors) break;
      distractors.push(name);
    }

    if (distractors.length < neededDistractors) {
      const nearby = SURAH_META.filter(
        (m) => m.nameLatin !== surahName && !distractors.includes(m.nameLatin)
      ).sort(
        (a, b) =>
          Math.abs(a.number - item.surah.number) -
          Math.abs(b.number - item.surah.number)
      );

      for (const m of nearby.slice(0, 12)) {
        if (distractors.length >= neededDistractors) break;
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

function buildTebakArtiQuestions(
  surahs: SurahData[],
  count: number,
  optionCount: number,
  rng: () => number
): GameQuestion[] {
  const candidates: Array<{
    surah: SurahData;
    ayahNumber: number;
    text: string;
    translation: string;
  }> = [];

  for (const surah of surahs) {
    for (const ayah of surah.ayahs) {
      if (ayah.translationId && ayah.translationId.trim().length > 0) {
        candidates.push({
          surah,
          ayahNumber: ayah.numberInSurah,
          text: ayah.text,
          translation: ayah.translationId.trim(),
        });
      }
    }
  }

  const allTranslations = Array.from(
    new Set(candidates.map((c) => c.translation))
  );
  const selected = shuffle(candidates, rng).slice(0, count);
  const neededDistractors = Math.max(2, optionCount - 1);

  return selected.map((item, idx) => {
    const distractors = shuffle(
      allTranslations.filter((t) => t !== item.translation),
      rng
    ).slice(0, neededDistractors);

    const optionLabels = shuffle([item.translation, ...distractors], rng);
    const options: GameOption[] = optionLabels.map((label, optIdx) => ({
      id: `opt_arti_${idx}_${optIdx}`,
      label,
      isArabic: false,
    }));

    const surahName = canonicalSurahName(item.surah);
    return {
      id: `q_arti_${item.surah.number}_${item.ayahNumber}_${idx}`,
      mode: 'tebak_arti',
      surahNumber: item.surah.number,
      surahName,
      ayahNumber: item.ayahNumber,
      promptArabic: item.text,
      promptHint: `Pilih arti yang tepat untuk QS. ${surahName}: ${item.ayahNumber}`,
      options,
      correctAnswer: item.translation,
    };
  });
}

function buildTebakTahsinQuestions(
  count: number,
  optionCount: number,
  rng: () => number
): GameQuestion[] {
  const selected = shuffle(TAHSIN_QUESTION_BANK, rng).slice(0, count);
  return selected.map((seed, idx) => {
    const wrong = shuffle(
      seed.options.filter((o) => o !== seed.correctAnswer),
      rng
    ).slice(0, Math.max(2, optionCount - 1));
    const labels = shuffle([seed.correctAnswer, ...wrong], rng);
    const options: GameOption[] = labels.map((label, optIdx) => ({
      id: `opt_tahsin_${idx}_${optIdx}`,
      label,
      isArabic: false,
    }));

    return {
      id: `q_tahsin_${seed.id}_${idx}`,
      mode: 'tebak_tahsin',
      surahNumber: 1,
      surahName: 'Tahsin & Tajwid',
      ayahNumber: 1,
      promptArabic: seed.promptArabic,
      promptHint: seed.promptHint,
      explanation: seed.explanation,
      options,
      correctAnswer: seed.correctAnswer,
    };
  });
}

function buildSusunUrutanAyatQuestions(
  surahs: SurahData[],
  count: number,
  rng: () => number
): GameQuestion[] {
  const blocks: Array<{
    surah: SurahData;
    startAyahNumber: number;
    endAyahNumber: number;
    verses: string[];
  }> = [];

  for (const surah of surahs) {
    if (surah.ayahs.length < 3) continue;
    const windowSize = surah.ayahs.length >= 4 ? 4 : 3;
    for (let i = 0; i <= surah.ayahs.length - windowSize; i += 2) {
      const slice = surah.ayahs.slice(i, i + windowSize);
      blocks.push({
        surah,
        startAyahNumber: slice[0].numberInSurah,
        endAyahNumber: slice[slice.length - 1].numberInSurah,
        verses: slice.map((a) => a.text),
      });
    }
  }

  const selected = shuffle(blocks, rng).slice(0, count);

  return selected.map((item, idx) => {
    let scrambled = shuffle(item.verses, rng);
    if (
      item.verses.length > 1 &&
      scrambled.every((v, i) => v === item.verses[i])
    ) {
      scrambled = [...item.verses.slice(1), item.verses[0]];
    }

    const surahName = canonicalSurahName(item.surah);
    return {
      id: `q_susun_ayat_${item.surah.number}_${item.startAyahNumber}_${idx}`,
      mode: 'susun_ayat',
      surahNumber: item.surah.number,
      surahName,
      ayahNumber: item.startAyahNumber,
      promptArabic: item.verses[0],
      promptHint: `Susun urutan QS. ${surahName} ayat ${item.startAyahNumber}–${item.endAyahNumber} dari awal sampai akhir`,
      correctAnswer: item.verses.join(' ۝ '),
      chunks: scrambled,
      correctChunks: item.verses,
    };
  });
}

export function generateQuestions(params: {
  mode: GameMode;
  surahs: SurahData[];
  count: number;
  ageMode?: AgeMode;
  rng?: () => number;
}): GameQuestion[] {
  const { mode, surahs, count, ageMode, rng = Math.random } = params;
  if (count <= 0) return [];
  const ageCfg = getAgeModeConfig(ageMode);

  if (mode === 'tebak_tahsin') {
    return buildTebakTahsinQuestions(count, ageCfg.optionCount, rng);
  }
  if (!surahs.length) return [];

  if (mode === 'sambung') {
    return buildSambungQuestions(surahs, count, ageCfg.optionCount, rng);
  }
  if (mode === 'lengkapi_kata') {
    return buildLengkapiKataQuestions(
      surahs,
      count,
      ageCfg.blankOptionCount,
      rng
    );
  }
  if (mode === 'susun') {
    return buildSusunQuestions(surahs, count, rng);
  }
  if (mode === 'susun_ayat') {
    return buildSusunUrutanAyatQuestions(surahs, count, rng);
  }
  if (mode === 'tebak_arti') {
    return buildTebakArtiQuestions(surahs, count, ageCfg.optionCount, rng);
  }
  return buildTebakSuratQuestions(surahs, count, ageCfg.optionCount, rng);
}

export function checkAnswer(
  question: GameQuestion,
  answer: string | string[]
): boolean {
  if (question.mode === 'susun' || question.mode === 'susun_ayat') {
    if (!Array.isArray(answer) || !question.correctChunks) return false;
    if (answer.length !== question.correctChunks.length) return false;
    return answer.every((chunk, i) => chunk === question.correctChunks![i]);
  }
  return typeof answer === 'string' && answer === question.correctAnswer;
}
