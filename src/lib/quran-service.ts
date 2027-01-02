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

// Standard Mushaf Madinah (604 pages) starting page per Juz 1..30
export const JUZ_START_PAGES: Record<number, number> = {
  1: 1,
  2: 22,
  3: 42,
  4: 62,
  5: 82,
  6: 102,
  7: 121,
  8: 142,
  9: 162,
  10: 182,
  11: 201,
  12: 222,
  13: 242,
  14: 262,
  15: 282,
  16: 302,
  17: 322,
  18: 342,
  19: 362,
  20: 382,
  21: 402,
  22: 422,
  23: 442,
  24: 462,
  25: 482,
  26: 502,
  27: 522,
  28: 542,
  29: 562,
  30: 582,
};

export function getJuzForPage(page: number): number {
  const safe = Math.max(1, Math.min(604, Math.round(page) || 1));
  let juz = 1;
  for (let j = 1; j <= 30; j++) {
    if (safe >= JUZ_START_PAGES[j]) {
      juz = j;
    }
  }
  return juz;
}

export function getPageRangeForJuz(juz: number): { start: number; end: number } {
  const safeJuz = Math.max(1, Math.min(30, Math.round(juz) || 1));
  const start = JUZ_START_PAGES[safeJuz];
  const end = safeJuz < 30 ? JUZ_START_PAGES[safeJuz + 1] - 1 : 604;
  return { start, end };
}

export interface MushafWordToken {
  text: string;
  codeV2?: string;
  surahNumber: number;
  ayahNumber: number;
  isEndMarker: boolean;
}

export interface MushafLine {
  lineNumber: number;
  tokens: MushafWordToken[];
  surahStart?: {
    surahNumber: number;
    surahNameLatin: string;
    surahNameArabic: string;
    showBismillah: boolean;
  };
}

export interface MushafPageAyah {
  surahNumber: number;
  surahNameLatin: string;
  surahNameArabic: string;
  numberInSurah: number;
  text: string;
  codeV2Words?: string[];
  translationId?: string;
  juz: number;
}

export interface MushafPageData {
  pageNumber: number;
  juz: number;
  hizb?: number;
  ayahs: MushafPageAyah[];
  lines?: MushafLine[];
}

const PAGE_CACHE_PREFIX = 'keluarga_qurani_page_v4_';

