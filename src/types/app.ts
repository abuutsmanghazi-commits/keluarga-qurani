export type MemberRole = 'ayah' | 'ibu' | 'anak' | 'lainnya';
export type AgeMode = 'bintang_kecil' | 'penjelajah' | 'hafiz_muda' | 'mutqin';
export type ArabicFontSize = 'sm' | 'md' | 'lg';
export type ReciterId = 'alafasy' | 'husary' | 'sudais';
export type MurajaahQuality = 'mutqin' | 'lancar' | 'ulang';
export type GameMode =
  | 'sambung'
  | 'lengkapi_kata'
  | 'susun'
  | 'susun_ayat'
  | 'tebak_surat'
  | 'tebak_arti'
  | 'tebak_tahsin';
export type NavTab =
  | 'beranda'
  | 'khatam'
  | 'mushaf'
  | 'hafalan'
  | 'game'
  | 'belajar'
  | 'doa'
  | 'ramadhan';
export type PrayerSlot = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type PrayerSkyPhase = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type CalendarSystem = 'hijri' | 'masehi';
export type KhatamPlanMode = 'harian' | 'bulanan';

export interface DailyKhatamConfig {
  targetTimes: number;
  totalDays: number;
  calendarSystem: CalendarSystem;
  startMonth: number;
  startYear: number;
  startDay: number;
}

export interface Ayah {
  numberInSurah: number;
  text: string;
  translationId?: string;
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
  starsEarned?: number;
  ramadanDay: number;
  missedSurahNumbers: number[];
  playedAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: MemberRole;
  ageMode?: AgeMode;
  avatarColor: string;
  khatamTarget: number;
  customPagesPerDay?: number;
  khatamMode?: KhatamPlanMode;
  dailyKhatamConfig?: DailyKhatamConfig;
  stars?: number;
  learnedHijaiyah?: string[];
  adabCompleted?: boolean;
  completedPages?: number[];
  khatamPagesByMonth?: Record<string, number[]>;
  lastReadPage?: number;
  mutabaahByDay: Record<number, DailyMutabaah>;
  mutabaahByMonth?: Record<string, Record<number, DailyMutabaah>>;
  murajaahLogs: MurajaahLog[];
  gameHistory: GameSessionResult[];
}

export interface AppState {
  version: 1;
  activeMemberId: string;
  ramadanDay: number;
  calendarSystem?: CalendarSystem;
  selectedMonth?: number;
  selectedYear?: number;
  city: string;
  arabicFontSize: ArabicFontSize;
  reciterId?: ReciterId;
  playtimeLimitMinutes?: number;
  autoPlayAudio?: boolean;
  soundEffectsMuted?: boolean;
  members: FamilyMember[];
}

export interface PrayerTimings {
  Imsak: string;
  Fajr: string;
  Sunrise?: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface GameOption {
  id: string;
  label: string;
  isArabic: boolean;
  surahNumber?: number;
  ayahNumber?: number;
  wordRange?: { start: number; end: number };
}

export interface GameQuestion {
  id: string;
  mode: GameMode;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  promptArabic: string;
  promptHint?: string;
  promptTranslation?: string;
  explanation?: string;
  blankWordIndex?: number;
  options?: GameOption[];
  correctAnswer: string;
  chunks?: string[];
  correctChunks?: string[];
  chunkVerseRefs?: Array<{ surahNumber: number; ayahNumber: number }>;
  chunkWordRanges?: Array<{ start: number; end: number }>;
}

export interface GameLaunchPreset {
  mode?: GameMode;
  scopeType?: 'juz30' | 'juz' | 'surah' | 'ulang';
  juz?: number;
  surahNumber?: number;
}
