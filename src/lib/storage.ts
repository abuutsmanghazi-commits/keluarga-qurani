import type {
  AppState,
  ArabicFontSize,
  DailyChecklist,
  DailyKhatamConfig,
  DailyMutabaah,
  FamilyMember,
  KhatamPlanMode,
  MemberRole,
} from '../types/app';
import { DEFAULT_RECITER_ID, isValidReciterId } from './audio-service';
import {
  DEFAULT_HIJRI_YEAR,
  buildMonthKey,
  clampDayForMonth,
} from './calendar-months';
import { clampRamadanDay } from './ramadan-math';

export const STORAGE_KEY = 'keluarga_qurani_v1';

export const AVATAR_PALETTE = [
  '#2563EB',
  '#FFA200',
  '#EC4899',
  '#22C55E',
  '#8B5CF6',
  '#145346',
];

const VALID_ROLES: MemberRole[] = ['ayah', 'ibu', 'anak', 'lainnya'];
const VALID_AGE_MODES = ['bintang_kecil', 'penjelajah', 'hafiz_muda', 'mutqin'] as const;
const VALID_GAME_MODES = [
  'sambung',
  'lengkapi_kata',
  'susun',
  'susun_ayat',
  'tebak_surat',
  'tebak_arti',
  'tebak_tahsin',
] as const;
const VALID_FONT_SIZES: ArabicFontSize[] = ['sm', 'md', 'lg'];
const CHECKLIST_KEYS: Array<keyof DailyChecklist> = [
  'puasa',
  'subuh',
  'dzuhur',
  'ashar',
  'maghrib',
  'isya',
  'tarawih',
  'tilawah',
  'dzikir',
  'sedekah',
];
const PRAYER_KEYS = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const;

export function createEmptyChecklist(): DailyChecklist {
  return {
    puasa: false,
    subuh: false,
    dzuhur: false,
    ashar: false,
    maghrib: false,
    isya: false,
    tarawih: false,
    tilawah: false,
    dzikir: false,
    sedekah: false,
  };
}

