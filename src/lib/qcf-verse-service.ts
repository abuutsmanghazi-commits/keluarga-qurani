// Fetches & caches exact KFGQPC QCF code_v2 word glyphs + pageNumber for any verse (surah:ayah)
// from the official Quran.com v4 API so Game Murojaah renders authentic QCF v4 COLRv1 Tajweed per-letter!

export interface QcfVerseData {
  surahNumber: number;
  ayahNumber: number;
  pageNumber: number;
  /** All QCF code_v2 glyphs for the verse (last item is the octagonal floral ayah-end marker) */
  codeV2Words: string[];
}

const VERSE_CACHE_PREFIX = 'keluarga_qurani_qcf_v1_';
const memoryCache = new Map<string, QcfVerseData>();
const inFlight = new Map<string, Promise<QcfVerseData | null>>();

function makeKey(surahNumber: number, ayahNumber: number): string {
  return `${surahNumber}:${ayahNumber}`;
}

function readLocalCache(key: string): QcfVerseData | null {
  try {
    const raw = window.localStorage.getItem(`${VERSE_CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QcfVerseData>;
    if (
      parsed &&
      typeof parsed.pageNumber === 'number' &&
      Array.isArray(parsed.codeV2Words) &&
      parsed.codeV2Words.length > 0
    ) {
      return parsed as QcfVerseData;
    }
    return null;
  } catch {
    return null;
  }
}

function writeLocalCache(key: string, data: QcfVerseData): void {
  try {
    window.localStorage.setItem(
      `${VERSE_CACHE_PREFIX}${key}`,
      JSON.stringify(data)
    );
  } catch {
    // ignore storage quota
  }
}

export function getCachedQcfVerse(
  surahNumber: number,
  ayahNumber: number
): QcfVerseData | null {
  const key = makeKey(surahNumber, ayahNumber);
  const mem = memoryCache.get(key);
  if (mem) return mem;
  const local = readLocalCache(key);
  if (local) {
    memoryCache.set(key, local);
    return local;
  }
  return null;
}

export async function fetchQcfVerse(
  surahNumber: number,
  ayahNumber: number,
  fetchFn: typeof fetch = fetch
): Promise<QcfVerseData | null> {
  if (!surahNumber || !ayahNumber) return null;
  const key = makeKey(surahNumber, ayahNumber);

  const cached = getCachedQcfVerse(surahNumber, ayahNumber);
  if (cached) return cached;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const url = `https://api.quran.com/api/v4/verses/by_key/${surahNumber}:${ayahNumber}?words=true&word_fields=code_v2,page_number`;
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);
      let res: Response;
      try {
        res = await fetchFn(url, { signal: controller.signal });
      } finally {
        window.clearTimeout(timer);
      }
      if (!res.ok) return null;

      const json = (await res.json()) as {
        verse?: {
          page_number?: number;
          words?: Array<{
            code_v2?: string;
            page_number?: number;
          }>;
        };
      };

      const words = json.verse?.words;
      if (!Array.isArray(words) || words.length === 0) return null;

      const codeV2Words = words
        .map((w) => String(w.code_v2 ?? '').trim())
        .filter(Boolean);
      const pageNumber =
        Number(json.verse?.page_number) ||
        Number(words[0]?.page_number) ||
        0;

      if (!pageNumber || codeV2Words.length === 0) return null;

      const result: QcfVerseData = {
        surahNumber,
        ayahNumber,
        pageNumber,
        codeV2Words,
      };
      memoryCache.set(key, result);
      writeLocalCache(key, result);
      return result;
    } catch {
      return null;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}
