import React, { useEffect } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_HIJRI_YEAR } from '../lib/calendar-months';
import {
  calculateKhatamPlan,
  calculateMemberStreak,
  getCompletedJuzCount,
  getDailyCompletionPercent,
} from '../lib/ramadan-math';
import type { DailyChecklist, PrayerSlot } from '../types/app';

const RAMADAN_CHECKLIST: Array<{ key: keyof DailyChecklist; label: string }> = [
  { key: 'puasa', label: 'Puasa Ramadan' },
  { key: 'subuh', label: 'Shalat Subuh' },
  { key: 'dzuhur', label: 'Shalat Dzuhur' },
  { key: 'ashar', label: 'Shalat Ashar' },
  { key: 'maghrib', label: 'Shalat Maghrib' },
  { key: 'isya', label: 'Shalat Isya' },
  { key: 'tarawih', label: 'Tarawih / Qiyamullail' },
  { key: 'tilawah', label: "Tilawah / Murajaah Al-Qur'an" },
  { key: 'dzikir', label: 'Dzikir Pagi & Petang' },
  { key: 'sedekah', label: 'Sedekah Harian' },
];

const PRAYER_SLOTS: Array<{ id: PrayerSlot; label: string }> = [
  { id: 'subuh', label: 'Subuh' },
  { id: 'dzuhur', label: 'Dzuhur' },
  { id: 'ashar', label: 'Ashar' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isya', label: 'Isya' },
];

interface RamadhanQPageProps {
  onOpenMushafPage: (pageNumber: number) => void;
}

export const RamadhanQPage: React.FC<RamadhanQPageProps> = ({
  onOpenMushafPage,
}) => {
  const {
    state,
    activeMember,
    isRamadanActive,
    setCalendarMonth,
    setRamadanDay,
    updateMemberKhatam,
    toggleChecklistItem,
    toggleKhatamPrayer,
    markNextPageCompleted,
  } = useApp();

  // Ensure Ramadhan Q always tracks Hijriyah Ramadan (month 9)
  useEffect(() => {
    if (!isRamadanActive) {
      setCalendarMonth('hijri', 9, DEFAULT_HIJRI_YEAR);
    }
  }, [isRamadanActive, setCalendarMonth]);

  const day = Math.min(30, Math.max(1, state.ramadanDay));
  const entry = activeMember.mutabaahByDay[day];
  const completionPct = getDailyCompletionPercent(entry);
  const streak = calculateMemberStreak(activeMember.mutabaahByDay, day);
  const completedPages = activeMember.completedPages ?? [];
  const completedJuz = getCompletedJuzCount(activeMember);
  const khatamPlan = calculateKhatamPlan(
    activeMember.khatamTarget,
    activeMember.customPagesPerDay,
    30
  );
  const khatamPct = Math.min(
    100,
    Math.round((completedPages.length / (604 * activeMember.khatamTarget)) * 100)
  );

  const nextUnreadPage = (() => {
    const set = new Set(completedPages);
    for (let p = 1; p <= 604; p++) {
      if (!set.has(p)) return p;
    }
    return 604;
  })();

  return (
    <div className="space-y-5">
      {/* Header Ramadhan Q + Day Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF4C7] px-3 py-0.5 text-xs font-extrabold text-[#B45309]">
            <Moon className="h-3.5 w-3.5 fill-[#F59E0B] text-[#B45309]" />
            RAMADHAN Q • SPESIAL BULAN RAMADHAN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Ramadhan Q — {activeMember.name}
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-[#475569]">
            Target Khatam Ramadhan, Ceklist Ibadah Harian, dan Kalender 30 Hari
            Ramadhan dalam satu tempat.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border-2 border-[#DAE6FC] bg-white p-1.5">
          <button
            type="button"
            onClick={() => setRamadanDay(day - 1)}
            disabled={day <= 1}
            aria-label="Hari Ramadhan sebelumnya"
            className="rounded-full p-2 text-[#475569] hover:bg-[#DBEAFE] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[130px] text-center text-sm font-extrabold text-[#0F172A]">
            Ramadhan Hari {day}
          </span>
          <button
            type="button"
            onClick={() => setRamadanDay(day + 1)}
            disabled={day >= 30}
            aria-label="Hari Ramadhan berikutnya"
            className="rounded-full p-2 text-[#475569] hover:bg-[#DBEAFE] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {day >= 21 && (
        <div className="clay-card-warm flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#78350F]">
          <Sparkles className="h-5 w-5 shrink-0 text-[#F59E0B]" />
          <div>
            <strong>10 Malam Terakhir (Ramadhan Hari ke-{day}):</strong> Perbanyak
            tilawah, qiyamullail, dan doa Lailatul Qadar bersama keluarga.
          </div>
        </div>
      )}

      {/* 1. TARGET KHATAM RAMADHAN */}
      <section className="clay-card-warm space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#B45309]">
              1. TARGET KHATAM RAMADHAN (30 HARI)
            </span>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#0F172A]">
              {completedPages.length} / {604 * activeMember.khatamTarget} Halaman
              ({completedJuz} Juz)
            </h2>
            <p className="text-xs font-bold text-[#78350F]">
              Target {activeMember.khatamTarget}x Khatam • {khatamPlan.pagesPerDay}{' '}
              hal/hari ({khatamPlan.pagesPerPrayer} hal per waktu shalat)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#B45309]">
              <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
              Streak {streak} hr
            </span>
            <span className="rounded-full bg-[#2563EB] px-3 py-1 text-xs font-extrabold text-white">
              {khatamPct}%
            </span>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22C55E] transition-all"
            style={{ width: `${khatamPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {[1, 2, 3].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => updateMemberKhatam(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
                  activeMember.khatamTarget === t
                    ? 'bg-[#2563EB] text-white'
                    : 'border-2 border-[#F6DFB0] bg-white text-[#78350F]'
                }`}
              >
                {t}x Khatam
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => markNextPageCompleted()}
              className="clay-btn-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <Check className="h-4 w-4" />
              Selesai Baca Hal. {nextUnreadPage}
            </button>
            <button
              type="button"
              onClick={() => onOpenMushafPage(nextUnreadPage)}
              className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <BookOpen className="h-4 w-4" />
              Buka Mushaf
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {PRAYER_SLOTS.map((slot) => {
            const checked = Boolean(entry?.khatamPrayers[slot.id]);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => toggleKhatamPrayer(day, slot.id)}
                aria-pressed={checked}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-2 text-center transition-colors ${
                  checked
                    ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                    : 'border-[#F6DFB0] bg-white text-[#475569] hover:border-[#2563EB]'
                }`}
              >
                <span
                  className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full ${
                    checked
                      ? 'bg-[#22C55E] text-white'
                      : 'border-2 border-[#CBD5E1] bg-white'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className="text-xs font-extrabold">{slot.label}</span>
                <span className="text-[10px] font-bold opacity-80">
                  {khatamPlan.pagesPerPrayer} hal
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. CEKLIST IBADAH RAMADHAN */}
      <section className="clay-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#137336]">
              2. CEKLIST IBADAH RAMADHAN
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
              Ibadah Ramadhan Hari ke-{day}
            </h2>
          </div>
          <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#137336]">
            {completionPct}% selesai
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {RAMADAN_CHECKLIST.map((item) => {
            const checked = Boolean(entry?.checklist[item.key]);
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition-colors ${
                  checked
                    ? 'border-[#22C55E] bg-[#DCFCE7]/70'
                    : 'border-[#DAE6FC] bg-[#F0F6FF] hover:border-[#2563EB]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklistItem(day, item.key)}
                  className="h-5 w-5 accent-[#22C55E]"
                />
                <span
                  className={`text-sm font-bold ${
                    checked ? 'text-[#137336]' : 'text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* 3. KALENDER 30 HARI RAMADHAN */}
      <section className="clay-card p-5">
        <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
          3. KALENDER RAMADHAN
        </span>
        <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
          Kalender 30 Hari Ramadhan
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-[#475569]">
          Ketuk tanggal Ramadhan (1–30) untuk melihat atau mengisi ceklist hari
          tersebut. Tanda ★ menandai 10 Malam Terakhir.
        </p>

        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const pct = getDailyCompletionPercent(activeMember.mutabaahByDay[d]);
            const isSelected = d === day;
            const bg =
              pct >= 80
                ? 'bg-[#22C55E] text-white'
                : pct >= 40
                  ? 'bg-[#60A5FA] text-white'
                  : pct > 0
                    ? 'bg-[#DBEAFE] text-[#1842B4]'
                    : 'bg-[#F0F6FF] text-[#475569]';

            return (
              <button
                key={d}
                type="button"
                onClick={() => setRamadanDay(d)}
                aria-label={`Ramadhan hari ${d}`}
                className={`flex flex-col items-center justify-center rounded-2xl py-2 text-xs font-extrabold transition-all ${bg} ${
                  isSelected ? 'ring-2 ring-[#FFA200] ring-offset-1' : ''
                }`}
              >
                <span>{d}</span>
                {d >= 21 && <span className="text-[9px] opacity-90">★</span>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
