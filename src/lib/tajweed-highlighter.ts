export type TajweedRule =
  | 'normal'
  | 'ghunnah'
  | 'qalqalah'
  | 'mad'
  | 'ikhfa_idgham';

export interface TajweedLegendItem {
  rule: Exclude<TajweedRule, 'normal'>;
  label: string;
  example: string;
  colorClass: string;
  dotColor: string;
}

export const TAJWEED_LEGEND: TajweedLegendItem[] = [
  {
    rule: 'ghunnah',
    label: 'Ghunnah (Dengung نّ / مّ)',
    example: 'إِنَّ • ثُمَّ',
    colorClass: 'text-[#DB2777]',
    dotColor: '#DB2777',
  },
  {
    rule: 'qalqalah',
    label: 'Qalqalah (Pantulan ق ط ب ج دْ)',
    example: 'يَقْطَعُ • أَحَدْ',
    colorClass: 'text-[#2563EB]',
    dotColor: '#2563EB',
  },
  {
    rule: 'mad',
    label: 'Mad Panjang (ـٓ / ـٰ)',
    example: 'ٱلضَّآلِّينَ • ٱلسَّمَآءِ',
    colorClass: 'text-[#DC2626]',
    dotColor: '#DC2626',
  },
  {
    rule: 'ikhfa_idgham',
    label: 'Idgham / Ikhfa / Iqlab (نْ / Tanwin)',
    example: 'مِنْ قَبْلِ • صُمٌّ بُكْمٌ',
    colorClass: 'text-[#059669]',
    dotColor: '#059669',
  },
];

// Detect primary Tajweed rule for an individual Arabic word (non-destructive: never alters Arabic text!)
export function detectWordTajweedRule(word: string): TajweedRule {
  // 1. Maddah sign (U+0653) — Mad Wajib/Jaiz/Lazim
  if (/\u0653/.test(word)) {
    return 'mad';
  }
  // 2. Ghunnah: Nun or Mim with Shadda (U+0651)
  if (/[نم]\u0651|\u0651[نم]/.test(word)) {
    return 'ghunnah';
  }
  // 3. Qalqalah letters with Sukun (U+0652 or U+06E1 small high dotless head of khah)
  if (/[قطبجد][\u0652\u06E1]/.test(word)) {
    return 'qalqalah';
  }
  // 4. Nun sukun or Tanwin (U+064B..U+064D) or Iqlab small high meem (U+06E2/U+06ED)
  if (/ن[\u0652\u06E1]|[\u064B\u064C\u064D\u06E2\u06ED]/.test(word)) {
    return 'ikhfa_idgham';
  }
  return 'normal';
}

export function getTajweedClassForRule(rule: TajweedRule): string {
  switch (rule) {
    case 'ghunnah':
      return 'text-[#DB2777]';
    case 'qalqalah':
      return 'text-[#2563EB]';
    case 'mad':
      return 'text-[#DC2626]';
    case 'ikhfa_idgham':
      return 'text-[#059669]';
    default:
      return '';
  }
}

// Normalize Arabic string (remove harakat/diacritics & unify alef/ya) for tolerant voice recitation matching
export function normalizeArabicForSpeechMatch(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Check if spoken Arabic transcript overlaps enough words with a target ayah to confirm active recall
export function doesTranscriptMatchAyah(
  transcript: string,
  ayahArabic: string
): boolean {
  const spokenTokens = normalizeArabicForSpeechMatch(transcript)
    .split(' ')
    .filter((t) => t.length >= 2);
  const ayahTokens = normalizeArabicForSpeechMatch(ayahArabic)
    .split(' ')
    .filter((t) => t.length >= 2);

  if (spokenTokens.length === 0 || ayahTokens.length === 0) return false;

  const spokenSet = new Set(spokenTokens);
  let matched = 0;
  for (const token of ayahTokens) {
    if (
      spokenSet.has(token) ||
      spokenTokens.some((s) => s.includes(token) || token.includes(s))
    ) {
      matched += 1;
    }
  }

  const threshold = ayahTokens.length <= 3 ? 1 : Math.min(2, Math.ceil(ayahTokens.length * 0.35));
  return matched >= threshold;
}
