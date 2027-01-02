export type PageMemorizationStrength = 'lemah' | 'lancar' | 'mutqin';

export interface MushafHifzProfileData {
  weakAyahs: string[]; // format: "surah_ayah" e.g. "2_17"
  pageNotes: Record<number, string>;
  pageStrength: Record<number, PageMemorizationStrength>;
}

const HIFZ_STORAGE_PREFIX = 'keluarga_qurani_mushaf_hifz_v1_';

export function loadMushafHifzData(memberId: string): MushafHifzProfileData {
  try {
    const raw = window.localStorage.getItem(`${HIFZ_STORAGE_PREFIX}${memberId}`);
    if (!raw) {
      return { weakAyahs: [], pageNotes: {}, pageStrength: {} };
    }
    const parsed = JSON.parse(raw) as Partial<MushafHifzProfileData>;
    return {
      weakAyahs: Array.isArray(parsed.weakAyahs)
        ? parsed.weakAyahs.filter((x): x is string => typeof x === 'string')
        : [],
      pageNotes:
        parsed.pageNotes && typeof parsed.pageNotes === 'object'
          ? parsed.pageNotes
          : {},
      pageStrength:
        parsed.pageStrength && typeof parsed.pageStrength === 'object'
          ? parsed.pageStrength
          : {},
    };
  } catch {
    return { weakAyahs: [], pageNotes: {}, pageStrength: {} };
  }
}

export function saveMushafHifzData(
  memberId: string,
  data: MushafHifzProfileData
): void {
  try {
    window.localStorage.setItem(
      `${HIFZ_STORAGE_PREFIX}${memberId}`,
      JSON.stringify(data)
    );
  } catch {
    // ignore storage quota
  }
}
