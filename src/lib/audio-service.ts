export type ReciterId = 'alafasy' | 'husary' | 'sudais';

export interface ReciterOption {
  id: ReciterId;
  name: string;
  shortName: string;
  styleNote: string;
  folder: string;
}

export const DEFAULT_RECITER_ID: ReciterId = 'alafasy';

export const RECITERS: ReciterOption[] = [
  {
    id: 'alafasy',
    name: 'Syekh Mishary Rashid Alafasy',
    shortName: 'Alafasy',
    styleNote: 'Jelas & akrab untuk keluarga',
    folder: 'Alafasy_128kbps',
  },
  {
    id: 'husary',
    name: 'Syekh Mahmud Khalil Al-Husary',
    shortName: 'Al-Husary',
    styleNote: 'Tempo tenang, ideal untuk tajwid',
    folder: 'Husary_128kbps',
  },
  {
    id: 'sudais',
    name: 'Syekh Abdurrahman As-Sudais',
    shortName: 'As-Sudais',
    styleNote: 'Nuansa Masjidil Haram',
    folder: 'Abdurrahmaan_As-Sudais_192kbps',
  },
];

export function isValidReciterId(value: unknown): value is ReciterId {
  return RECITERS.some((r) => r.id === value);
}

export function getReciterById(id: string | undefined): ReciterOption {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

export function buildAyahAudioUrl(
  surahNumber: number,
  ayahNumber: number,
  reciterId: string = DEFAULT_RECITER_ID
): string {
  const safeSurah = Math.max(1, Math.min(114, Math.round(surahNumber) || 1));
  const safeAyah = Math.max(1, Math.min(286, Math.round(ayahNumber) || 1));
  const reciter = getReciterById(reciterId);
  const sss = String(safeSurah).padStart(3, '0');
  const aaa = String(safeAyah).padStart(3, '0');
  return `https://everyayah.com/data/${reciter.folder}/${sss}${aaa}.mp3`;
}