export function createEmptyDailyMutabaah(day: number): DailyMutabaah {
  return {
    day: clampRamadanDay(day),
    checklist: createEmptyChecklist(),
    khatamPrayers: {
      subuh: false,
      dzuhur: false,
      ashar: false,
      maghrib: false,
      isya: false,
    },
    pagesRead: 0,
    updatedAt: new Date().toISOString(),
  };
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultDailyKhatamConfig(): DailyKhatamConfig {
  return {
    targetTimes: 1,
    totalDays: 30,
    calendarSystem: 'hijri',
    startMonth: 9,
    startYear: DEFAULT_HIJRI_YEAR,
    startDay: 1,
  };
}

export function createInitialState(): AppState {
  const defaultMember: FamilyMember = {
    id: 'member_ayah_default',
    name: 'Ayah',
    role: 'ayah',
    ageMode: 'penjelajah',
    avatarColor: '#2563EB',
    khatamTarget: 1,
    khatamMode: 'bulanan',
    dailyKhatamConfig: createDefaultDailyKhatamConfig(),
    stars: 0,
    learnedHijaiyah: [],
    adabCompleted: false,
    completedPages: [],
    khatamPagesByMonth: {},
    lastReadPage: 1,
    mutabaahByDay: {},
    mutabaahByMonth: {},
    murajaahLogs: [],
    gameHistory: [],
  };

  return {
    version: 1,
    activeMemberId: defaultMember.id,
    ramadanDay: 1,
    calendarSystem: 'hijri',
    selectedMonth: 9,
    selectedYear: DEFAULT_HIJRI_YEAR,
    city: 'Jakarta',
    arabicFontSize: 'md',
    reciterId: DEFAULT_RECITER_ID,
    playtimeLimitMinutes: 0,
    autoPlayAudio: false,
    soundEffectsMuted: false,
    members: [defaultMember],
  };
}

export function addFamilyMember(
  state: AppState,
  input: {
    name: string;
    role: MemberRole;
    ageMode?: FamilyMember['ageMode'];
    avatarColor: string;
    khatamTarget: number;
    customPagesPerDay?: number;
  }
): AppState {
  const trimmed = input.name.trim();
  if (!trimmed) {
    return state;
  }
  const newMember: FamilyMember = {
    id: makeId('member'),
    name: trimmed,
    role: input.role,
    ageMode:
      input.ageMode ??
      (input.role === 'anak' ? 'penjelajah' : 'mutqin'),
    avatarColor:
      input.avatarColor ||
      AVATAR_PALETTE[state.members.length % AVATAR_PALETTE.length],
    khatamTarget: Math.max(1, Math.min(10, Math.round(input.khatamTarget) || 1)),
    customPagesPerDay: input.customPagesPerDay,
    stars: 0,
    learnedHijaiyah: [],
    adabCompleted: false,
    completedPages: [],
    khatamPagesByMonth: {},
    lastReadPage: 1,
    mutabaahByDay: {},
    mutabaahByMonth: {},
    murajaahLogs: [],
    gameHistory: [],
  };
  return {
    ...state,
    activeMemberId: newMember.id,
    members: [...state.members, newMember],
  };
}

export function deleteFamilyMember(
  state: AppState,
  memberId: string
): { state: AppState; error?: string } {
  if (state.members.length <= 1) {
    return {
      state,
      error: 'Minimal harus ada 1 profil anggota keluarga yang aktif.',
    };
  }
  const remaining = state.members.filter((m) => m.id !== memberId);
  if (remaining.length === state.members.length) {
    return { state };
  }
  if (remaining.length === 0) {
    return {
      state,
      error: 'Minimal harus ada 1 profil anggota keluarga yang aktif.',
    };
  }
  const nextActiveId =
    state.activeMemberId === memberId ? remaining[0].id : state.activeMemberId;

  return {
    state: {
      ...state,
      activeMemberId: nextActiveId,
      members: remaining,
    },
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isValidDailyMutabaah(entry: unknown): entry is DailyMutabaah {
  if (!isPlainObject(entry)) return false;
  if (typeof entry.day !== 'number' || !Number.isFinite(entry.day)) return false;
  if (typeof entry.pagesRead !== 'number' || !Number.isFinite(entry.pagesRead)) {
    return false;
  }
  if (!isPlainObject(entry.checklist) || !isPlainObject(entry.khatamPrayers)) {
    return false;
  }
  for (const key of CHECKLIST_KEYS) {
    if (typeof entry.checklist[key] !== 'boolean') return false;
  }
  for (const key of PRAYER_KEYS) {
    if (typeof entry.khatamPrayers[key] !== 'boolean') return false;
  }
  return typeof entry.updatedAt === 'string';
}

function isValidMurajaahLog(log: unknown): boolean {
  if (!isPlainObject(log)) return false;
  return (
    typeof log.id === 'string' &&
    typeof log.ramadanDay === 'number' &&
    Number.isFinite(log.ramadanDay) &&
    typeof log.surahNumber === 'number' &&
    Number.isFinite(log.surahNumber) &&
    typeof log.surahName === 'string' &&
    typeof log.pages === 'number' &&
    Number.isFinite(log.pages) &&
    (log.quality === 'mutqin' ||
      log.quality === 'lancar' ||
      log.quality === 'ulang') &&
    typeof log.note === 'string' &&
    typeof log.createdAt === 'string'
  );
}

function isValidGameSession(session: unknown): boolean {
  if (!isPlainObject(session)) return false;
  return (
    typeof session.id === 'string' &&
    VALID_GAME_MODES.includes(session.mode as (typeof VALID_GAME_MODES)[number]) &&
    typeof session.scopeLabel === 'string' &&
    typeof session.score === 'number' &&
    Number.isFinite(session.score) &&
    typeof session.total === 'number' &&
    Number.isFinite(session.total) &&
    typeof session.ramadanDay === 'number' &&
    Array.isArray(session.missedSurahNumbers) &&
    typeof session.playedAt === 'string'
  );
}

function isValidMember(candidate: unknown): candidate is FamilyMember {
  if (!isPlainObject(candidate)) return false;
  if (
    typeof candidate.id !== 'string' ||
    candidate.id.length === 0 ||
    typeof candidate.name !== 'string' ||
    candidate.name.trim().length === 0 ||
    !VALID_ROLES.includes(candidate.role as MemberRole) ||
    typeof candidate.avatarColor !== 'string' ||
    typeof candidate.khatamTarget !== 'number' ||
    !Number.isFinite(candidate.khatamTarget) ||
    candidate.khatamTarget < 1
  ) {
    return false;
  }

  if (
    candidate.customPagesPerDay !== undefined &&
    (typeof candidate.customPagesPerDay !== 'number' ||
      !Number.isFinite(candidate.customPagesPerDay) ||
      candidate.customPagesPerDay < 1)
  ) {
    return false;
  }

  if (!isPlainObject(candidate.mutabaahByDay)) return false;
  for (const val of Object.values(candidate.mutabaahByDay)) {
    if (!isValidDailyMutabaah(val)) return false;
  }

  if (
    !Array.isArray(candidate.murajaahLogs) ||
    !candidate.murajaahLogs.every(isValidMurajaahLog)
  ) {
    return false;
  }

  if (
    !Array.isArray(candidate.gameHistory) ||
    !candidate.gameHistory.every(isValidGameSession)
  ) {
    return false;
  }

  return true;
}

export function parseAndValidateBackup(
  raw: string
): { ok: true; state: AppState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'File cadangan tidak valid (format JSON rusak). Data lama tetap aman.',
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: 'Struktur file cadangan tidak dikenali. Data lama tetap aman.',
    };
  }

  if (parsed.version !== 1) {
    return {
      ok: false,
      error: 'Versi cadangan tidak didukung oleh aplikasi saat ini.',
    };
  }

  if (!Array.isArray(parsed.members) || parsed.members.length === 0) {
    return {
      ok: false,
      error: 'File cadangan tidak memiliki profil anggota keluarga.',
    };
  }

  if (!parsed.members.every(isValidMember)) {
    return {
      ok: false,
      error: 'Sebagian data profil di file cadangan tidak lengkap atau rusak.',
    };
  }

  const members = parsed.members as FamilyMember[];
  const uniqueIds = new Set(members.map((m) => m.id));
  if (uniqueIds.size !== members.length) {
    return {
      ok: false,
      error: 'File cadangan memiliki ID profil ganda yang tidak valid.',
    };
  }

  const activeMemberId =
    typeof parsed.activeMemberId === 'string' &&
    members.some((m) => m.id === parsed.activeMemberId)
      ? parsed.activeMemberId
      : members[0].id;

  const fontSize: ArabicFontSize = VALID_FONT_SIZES.includes(
    parsed.arabicFontSize as ArabicFontSize
  )
    ? (parsed.arabicFontSize as ArabicFontSize)
    : 'md';

  const calendarSystem =
    parsed.calendarSystem === 'masehi' ? 'masehi' : 'hijri';
  const selectedMonth =
    typeof parsed.selectedMonth === 'number' &&
    Number.isInteger(parsed.selectedMonth) &&
    parsed.selectedMonth >= 1 &&
    parsed.selectedMonth <= 12
      ? parsed.selectedMonth
      : calendarSystem === 'hijri'
        ? 9
        : new Date().getMonth() + 1;
  const selectedYear =
    typeof parsed.selectedYear === 'number' &&
    Number.isInteger(parsed.selectedYear) &&
    parsed.selectedYear >= 1400 &&
    parsed.selectedYear <= 2200
      ? parsed.selectedYear
      : calendarSystem === 'hijri'
        ? DEFAULT_HIJRI_YEAR
        : new Date().getFullYear();

  const defaultMonthKey = buildMonthKey(
    calendarSystem,
    selectedMonth,
    selectedYear
  );

  const normalized: AppState = {
    version: 1,
    activeMemberId,
    ramadanDay: clampDayForMonth(
      typeof parsed.ramadanDay === 'number' ? parsed.ramadanDay : 1,
      calendarSystem,
      selectedMonth,
      selectedYear
    ),
    calendarSystem,
    selectedMonth,
    selectedYear,
    city:
      typeof parsed.city === 'string' && parsed.city.trim()
        ? parsed.city.trim()
        : 'Jakarta',
    arabicFontSize: fontSize,
    reciterId: isValidReciterId(parsed.reciterId)
      ? parsed.reciterId
      : DEFAULT_RECITER_ID,
    playtimeLimitMinutes:
      typeof parsed.playtimeLimitMinutes === 'number' &&
      Number.isFinite(parsed.playtimeLimitMinutes) &&
      parsed.playtimeLimitMinutes >= 0
        ? Math.round(parsed.playtimeLimitMinutes)
        : 0,
    autoPlayAudio: Boolean(parsed.autoPlayAudio),
    soundEffectsMuted: Boolean(parsed.soundEffectsMuted),
    members: members.map((m) => {
      const cleanPages = Array.isArray(m.completedPages)
        ? Array.from(
            new Set(
              m.completedPages.filter(
                (p): p is number =>
                  typeof p === 'number' &&
                  Number.isInteger(p) &&
                  p >= 1 &&
                  p <= 604
              )
            )
          ).sort((a, b) => a - b)
        : [];

      const khatamPagesByMonth: Record<string, number[]> = {};
      if (isPlainObject(m.khatamPagesByMonth)) {
        for (const [mk, arr] of Object.entries(m.khatamPagesByMonth)) {
          if (Array.isArray(arr)) {
            khatamPagesByMonth[mk] = Array.from(
              new Set(
                arr.filter(
                  (p): p is number =>
                    typeof p === 'number' &&
                    Number.isInteger(p) &&
                    p >= 1 &&
                    p <= 604
                )
              )
            ).sort((a, b) => a - b);
          }
        }
      }
      if (!khatamPagesByMonth[defaultMonthKey] && cleanPages.length > 0) {
        khatamPagesByMonth[defaultMonthKey] = cleanPages;
      }

      const mutabaahByMonth: Record<string, Record<number, DailyMutabaah>> = {};
      if (isPlainObject(m.mutabaahByMonth)) {
        for (const [mk, dayMap] of Object.entries(m.mutabaahByMonth)) {
          if (isPlainObject(dayMap)) {
            const validDays: Record<number, DailyMutabaah> = {};
            for (const [dk, dv] of Object.entries(dayMap)) {
              if (isValidDailyMutabaah(dv)) {
                validDays[Number(dk)] = dv;
              }
            }
            mutabaahByMonth[mk] = validDays;
          }
        }
      }
      if (
        !mutabaahByMonth[defaultMonthKey] &&
        Object.keys(m.mutabaahByDay).length > 0
      ) {
        mutabaahByMonth[defaultMonthKey] = m.mutabaahByDay;
      }

      return {
        ...m,
        khatamMode:
          m.khatamMode === 'harian' || m.khatamMode === 'bulanan'
            ? (m.khatamMode as KhatamPlanMode)
            : 'bulanan',
        dailyKhatamConfig: isPlainObject(m.dailyKhatamConfig)
          ? {
              targetTimes: Math.max(
                1,
                Math.min(10, Number(m.dailyKhatamConfig.targetTimes) || 1)
              ),
              totalDays: Math.max(
                1,
                Math.min(365, Number(m.dailyKhatamConfig.totalDays) || 30)
              ),
              calendarSystem:
                m.dailyKhatamConfig.calendarSystem === 'masehi'
                  ? 'masehi'
                  : 'hijri',
              startMonth: Math.max(
                1,
                Math.min(12, Number(m.dailyKhatamConfig.startMonth) || 9)
              ),
              startYear:
                Number(m.dailyKhatamConfig.startYear) || DEFAULT_HIJRI_YEAR,
              startDay: Math.max(
                1,
                Math.min(31, Number(m.dailyKhatamConfig.startDay) || 1)
              ),
            }
          : createDefaultDailyKhatamConfig(),
        ageMode: VALID_AGE_MODES.includes(
          m.ageMode as (typeof VALID_AGE_MODES)[number]
        )
          ? m.ageMode
          : 'penjelajah',
        stars:
          typeof m.stars === 'number' && Number.isFinite(m.stars) ? m.stars : 0,
        learnedHijaiyah: Array.isArray(m.learnedHijaiyah)
          ? m.learnedHijaiyah.filter((id): id is string => typeof id === 'string')
          : [],
        adabCompleted: Boolean(m.adabCompleted),
        completedPages: khatamPagesByMonth[defaultMonthKey] ?? cleanPages,
        khatamPagesByMonth,
        mutabaahByMonth,
        lastReadPage:
          typeof m.lastReadPage === 'number' &&
          Number.isInteger(m.lastReadPage) &&
          m.lastReadPage >= 1 &&
          m.lastReadPage <= 604
            ? m.lastReadPage
            : 1,
      };
    }),
  };

  return { ok: true, state: normalized };
}

export function exportBackupJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const res = parseAndValidateBackup(raw);
    return res.ok ? res.state : createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or private mode: fail silently without breaking UI
  }
}
