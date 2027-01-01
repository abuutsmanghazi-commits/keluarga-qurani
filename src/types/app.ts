export type MemberRole = 'ayah' | 'ibu' | 'anak' | 'lainnya';
export type ArabicFontSize = 'sm' | 'md' | 'lg';
export type ReciterId = 'alafasy' | 'husary' | 'sudais';
export type MurajaahQuality = 'mutqin' | 'lancar' | 'ulang';
export type GameMode = 'sambung' | 'susun' | 'tebak_surat';
export type NavTab = 'beranda' | 'game' | 'mutabaah' | 'doa';
export type PrayerSlot = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface Ayah {
  numberInSurah: number;
  text: string;
}

export interface SurahMeta {
  number: number;
  nameLatin: string;
  nameArabic: string;
  ayahCount: number;
  juzList: number[];
}

export interface SurahData {
  number: number;
  nameLatin: string;
  nameArabic: string;
  ayahs: Ayah[];
}

export interface DailyChecklist {
  puasa: boolean;
  subuh: boolean;
  dzuhur: boolean;
  ashar: boolean;
  maghrib: boolean;
  isya: boolean;
  tarawih: boolean;
  tilawah: boolean;
  dzikir: boolean;
  sedekah: boolean;
}

export interface DailyMutabaah {
  day: number;
  checklist: DailyChecklist;
  khatamPrayers: Record<PrayerSlot, boolean>;
  pagesRead: number;
  updatedAt: string;
}

export interface MurajaahLog {
  id: string;
  ramadanDay: number;
  surahNumber: number;
  surahName: string;
  pages: number;
  quality: MurajaahQuality;
  note: string;
  createdAt: string;
}

export interface GameSessionResult {
  id: string;
  mode: GameMode;
  scopeLabel: string;
  score: number;
  total: number;
  ramadanDay: number;
  missedSurahNumbers: number[];
  playedAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: MemberRole;
  avatarColor: string;
  khatamTarget: number; // 1, 2, 3, etc.
  customPagesPerDay?: number;
  mutabaahByDay: Record<number, DailyMutabaah>;
  murajaahLogs: MurajaahLog[];
  gameHistory: GameSessionResult[];
}

export interface AppState {
  version: 1;
  activeMemberId: string;
  ramadanDay: number;
  city: string;
  arabicFontSize: ArabicFontSize;
  reciterId?: ReciterId;
  members: FamilyMember[];
}

export interface PrayerTimings {
  Imsak: string;
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface GameOption {
  id: string;
  label: string;
  isArabic: boolean;
}

export interface GameQuestion {
  id: string;
  mode: GameMode;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  promptArabic: string;
  promptHint?: string;
  options?: GameOption[];
  correctAnswer: string;
  chunks?: string[];
  correctChunks?: string[];
}

export interface GameLaunchPreset {
  mode?: GameMode;
  scopeType?: 'juz30' | 'juz' | 'surah' | 'ulang';
  juz?: number;
  surahNumber?: number;
}
