import juz30Raw from '../data/juz30.json';
import { getSurahMeta } from '../data/surah-meta';
import type { Ayah, SurahData } from '../types/app';

const BUNDLED_SURAHS = juz30Raw as Record<string, SurahData>;
const CACHE_PREFIX = 'keluarga_qurani_surah_v1_';
const BASMALAH_REGEX = /^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u;
const FETCH_TIMEOUT_MS = 8000;

function cleanAyahText(surahNumber: number, ayahNumber: number, rawText: string): string {
  let text = rawText.replace(/^\uFEFF/, '').trim();
  if (surahNumber !== 1 && surahNumber !== 9 && ayahNumber === 1) {
    text = text.replace(BASMALAH_REGEX, '').trim();
  }
  return text;
}

function isValidCachedSurah(candidate: unknown): candidate is SurahData {
  if (!candidate || typeof candidate !== 'object') return false;
  const s = candidate as Record<string, unknown>;
  if (
    typeof s.number !== 'number' ||
    typeof s.nameLatin !== 'string' ||
    typeof s.nameArabic !== 'string' ||
    !Array.isArray(s.ayahs) ||
    s.ayahs.length === 0
  ) {
    return false;
  }
  return s.ayahs.every(
    (a) =>
      a !== null &&
      typeof a === 'object' &&
      typeof (a as Record<string, unknown>).numberInSurah === 'number' &&
      typeof (a as Record<string, unknown>).text === 'string' &&
      ((a as Record<string, unknown>).text as string).trim().length > 0
  );
}

export function isSurahAvailableOffline(surahNumber: number): boolean {
  if (BUNDLED_SURAHS[String(surahNumber)]) return true;
  return readCachedSurah(surahNumber) !== null;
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
    const parsed: unknown = JSON.parse(raw);
    return isValidCachedSurah(parsed) ? parsed : null;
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

async function fetchWithTimeout(
  url: string,
  fetchFn: typeof fetch
): Promise<Response> {
  if (fetchFn !== fetch) {
    return fetchFn(url);
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetchFn(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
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

  const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,id.indonesian`;
  const res = await fetchWithTimeout(url, fetchFn);
  if (!res.ok) {
    throw new Error(`Gagal memuat surat ${surahNumber} (HTTP ${res.status})`);
  }

  const payload = (await res.json()) as {
    code: number;
    data?:
      | {
          number: number;
          englishName: string;
          name: string;
          ayahs: Array<{ numberInSurah: number; text: string }>;
        }
      | Array<{
          number: number;
          englishName: string;
          name: string;
          ayahs: Array<{ numberInSurah: number; text: string }>;
        }>;
  };

  if (payload.code !== 200 || !payload.data) {
    throw new Error(`Data surat ${surahNumber} tidak sesuai`);
  }

  const arabicData = Array.isArray(payload.data) ? payload.data[0] : payload.data;
  const idData = Array.isArray(payload.data) ? payload.data[1] : undefined;

  if (!arabicData || !Array.isArray(arabicData.ayahs)) {
    throw new Error(`Data ayat surat ${surahNumber} tidak lengkap`);
  }

  const idMap = new Map<number, string>();
  if (idData && Array.isArray(idData.ayahs)) {
    for (const a of idData.ayahs) {
      idMap.set(a.numberInSurah, String(a.text || '').trim());
    }
  }

  const meta = getSurahMeta(surahNumber);
  const ayahs: Ayah[] = arabicData.ayahs.map((a) => ({
    numberInSurah: a.numberInSurah,
    text: cleanAyahText(surahNumber, a.numberInSurah, a.text),
    translationId: idMap.get(a.numberInSurah),
  }));

  const surah: SurahData = {
    number: surahNumber,
    nameLatin: meta?.nameLatin ?? arabicData.englishName,
    nameArabic: meta?.nameArabic ?? arabicData.name,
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
