import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_HIJRI_YEAR,
  DEFAULT_MASEHI_YEAR,
  getMonthsForSystem,
} from '../lib/calendar-months';
import { getJuzForPage, getPageRangeForJuz } from '../lib/quran-service';
import {
  calculateKhatamPlan,
  calculateMemberStreak,
  getCompletedJuzCount,
} from '../lib/ramadan-math';
import type { GameLaunchPreset, PrayerSlot } from '../types/app';
import { MutabaahPage } from './MutabaahPage';

const PRAYER_SLOTS: Array<{ id: PrayerSlot; label: string }> = [
  { id: 'subuh', label: 'Subuh' },
  { id: 'dzuhur', label: 'Dzuhur' },
  { id: 'ashar', label: 'Ashar' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isya', label: 'Isya' },
];

interface KhatamPageProps {
  onLaunchGame: (preset: GameLaunchPreset) => void;
  onOpenMushafPage: (pageNumber: number) => void;
}

export const KhatamPage: React.FC<KhatamPageProps> = ({
  onLaunchGame,
  onOpenMushafPage,
}) => {
  const {
    state,
    activeMember,
    calendarSystem,
    selectedMonth,
    selectedYear,
    activeMonthLabel,
    daysInActiveMonth,
    setCalendarMonth,
    updateMemberKhatam,
    toggleKhatamPrayer,
    toggleCompletedPage,
    markNextPageCompleted,
  } = useApp();

  const [subTab, setSubTab] = useState<'khatam' | 'mutabaah'>('khatam');
  const [trackingMode, setTrackingMode] = useState<'per_halaman' | 'lima_waktu'>(
    'per_halaman'
  );

  const monthOptions = getMonthsForSystem(calendarSystem);
  const completedPages = activeMember.completedPages ?? [];
  const completedSet = useMemo(() => new Set(completedPages), [completedPages]);

  const nextUnreadPage = useMemo(() => {
    for (let p = 1; p <= 604; p++) {
      if (!completedSet.has(p)) return p;
    }
    return 604;
  }, [completedSet]);

  const [selectedJuz, setSelectedJuz] = useState<number>(() =>
    getJuzForPage(nextUnreadPage)
  );
  const [justCheckedPage, setJustCheckedPage] = useState<number | null>(null);

  const juzRange = getPageRangeForJuz(selectedJuz);
  const pagesInSelectedJuz = Array.from(
    { length: juzRange.end - juzRange.start + 1 },
    (_, i) => juzRange.start + i
  );

  const khatamPlan = calculateKhatamPlan(
    activeMember.khatamTarget,
    activeMember.customPagesPerDay,
    daysInActiveMonth
  );
  const todayEntry = activeMember.mutabaahByDay[state.ramadanDay];
  const streak = calculateMemberStreak(
    activeMember.mutabaahByDay,
    state.ramadanDay
  );
  const completedJuz = getCompletedJuzCount(activeMember);
  const overallPagePct = Math.min(
    100,
    Math.round((completedPages.length / 604) * 100)
  );

  const handleCompleteOnePage = () => {
    const marked = markNextPageCompleted();
    setJustCheckedPage(marked);
    setSelectedJuz(getJuzForPage(Math.min(604, marked + 1)));
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full bg-[#FEF4C7] px-3 py-0.5 text-xs font-extrabold text-[#B45309]">
          MENU UTAMA TARGET KHATAM BULANAN & MUTABA'AH
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Target Khatam {activeMonthLabel} — {activeMember.name}
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-[#475569]">
          Target khatam aktif untuk setiap bulan (Hijriyah & Masehi). Centang
          setelah selesai baca 1 halaman (604 halaman Mushaf Madinah) atau per 5
          waktu shalat.
        </p>
      </div>

      {/* Monthly Hijriyah & Masehi Calendar Selector */}
      <section
        aria-label="Pilih bulan target khatam"
        className="clay-card flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#2563EB]">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-extrabold text-[#1842B4]">
              PERIODE BULAN TARGET KHATAM
            </div>
            <div className="font-display text-base font-extrabold text-[#0F172A]">
              {activeMonthLabel}{' '}
              <span className="text-xs font-bold text-[#475569]">
                ({daysInActiveMonth} hari)
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-[#F0F6FF] p-1"
            role="group"
            aria-label="Pilih sistem kalender"
          >
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  'hijri',
                  calendarSystem === 'hijri' ? selectedMonth : 9,
                  DEFAULT_HIJRI_YEAR
                )
              }
              aria-pressed={calendarSystem === 'hijri'}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                calendarSystem === 'hijri'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569]'
              }`}
            >
              Hijriyah
            </button>
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  'masehi',
                  calendarSystem === 'masehi'
                    ? selectedMonth
                    : new Date().getMonth() + 1,
                  DEFAULT_MASEHI_YEAR
                )
              }
              aria-pressed={calendarSystem === 'masehi'}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                calendarSystem === 'masehi'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#475569]'
              }`}
            >
              Masehi
            </button>
          </div>

          <label htmlFor="khatam-month-select" className="sr-only">
            Pilih bulan
          </label>
          <select
            id="khatam-month-select"
            value={selectedMonth}
            onChange={(e) =>
              setCalendarMonth(
                calendarSystem,
                Number(e.target.value),
                selectedYear
              )
            }
            className="rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-1.5 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
          >
            {monthOptions.map((m) => (
              <option key={m.index} value={m.index}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1 rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-1.5 py-1">
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  calendarSystem,
                  selectedMonth,
                  selectedYear - 1
                )
              }
              aria-label="Tahun sebelumnya"
              className="rounded-lg p-1 text-[#475569] hover:bg-white"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[54px] text-center text-xs font-extrabold text-[#0F172A]">
              {selectedYear}
              {calendarSystem === 'hijri' ? ' H' : ''}
            </span>
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  calendarSystem,
                  selectedMonth,
                  selectedYear + 1
                )
              }
              aria-label="Tahun berikutnya"
              className="rounded-lg p-1 text-[#475569] hover:bg-white"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Top Sub-tab Switcher: Target Khatam vs Mutaba'ah & Rapor */}
      <div className="grid grid-cols-2 gap-2.5 rounded-3xl border-[3px] border-[#DAE6FC] bg-white p-2">
        <button
          type="button"
          onClick={() => setSubTab('khatam')}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold sm:text-base ${
            subTab === 'khatam'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F0F6FF]'
          }`}
        >
          <Target className="h-4 w-4" />
          Target Khatam ({completedPages.length}/604 hal)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('mutabaah')}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold sm:text-base ${
            subTab === 'mutabaah'
              ? 'bg-[#22C55E] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#DCFCE7]/50'
          }`}
        >
          <CalendarCheck className="h-4 w-4" />
          Mutaba'ah & Rapor
        </button>
      </div>

      {subTab === 'mutabaah' ? (
        <MutabaahPage onLaunchGame={onLaunchGame} />
      ) : (
        <div className="space-y-5">
          {/* Khatam Overview Card */}
          <section className="clay-card-warm p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display text-2xl font-extrabold text-[#0F172A]">
                  {completedPages.length} / 604 Halaman Selesai
                </div>
                <p className="text-xs font-bold text-[#78350F]">
                  Setara {completedJuz} Juz • Target {activeMember.khatamTarget}x
                  khatam di {activeMonthLabel} ({khatamPlan.pagesPerDay} hal/hari)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#B45309]">
                  <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                  Streak {streak} hr
                </span>
                <span className="rounded-full bg-[#2563EB] px-3 py-1 text-xs font-extrabold text-white">
                  {overallPagePct}%
                </span>
              </div>
            </div>

            <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22C55E] transition-all"
                style={{ width: `${overallPagePct}%` }}
              />
            </div>

            {/* Target Khatam Multiplier */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {[1, 2, 3].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateMemberKhatam(t)}
                  className={`rounded-full px-4 py-1.5 text-xs font-extrabold ${
                    activeMember.khatamTarget === t
                      ? 'bg-[#2563EB] text-white'
                      : 'border-2 border-[#F6DFB0] bg-white text-[#78350F]'
                  }`}
                >
                  Target {t}x Khatam
                </button>
              ))}
            </div>
          </section>

          {/* Tracking Mode Toggle: Per 1 Halaman vs 5 Waktu Shalat */}
          <section className="clay-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Pilih Cara Centang Bacaan
              </h2>
              <div className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-[#F0F6FF] p-1">
                <button
                  type="button"
                  onClick={() => setTrackingMode('per_halaman')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                    trackingMode === 'per_halaman'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  Centang Per 1 Halaman
                </button>
                <button
                  type="button"
                  onClick={() => setTrackingMode('lima_waktu')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                    trackingMode === 'lima_waktu'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  Centang 5 Waktu Shalat
                </button>
              </div>
            </div>

            {trackingMode === 'per_halaman' ? (
              <div className="mt-4 space-y-4">
                {/* 1-Tap Selesai Baca 1 Halaman CTA */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#93C5FD] bg-[#DBEAFE]/45 p-4">
                  <div>
                    <div className="text-xs font-extrabold text-[#1842B4]">
                      HALAMAN BERIKUTNYA UNTUK DIBACA
                    </div>
                    <div className="font-display text-xl font-extrabold text-[#0F172A]">
                      Halaman {nextUnreadPage} (Juz {getJuzForPage(nextUnreadPage)})
                    </div>
                    {justCheckedPage && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#137336]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Alhamdulillah! Halaman {justCheckedPage} sudah dicentang selesai.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCompleteOnePage}
                      className="clay-btn-cta inline-flex items-center gap-2 px-5 py-3 text-sm"
                    >
                      <Check className="h-4 w-4" />
                      Selesai Baca 1 Halaman (Hal. {nextUnreadPage})
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenMushafPage(nextUnreadPage)}
                      className="clay-btn-primary inline-flex items-center gap-2 px-4 py-3 text-sm"
                    >
                      <BookOpen className="h-4 w-4" />
                      Baca di Mushaf
                    </button>
                  </div>
                </div>

                {/* Juz Picker + Interactive 20-Page Checklist Grid */}
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="khatam-juz-picker"
                      className="text-xs font-extrabold text-[#0F172A]"
                    >
                      Pilih Juz untuk Centang Halaman (Mushaf Madinah 604 Hal):
                    </label>
                    <select
                      id="khatam-juz-picker"
                      value={selectedJuz}
                      onChange={(e) => setSelectedJuz(Number(e.target.value))}
                      className="rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-1.5 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
                    >
                      {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => {
                        const r = getPageRangeForJuz(j);
                        return (
                          <option key={j} value={j}>
                            Juz {j} (Hal. {r.start}–{r.end})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                    {pagesInSelectedJuz.map((pageNum) => {
                      const done = completedSet.has(pageNum);
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => toggleCompletedPage(pageNum)}
                          aria-pressed={done}
                          aria-label={`Centang halaman ${pageNum}`}
                          className={`flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 text-xs font-extrabold transition-all ${
                            done
                              ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                              : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#334155] hover:border-[#2563EB]'
                          }`}
                        >
                          <span>{pageNum}</span>
                          <span className="mt-0.5 text-[10px]">
                            {done ? '✓' : 'Hal'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-semibold text-[#475569]">
                  Centang tiap selesai shalat fardhu hari ke-{state.ramadanDay} (
                  {khatamPlan.pagesPerPrayer} halaman per shalat ={' '}
                  {khatamPlan.pagesPerDay} halaman/hari):
                </p>
                <div className="grid grid-cols-5 gap-2.5">
                  {PRAYER_SLOTS.map((slot) => {
                    const checked = Boolean(todayEntry?.khatamPrayers[slot.id]);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() =>
                          toggleKhatamPrayer(state.ramadanDay, slot.id)
                        }
                        aria-pressed={checked}
                        className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-3 text-center transition-colors ${
                          checked
                            ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                            : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#475569] hover:border-[#2563EB]'
                        }`}
                      >
                        <span
                          className={`mb-1.5 flex h-7 w-7 items-center justify-center rounded-full ${
                            checked
                              ? 'bg-[#22C55E] text-white'
                              : 'border-2 border-[#C7DAFA] bg-white'
                          }`}
                        >
                          {checked && <Check className="h-4 w-4" />}
                        </span>
                        <span className="text-xs font-extrabold">{slot.label}</span>
                        <span className="text-[11px] font-bold opacity-80">
                          {khatamPlan.pagesPerPrayer} hal
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