function readCachedPage(pageNumber: number): MushafPageData | null {
  try {
    const raw = window.localStorage.getItem(`${PAGE_CACHE_PREFIX}${pageNumber}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MushafPageData;
    if (
      parsed &&
      typeof parsed.pageNumber === 'number' &&
      Array.isArray(parsed.ayahs) &&
      parsed.ayahs.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedPage(page: MushafPageData): void {
  try {
    window.localStorage.setItem(
      `${PAGE_CACHE_PREFIX}${page.pageNumber}`,
      JSON.stringify(page)
    );
  } catch {
    // ignore storage quota
  }
}

function buildOfflineFallbackPage(pageNumber: number): MushafPageData | null {
  if (pageNumber === 1 && BUNDLED_SURAHS['1']) {
    const s = BUNDLED_SURAHS['1'];
    return {
      pageNumber: 1,
      juz: 1,
      ayahs: s.ayahs.map((a) => ({
        surahNumber: 1,
        surahNameLatin: 'Al-Fatihah',
        surahNameArabic: s.nameArabic,
        numberInSurah: a.numberInSurah,
        text: a.text,
        translationId: a.translationId,
        juz: 1,
      })),
    };
  }
  if (pageNumber === 604 && BUNDLED_SURAHS['112'] && BUNDLED_SURAHS['113'] && BUNDLED_SURAHS['114']) {
    const list = [112, 113, 114].flatMap((num) => {
      const s = BUNDLED_SURAHS[String(num)];
      const meta = getSurahMeta(num);
      return s.ayahs.map((a) => ({
        surahNumber: num,
        surahNameLatin: meta?.nameLatin ?? s.nameLatin,
        surahNameArabic: s.nameArabic,
        numberInSurah: a.numberInSurah,
        text: a.text,
        translationId: a.translationId,
        juz: 30,
      }));
    });
    return { pageNumber: 604, juz: 30, ayahs: list };
  }
  return null;
}

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchPageFromQuranCom(
  safePage: number,
  fetchFn: typeof fetch
): Promise<MushafPageData | null> {
  const url = `https://api.quran.com/api/v4/verses/by_page/${safePage}?words=true&word_fields=text_uthmani,code_v2,line_number&translations=33&per_page=50`;
  const res = await fetchWithTimeout(url, fetchFn);
  if (!res.ok) return null;

  const json = (await res.json()) as {
    verses?: Array<{
      verse_key: string;
      juz_number: number;
      hizb_number?: number;
      words?: Array<{
        char_type_name: string;
        line_number: number;
        text_uthmani?: string;
        code_v2?: string;
        text?: string;
      }>;
      translations?: Array<{ text: string }>;
    }>;
  };

  if (!Array.isArray(json.verses) || json.verses.length === 0) {
    return null;
  }

  const lineMap = new Map<number, MushafLine>();
  const ayahs: MushafPageAyah[] = [];
  let pageHizb: number | undefined;

  for (const v of json.verses) {
    const [surahStr, ayahStr] = String(v.verse_key || '').split(':');
    const surahNumber = Number(surahStr);
    const ayahNumber = Number(ayahStr);
    if (!surahNumber || !ayahNumber) continue;

    if (!pageHizb && typeof v.hizb_number === 'number') {
      pageHizb = v.hizb_number;
    }

    const meta = getSurahMeta(surahNumber);
    const surahNameLatin = meta?.nameLatin ?? `Surat ${surahNumber}`;
    const surahNameArabic = meta?.nameArabic ?? '';
    const words = Array.isArray(v.words) ? v.words : [];

    const verseWordTexts: string[] = [];
    const verseCodeV2Words: string[] = [];
    let attachedSurahHeader = false;

    for (const w of words) {
      const ln = Number(w.line_number) || 1;
      const isEnd = w.char_type_name === 'end';
      const wordText = String(w.text_uthmani ?? w.text ?? '').trim();
      const codeV2 = typeof w.code_v2 === 'string' && w.code_v2.trim()
        ? w.code_v2.trim()
        : undefined;
      if (!wordText && !codeV2) continue;

      if (!isEnd && wordText) {
        verseWordTexts.push(wordText);
      }
      if (codeV2) {
        verseCodeV2Words.push(codeV2);
      }

      if (!lineMap.has(ln)) {
        lineMap.set(ln, { lineNumber: ln, tokens: [] });
      }
      const lineObj = lineMap.get(ln)!;

      if (ayahNumber === 1 && !attachedSurahHeader && !isEnd) {
        attachedSurahHeader = true;
        lineObj.surahStart = {
          surahNumber,
          surahNameLatin,
          surahNameArabic,
          showBismillah: surahNumber !== 1 && surahNumber !== 9,
        };
      }

      lineObj.tokens.push({
        text: wordText || codeV2 || '',
        codeV2,
        surahNumber,
        ayahNumber,
        isEndMarker: isEnd,
      });
    }

    const rawTrans = v.translations?.[0]?.text;
    ayahs.push({
      surahNumber,
      surahNameLatin,
      surahNameArabic,
      numberInSurah: ayahNumber,
      text: verseWordTexts.join(' ').trim(),
      codeV2Words: verseCodeV2Words.length > 0 ? verseCodeV2Words : undefined,
      translationId: rawTrans ? stripHtmlTags(rawTrans) : undefined,
      juz: Number(v.juz_number) || getJuzForPage(safePage),
    });
  }

  if (ayahs.length === 0) return null;

  const lines = Array.from(lineMap.values()).sort(
    (a, b) => a.lineNumber - b.lineNumber
  );

  return {
    pageNumber: safePage,
    juz: ayahs[0]?.juz ?? getJuzForPage(safePage),
    hizb: pageHizb,
    ayahs,
    lines: lines.length > 0 ? lines : undefined,
  };
}

export async function fetchMushafPage(
  pageNumber: number,
  fetchFn: typeof fetch = fetch
): Promise<{ data: MushafPageData; source: 'cache' | 'network' | 'offline_bundle' }> {
  const safePage = Math.max(1, Math.min(604, Math.round(pageNumber) || 1));
  const cached = readCachedPage(safePage);
  if (cached) {
    return { data: cached, source: 'cache' };
  }

  // 1. Primary: Official Quran.com v4 API with exact 15-line Mushaf Madinah coordinates + Kemenag RI translation
  try {
    const quranComData = await fetchPageFromQuranCom(safePage, fetchFn);
    if (quranComData) {
      writeCachedPage(quranComData);
      return { data: quranComData, source: 'network' };
    }
  } catch {
    // Fall through cleanly to AlQuran.cloud
  }

  // 2. Secondary: AlQuran.cloud verified Uthmani 604-page endpoint
  try {
    const [arRes, idRes] = await Promise.all([
      fetchWithTimeout(
        `https://api.alquran.cloud/v1/page/${safePage}/quran-uthmani`,
        fetchFn
      ),
      fetchWithTimeout(
        `https://api.alquran.cloud/v1/page/${safePage}/id.indonesian`,
        fetchFn
      ).catch(() => null),
    ]);

    if (!arRes.ok) {
      throw new Error(`HTTP ${arRes.status}`);
    }

    const arJson = (await arRes.json()) as {
      code: number;
      data?: {
        number: number;
        ayahs: Array<{
          number: number;
          numberInSurah: number;
          juz: number;
          text: string;
          surah: { number: number; englishName: string; name: string };
        }>;
      };
    };

    if (arJson.code !== 200 || !arJson.data || !Array.isArray(arJson.data.ayahs)) {
      throw new Error('Invalid Mushaf page payload');
    }

    const idMap = new Map<number, string>();
    if (idRes && idRes.ok) {
      const idJson = (await idRes.json()) as {
        code: number;
        data?: { ayahs?: Array<{ number: number; text: string }> };
      };
      if (idJson.code === 200 && Array.isArray(idJson.data?.ayahs)) {
        for (const a of idJson.data.ayahs) {
          idMap.set(a.number, String(a.text || '').trim());
        }
      }
    }

    const ayahs: MushafPageAyah[] = arJson.data.ayahs.map((a) => {
      const meta = getSurahMeta(a.surah.number);
      return {
        surahNumber: a.surah.number,
        surahNameLatin: meta?.nameLatin ?? a.surah.englishName,
        surahNameArabic: meta?.nameArabic ?? a.surah.name,
        numberInSurah: a.numberInSurah,
        text: cleanAyahText(a.surah.number, a.numberInSurah, a.text),
        translationId: idMap.get(a.number),
        juz: a.juz,
      };
    });

    const pageData: MushafPageData = {
      pageNumber: safePage,
      juz: ayahs[0]?.juz ?? getJuzForPage(safePage),
      ayahs,
    };

    writeCachedPage(pageData);
    return { data: pageData, source: 'network' };
  } catch {
    const fallback = buildOfflineFallbackPage(safePage);
    if (fallback) {
      return { data: fallback, source: 'offline_bundle' };
    }
    throw new Error(
      `Halaman ${safePage} membutuhkan koneksi internet saat pertama kali dibuka.`
    );
  }
}
