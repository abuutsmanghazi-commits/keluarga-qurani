import type {
  AppState,
  ArabicFontSize,
  DailyChecklist,
  DailyMutabaah,
  FamilyMember,
  MemberRole,
} from '../types/app';
import { clampRamadanDay } from './ramadan-math';

export const STORAGE_KEY = 'keluarga_qurani_v1';

export const AVATAR_PALETTE = [
  '#145346',
  '#B8862B',
  '#1B7A56',
  '#2B6CB0',
  '#8B4513',
  '#6B46C1',
];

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

export function createInitialState(): AppState {
  const defaultMember: FamilyMember = {
    id: 'member_ayah_default',
    name: 'Ayah',
    role: 'ayah',
    avatarColor: '#145346',
    khatamTarget: 1,
    mutabaahByDay: {},
    murajaahLogs: [],
    gameHistory: [],
  };

  return {
    version: 1,
    activeMemberId: defaultMember.id,
    ramadanDay: 1,
    city: 'Jakarta',
    arabicFontSize: 'md',
    members: [defaultMember],
  };
}

export function addFamilyMember(
  state: AppState,
  input: {
    name: string;
    role: MemberRole;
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
    avatarColor: input.avatarColor || AVATAR_PALETTE[state.members.length % AVATAR_PALETTE.length],
    khatamTarget: Math.max(1, Math.min(10, Math.round(input.khatamTarget) || 1)),
    customPagesPerDay: input.customPagesPerDay,
    mutabaahByDay: {},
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

function isValidMember(candidate: unknown): candidate is FamilyMember {
  if (!candidate || typeof candidate !== 'object') return false;
  const m = candidate as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    m.id.length > 0 &&
    typeof m.name === 'string' &&
    m.name.trim().length > 0 &&
    typeof m.role === 'string' &&
    typeof m.avatarColor === 'string' &&
    typeof m.khatamTarget === 'number' &&
    typeof m.mutabaahByDay === 'object' &&
    m.mutabaahByDay !== null &&
    Array.isArray(m.murajaahLogs) &&
    Array.isArray(m.gameHistory)
  );
}

const VALID_FONT_SIZES: ArabicFontSize[] = ['sm', 'md', 'lg'];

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

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      error: 'Struktur file cadangan tidak dikenali. Data lama tetap aman.',
    };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1) {
    return {
      ok: false,
      error: 'Versi cadangan tidak didukung oleh aplikasi saat ini.',
    };
  }

  if (!Array.isArray(obj.members) || obj.members.length === 0) {
    return {
      ok: false,
      error: 'File cadangan tidak memiliki profil anggota keluarga.',
    };
  }

  if (!obj.members.every(isValidMember)) {
    return {
      ok: false,
      error: 'Sebagian data profil di file cadangan tidak lengkap atau rusak.',
    };
  }

  const members = obj.members as FamilyMember[];
  const activeMemberId =
    typeof obj.activeMemberId === 'string' &&
    members.some((m) => m.id === obj.activeMemberId)
      ? obj.activeMemberId
      : members[0].id;

  const fontSize: ArabicFontSize = VALID_FONT_SIZES.includes(
    obj.arabicFontSize as ArabicFontSize
  )
    ? (obj.arabicFontSize as ArabicFontSize)
    : 'md';

  const normalized: AppState = {
    version: 1,
    activeMemberId,
    ramadanDay: clampRamadanDay(typeof obj.ramadanDay === 'number' ? obj.ramadanDay : 1),
    city: typeof obj.city === 'string' && obj.city.trim() ? obj.city.trim() : 'Jakarta',
    arabicFontSize: fontSize,
    members,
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
