import juz30Raw from '../data/juz30.json';
import { getSurahMeta } from '../data/surah-meta';
import type { Ayah, SurahData } from '../types/app';

const BUNDLED_SURAHS = juz30Raw as Record<string, SurahData>;
const CACHE_PREFIX = 'keluarga_qurani_surah_v1_';
const BASMALAH_REGEX = /^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u;

function cleanAyahText(surahNumber: number, ayahNumber: number, rawText: string): string {
  let text = rawText.replace(/^\uFEFF/, '').trim();
  if (surahNumber !== 1 && surahNumber !== 9 && ayahNumber === 1) {
    text = text.replace(BASMALAH_REGEX, '').trim();
  }
  return text;
}

export function isSurahAvailableOffline(surahNumber: number): boolean {
  if (BUNDLED_SURAHS[String(surahNumber)]) return true;
  try {
    return window.localStorage.getItem(`${CACHE_PREFIX}${surahNumber}`) !== null;
  } catch {
    return false;
  }
}

export function getBundledJuz30Surahs(): SurahData[] {
  return Object.values(BUNDLED_SURAHS)
    .filter((s) => s.number >= 78 && s.number <= 114)
    .sort((a, b) => a.number - b.number);
}

function readCachedSurah(surahNumber: number): SurahData | null {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${surahNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SurahData;
    if (parsed && typeof parsed.number === 'number' && Array.isArray(parsed.ayahs)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedSurah(surah: SurahData): void {
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${surah.number}`, JSON.stringify(surah));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSurah(
  surahNumber: number,
  fetchFn: typeof fetch = fetch
): Promise<{ data: SurahData; source: 'bundled' | 'cache' | 'network' }> {
  const bundled = BUNDLED_SURAHS[String(surahNumber)];
  if (bundled) {
    const meta = getSurahMeta(surahNumber);
    return {
      data: {
        ...bundled,
        nameLatin: meta?.nameLatin ?? bundled.nameLatin,
      },
      source: 'bundled',
    };
  }

  const cached = readCachedSurah(surahNumber);
  if (cached) {
    return { data: cached, source: 'cache' };
  }

  const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`;
  const res = await fetchFn(url);
  if (!res.ok) {
    throw new Error(`Gagal memuat surat ${surahNumber} (HTTP ${res.status})`);
  }

  const payload = (await res.json()) as {
    code: number;
    data?: {
      number: number;
      englishName: string;
      name: string;
      ayahs: Array<{ numberInSurah: number; text: string }>;
    };
  };

  if (payload.code !== 200 || !payload.data || !Array.isArray(payload.data.ayahs)) {
    throw new Error(`Data surat ${surahNumber} tidak sesuai`);
  }

  const meta = getSurahMeta(surahNumber);
  const ayahs: Ayah[] = payload.data.ayahs.map((a) => ({
    numberInSurah: a.numberInSurah,
    text: cleanAyahText(surahNumber, a.numberInSurah, a.text),
  }));

  const surah: SurahData = {
    number: surahNumber,
    nameLatin: meta?.nameLatin ?? payload.data.englishName,
    nameArabic: meta?.nameArabic ?? payload.data.name,
    ayahs,
  };

  writeCachedSurah(surah);
  return { data: surah, source: 'network' };
}

export async function fetchSurahsForScope(
  surahNumbers: number[],
  fetchFn: typeof fetch = fetch
): Promise<{
  surahs: SurahData[];
  offlineFallbackUsed: boolean;
  failedNumbers: number[];
}> {
  const uniqueNumbers = Array.from(new Set(surahNumbers));
  const surahs: SurahData[] = [];
  const failedNumbers: number[] = [];

  await Promise.all(
    uniqueNumbers.map(async (num) => {
      try {
        const res = await fetchSurah(num, fetchFn);
        surahs.push(res.data);
      } catch {
        failedNumbers.push(num);
      }
    })
  );

  surahs.sort((a, b) => a.number - b.number);
  failedNumbers.sort((a, b) => a - b);

  return {
    surahs,
    offlineFallbackUsed: failedNumbers.length > 0,
    failedNumbers,
  };
}
