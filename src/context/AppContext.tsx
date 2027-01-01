import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  addFamilyMember,
  createEmptyDailyMutabaah,
  deleteFamilyMember,
  exportBackupJson,
  loadAppState,
  parseAndValidateBackup,
  saveAppState,
} from '../lib/storage';
import { DEFAULT_RECITER_ID } from '../lib/audio-service';
import { calculateKhatamPlan, clampRamadanDay } from '../lib/ramadan-math';
import type {
  AgeMode,
  AppState,
  ArabicFontSize,
  DailyChecklist,
  FamilyMember,
  GameSessionResult,
  MemberRole,
  MurajaahQuality,
  PrayerSlot,
  ReciterId,
} from '../types/app';

interface AppContextValue {
  state: AppState;
  activeMember: FamilyMember;
  arabicSizeClass: string;
  selectMember: (memberId: string) => void;
  createMember: (input: {
    name: string;
    role: MemberRole;
    ageMode?: AgeMode;
    avatarColor: string;
    khatamTarget: number;
    customPagesPerDay?: number;
  }) => void;
  removeMember: (memberId: string) => string | undefined;
  updateMemberKhatam: (khatamTarget: number, customPagesPerDay?: number) => void;
  setMemberAgeMode: (ageMode: AgeMode) => void;
  toggleHijaiyahLearned: (letterId: string) => void;
  markAdabCompleted: () => void;
  toggleCompletedPage: (pageNumber: number) => void;
  markNextPageCompleted: () => number;
  setLastReadPage: (pageNumber: number) => void;
  setRamadanDay: (day: number) => void;
  setCity: (city: string) => void;
  setArabicFontSize: (size: ArabicFontSize) => void;
  reciterId: ReciterId;
  setReciterId: (reciterId: ReciterId) => void;
  playtimeLimitMinutes: number;
  setPlaytimeLimitMinutes: (minutes: number) => void;
  autoPlayAudio: boolean;
  setAutoPlayAudio: (enabled: boolean) => void;
  soundEffectsMuted: boolean;
  setSoundEffectsMuted: (muted: boolean) => void;
  toggleChecklistItem: (day: number, key: keyof DailyChecklist) => void;
  toggleKhatamPrayer: (day: number, slot: PrayerSlot) => void;
  setDailyPagesRead: (day: number, pages: number) => void;
  addMurajaahLog: (input: {
    surahNumber: number;
    surahName: string;
    pages: number;
    quality: MurajaahQuality;
    note: string;
    ramadanDay?: number;
  }) => void;
  addMurajaahLogForMember: (
    memberId: string,
    input: {
      surahNumber: number;
      surahName: string;
      pages: number;
      quality: MurajaahQuality;
      note: string;
      ramadanDay?: number;
    }
  ) => void;
  updateMurajaahQuality: (logId: string, quality: MurajaahQuality) => void;
  recordGameSession: (session: Omit<GameSessionResult, 'id' | 'playedAt'>) => void;
  recordGameSessionForMember: (
    memberId: string,
    session: Omit<GameSessionResult, 'id' | 'playedAt'>
  ) => void;
  getBackupString: () => string;
  restoreBackupString: (raw: string) => { ok: true } | { ok: false; error: string };
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
    );
  }, [state.members, state.activeMemberId]);

  const arabicSizeClass =
    state.arabicFontSize === 'sm'
      ? 'arabic-size-sm'
      : state.arabicFontSize === 'lg'
        ? 'arabic-size-lg'
        : 'arabic-size-md';

  const updateMemberById = (
    memberId: string,
    updater: (member: FamilyMember) => FamilyMember
  ) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? updater(m) : m)),
    }));
  };

  const updateActiveMember = (updater: (member: FamilyMember) => FamilyMember) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === prev.activeMemberId ? updater(m) : m
      ),
    }));
  };

  const reciterId: ReciterId = state.reciterId ?? DEFAULT_RECITER_ID;
  const playtimeLimitMinutes = state.playtimeLimitMinutes ?? 0;
  const autoPlayAudio = Boolean(state.autoPlayAudio);
  const soundEffectsMuted = Boolean(state.soundEffectsMuted);

  const value: AppContextValue = {
    state,
    activeMember,
    arabicSizeClass,
    reciterId,
    playtimeLimitMinutes,
    autoPlayAudio,
    soundEffectsMuted,

    selectMember(memberId) {
      setState((prev) =>
        prev.members.some((m) => m.id === memberId)
          ? { ...prev, activeMemberId: memberId }
          : prev
      );
    },

    createMember(input) {
      setState((prev) => addFamilyMember(prev, input));
    },

    removeMember(memberId) {
      const check = deleteFamilyMember(state, memberId);
      if (check.error) {
        return check.error;
      }
      setState((prev) => deleteFamilyMember(prev, memberId).state);
      return undefined;
    },

    updateMemberKhatam(khatamTarget, customPagesPerDay) {
      updateActiveMember((member) => ({
        ...member,
        khatamTarget: Math.max(1, Math.min(10, Math.round(khatamTarget) || 1)),
        customPagesPerDay:
          customPagesPerDay && customPagesPerDay > 0
            ? Math.round(customPagesPerDay)
            : undefined,
      }));
    },

    setMemberAgeMode(ageMode) {
      updateActiveMember((member) => ({
        ...member,
        ageMode,
      }));
    },

    toggleHijaiyahLearned(letterId) {
      updateActiveMember((member) => {
        const current = member.learnedHijaiyah ?? [];
        const exists = current.includes(letterId);
        const next = exists
          ? current.filter((id) => id !== letterId)
          : [...current, letterId];
        return {
          ...member,
          learnedHijaiyah: next,
          stars: !exists ? (member.stars ?? 0) + 1 : member.stars ?? 0,
        };
      });
    },

    markAdabCompleted() {
      updateActiveMember((member) => ({
        ...member,
        adabCompleted: true,
        stars: member.adabCompleted ? member.stars ?? 0 : (member.stars ?? 0) + 3,
      }));
    },

    toggleCompletedPage(pageNumber) {
      const safePage = Math.max(1, Math.min(604, Math.round(pageNumber)));
      const d = clampRamadanDay(state.ramadanDay);
      updateActiveMember((member) => {
        const currentPages = member.completedPages ?? [];
        const exists = currentPages.includes(safePage);
        const nextPages = exists
          ? currentPages.filter((p) => p !== safePage)
          : [...currentPages, safePage].sort((a, b) => a - b);

        const currentDay = member.mutabaahByDay[d] ?? createEmptyDailyMutabaah(d);
        const nextDailyRead = Math.max(
          0,
          (currentDay.pagesRead || 0) + (exists ? -1 : 1)
        );

        return {
          ...member,
          completedPages: nextPages,
          lastReadPage: exists ? member.lastReadPage ?? 1 : safePage,
          mutabaahByDay: {
            ...member.mutabaahByDay,
            [d]: {
              ...currentDay,
              pagesRead: nextDailyRead,
              checklist: {
                ...currentDay.checklist,
                tilawah: nextDailyRead > 0 ? true : currentDay.checklist.tilawah,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },

    markNextPageCompleted() {
      const done = new Set(activeMember.completedPages ?? []);
      let next = 1;
      while (next <= 604 && done.has(next)) {
        next += 1;
      }
      if (next <= 604) {
        value.toggleCompletedPage(next);
      }
      return Math.min(604, next);
    },

    setLastReadPage(pageNumber) {
      const safePage = Math.max(1, Math.min(604, Math.round(pageNumber) || 1));
      updateActiveMember((member) => ({
        ...member,
        lastReadPage: safePage,
      }));
    },

    setRamadanDay(day) {
      setState((prev) => ({ ...prev, ramadanDay: clampRamadanDay(day) }));
    },

    setCity(city) {
      const cleaned = city.trim();
      if (!cleaned) return;
      setState((prev) => ({ ...prev, city: cleaned }));
    },

    setArabicFontSize(size) {
      setState((prev) => ({ ...prev, arabicFontSize: size }));
    },

    setReciterId(nextReciterId) {
      setState((prev) => ({ ...prev, reciterId: nextReciterId }));
    },

    setPlaytimeLimitMinutes(minutes) {
      const safe = Math.max(0, Math.min(180, Math.round(minutes) || 0));
      setState((prev) => ({ ...prev, playtimeLimitMinutes: safe }));
    },

    setAutoPlayAudio(enabled) {
      setState((prev) => ({ ...prev, autoPlayAudio: enabled }));
    },

    setSoundEffectsMuted(muted) {
      setState((prev) => ({ ...prev, soundEffectsMuted: muted }));
    },

    toggleChecklistItem(day, key) {
      const d = clampRamadanDay(day);
      updateActiveMember((member) => {
        const current = member.mutabaahByDay[d] ?? createEmptyDailyMutabaah(d);
        return {
          ...member,
          mutabaahByDay: {
            ...member.mutabaahByDay,
            [d]: {
              ...current,
              checklist: {
                ...current.checklist,
                [key]: !current.checklist[key],
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },

    toggleKhatamPrayer(day, slot) {
      const d = clampRamadanDay(day);
      updateActiveMember((member) => {
        const current = member.mutabaahByDay[d] ?? createEmptyDailyMutabaah(d);
        const nextChecked = !current.khatamPrayers[slot];
        const nextPrayers = {
          ...current.khatamPrayers,
          [slot]: nextChecked,
        };
        const plan = calculateKhatamPlan(
          member.khatamTarget,
          member.customPagesPerDay
        );
        const checkedSlots = Object.values(nextPrayers).filter(Boolean).length;
        const delta = nextChecked ? plan.pagesPerPrayer : -plan.pagesPerPrayer;
        const nextPages = Math.max(0, (current.pagesRead || 0) + delta);

        return {
          ...member,
          mutabaahByDay: {
            ...member.mutabaahByDay,
            [d]: {
              ...current,
              khatamPrayers: nextPrayers,
              pagesRead: nextPages,
              checklist: {
                ...current.checklist,
                tilawah: checkedSlots > 0 || nextPages > 0 ? true : current.checklist.tilawah,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },

    setDailyPagesRead(day, pages) {
      const d = clampRamadanDay(day);
      const safePages = Math.max(0, Math.min(200, Math.round(pages) || 0));
      updateActiveMember((member) => {
        const current = member.mutabaahByDay[d] ?? createEmptyDailyMutabaah(d);
        return {
          ...member,
          mutabaahByDay: {
            ...member.mutabaahByDay,
            [d]: {
              ...current,
              pagesRead: safePages,
              checklist: {
                ...current.checklist,
                tilawah: safePages > 0 ? true : current.checklist.tilawah,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },

    addMurajaahLog(input) {
      value.addMurajaahLogForMember(state.activeMemberId, input);
    },

    addMurajaahLogForMember(memberId, input) {
      const d = clampRamadanDay(input.ramadanDay ?? state.ramadanDay);
      updateMemberById(memberId, (member) => {
        const newLog = {
          id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          ramadanDay: d,
          surahNumber: input.surahNumber,
          surahName: input.surahName,
          pages: Math.max(0, input.pages),
          quality: input.quality,
          note: input.note.trim(),
          createdAt: new Date().toISOString(),
        };
        const current = member.mutabaahByDay[d] ?? createEmptyDailyMutabaah(d);
        return {
          ...member,
          murajaahLogs: [newLog, ...member.murajaahLogs],
          mutabaahByDay: {
            ...member.mutabaahByDay,
            [d]: {
              ...current,
              pagesRead: current.pagesRead + Math.max(0, Math.round(input.pages)),
              checklist: {
                ...current.checklist,
                tilawah: true,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },

    updateMurajaahQuality(logId, quality) {
      updateActiveMember((member) => ({
        ...member,
        murajaahLogs: member.murajaahLogs.map((l) =>
          l.id === logId ? { ...l, quality } : l
        ),
      }));
    },

    recordGameSession(session) {
      value.recordGameSessionForMember(state.activeMemberId, session);
    },

    recordGameSessionForMember(memberId, session) {
      updateMemberById(memberId, (member) => ({
        ...member,
        stars: (member.stars ?? 0) + (session.starsEarned ?? 0),
        gameHistory: [
          {
            ...session,
            id: `game_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            playedAt: new Date().toISOString(),
          },
          ...member.gameHistory.slice(0, 49),
        ],
      }));
    },

    getBackupString() {
      return exportBackupJson(state);
    },

    restoreBackupString(raw) {
      const parsed = parseAndValidateBackup(raw);
      if (!parsed.ok) {
        return { ok: false, error: parsed.error };
      }
      setState(parsed.state);
      return { ok: true };
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
