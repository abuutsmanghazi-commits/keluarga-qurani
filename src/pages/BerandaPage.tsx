import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Flame,
  Gamepad2,
  MapPin,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INDONESIA_CITIES, getFallbackTimingsForCity } from '../data/indonesia-cities';
import {
  fetchPrayerTimings,
  getNextRamadanMilestone,
} from '../lib/prayer-service';
import {
  buildFamilyTodaySummary,
  calculateKhatamPlan,
  calculateMemberStreak,
  getCompletedJuzCount,
  getCurrentJuzForMember,
} from '../lib/ramadan-math';
import type { GameLaunchPreset, NavTab, PrayerSlot, PrayerTimings } from '../types/app';

const PRAYER_SLOTS: Array<{ id: PrayerSlot; label: string }> = [
  { id: 'subuh', label: 'Subuh' },
  { id: 'dzuhur', label: 'Dzuhur' },
  { id: 'ashar', label: 'Ashar' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isya', label: 'Isya' },
];

interface BerandaPageProps {
  onNavigate: (tab: NavTab, preset?: GameLaunchPreset) => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({ onNavigate }) => {
  const {
    state,
    activeMember,
    setCity,
    setRamadanDay,
    toggleKhatamPrayer,
  } = useApp();

  const [timings, setTimings] = useState<PrayerTimings>(() =>
    getFallbackTimingsForCity(state.city)
  );
  const [prayerSource, setPrayerSource] = useState<'cache' | 'network' | 'fallback'>(
    'fallback'
  );
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let active = true;
    fetchPrayerTimings(state.city, new Date()).then((res) => {
      if (!active) return;
      setTimings(res.timings);
      setPrayerSource(res.source);
    });
    return () => {
      active = false;
    };
  }, [state.city]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const milestone = useMemo(
    () => getNextRamadanMilestone(timings, now),
    [timings, now]
  );

  const khatamPlan = useMemo(
    () =>
      calculateKhatamPlan(
        activeMember.khatamTarget,
        activeMember.customPagesPerDay
      ),
    [activeMember.khatamTarget, activeMember.customPagesPerDay]
  );

  const todayEntry = activeMember.mutabaahByDay[state.ramadanDay];
  const completedJuz = getCompletedJuzCount(activeMember);
  const currentJuz = getCurrentJuzForMember(activeMember, state.ramadanDay);
  const streak = calculateMemberStreak(
    activeMember.mutabaahByDay,
    state.ramadanDay
  );
  const familySummary = useMemo(
    () => buildFamilyTodaySummary(state.members, state.ramadanDay),
    [state.members, state.ramadanDay]
  );

  const isLastTenNights = state.ramadanDay >= 21;
  const pagesToday = todayEntry?.pagesRead ?? 0;
  const targetTotalJuz = Math.max(30, activeMember.khatamTarget * 30);
  const khatamProgressPct = Math.min(
    100,
    Math.round((completedJuz / targetTotalJuz) * 100)
  );

  return (
    <div className="space-y-5">
      {/* Ramadan Horizon Banner — single bold focal hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#145346] p-5 text-white shadow-sm sm:p-7">
        {/* Subtle geometric arch & crescent watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 text-[#E6C37A]/12"
          fill="currentColor"
        >
          <path d="M138 30C92 38 58 78 58 126C58 179 101 222 154 222C175 222 195 215 211 204C190 233 156 250 118 250C55 250 4 199 4 136C4 77 49 28 106 22C117 21 128 25 138 30Z" />
        </svg>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="beranda-ramadan-day" className="sr-only">
              Pilih hari Ramadan
            </label>
            <select
              id="beranda-ramadan-day"
              value={state.ramadanDay}
              onChange={(e) => setRamadanDay(Number(e.target.value))}
              className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white outline-none focus:border-[#E6C37A]"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d} className="text-[#132520]">
                  Ramadan Hari ke-{d}
                </option>
              ))}
            </select>

            {isLastTenNights && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#B8862B] px-2.5 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                10 Malam Terakhir
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-2.5 py-1">
            <MapPin className="h-3.5 w-3.5 text-[#E6C37A]" />
            <label htmlFor="city-selector" className="sr-only">
              Pilih kota imsakiyah
            </label>
            <select
              id="city-selector"
              value={state.city}
              onChange={(e) => setCity(e.target.value)}
              className="bg-transparent text-sm font-medium text-white outline-none"
            >
              {INDONESIA_CITIES.map((city) => (
                <option key={city} value={city} className="text-[#132520]">
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="relative mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-[#D6E8E2]">{milestone.label}</p>
            <div
              data-testid="ramadan-countdown"
              className="mt-1 font-editorial text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl"
            >
              {milestone.formatted}
            </div>
            <p className="mt-1 text-xs text-[#C5DDD5]">
              {milestone.targetName} pukul {milestone.targetTime} waktu setempat
              {prayerSource === 'fallback' && (
                <span className="ml-2 inline-flex items-center gap-1 text-[#E6C37A]">
                  <WifiOff className="h-3 w-3" />
                  Jadwal estimasi offline
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onNavigate('game', {
                  scopeType: currentJuz === 30 ? 'juz30' : 'juz',
                  juz: currentJuz,
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#E6C37A] px-4 py-2.5 text-sm font-semibold text-[#132520] hover:bg-[#edd297]"
            >
              <Gamepad2 className="h-4 w-4" />
              Latih Game Juz {currentJuz}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('doa')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20"
            >
              <BookOpen className="h-4 w-4" />
              Doa Ramadan
            </button>
          </div>
        </div>

        {/* 6-time Imsakiyah strip */}
        <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 sm:grid-cols-6">
          {[
            { label: 'Imsak', time: timings.Imsak },
            { label: 'Subuh', time: timings.Fajr },
            { label: 'Dzuhur', time: timings.Dhuhr },
            { label: 'Ashar', time: timings.Asr },
            { label: 'Maghrib', time: timings.Maghrib },
            { label: 'Isya', time: timings.Isha },
          ].map((item) => {
            const isTarget =
              item.label.toLowerCase() === milestone.targetName.toLowerCase();
            return (
              <div
                key={item.label}
                className={`rounded-xl px-2.5 py-2 text-center ${
                  isTarget
                    ? 'bg-white/20 ring-1 ring-[#E6C37A]'
                    : 'bg-white/8'
                }`}
              >
                <div className="text-xs text-[#CFE4DD]">{item.label}</div>
                <div className="mt-0.5 text-sm font-semibold tabular-nums text-white">
                  {item.time}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main 2-column grid on desktop */}
      <div className="grid gap-5 md:grid-cols-5">
        {/* Khatam per-prayer tracker */}
        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5 md:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-editorial text-lg font-semibold text-[#132520]">
                Target Khatam {activeMember.name}
              </h2>
              <p className="mt-0.5 text-sm text-[#526860]">
                Target {activeMember.khatamTarget}x khatam ({khatamPlan.pagesPerDay}{' '}
                halaman/hari, sekitar {khatamPlan.pagesPerPrayer} halaman tiap selesai
                shalat)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#FBF4E4] px-2.5 py-1 text-xs font-semibold text-[#8A6118]">
              <Flame className="h-3.5 w-3.5 text-[#B8862B]" />
              {streak} hari
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-[#526860]">
              <span>
                Progres Ramadan: {completedJuz} / {targetTotalJuz} Juz
              </span>
              <span className="font-semibold text-[#145346]">
                {khatamProgressPct}%
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF3EE]">
              <div
                className="h-full rounded-full bg-[#145346] transition-all"
                style={{ width: `${khatamProgressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#132520]">
                Centang Tilawah Hari ke-{state.ramadanDay} ({pagesToday}/
                {khatamPlan.pagesPerDay} hal)
              </span>
              <button
                type="button"
                onClick={() => onNavigate('mutabaah')}
                className="text-xs font-semibold text-[#145346] underline-offset-2 hover:underline"
              >
                Buka Mutaba'ah lengkap
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {PRAYER_SLOTS.map((slot) => {
                const checked = Boolean(todayEntry?.khatamPrayers[slot.id]);
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => toggleKhatamPrayer(state.ramadanDay, slot.id)}
                    aria-pressed={checked}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors ${
                      checked
                        ? 'border-[#145346] bg-[#EDF3EE] text-[#145346]'
                        : 'border-[#DCE4DC] bg-[#F6F8F5] text-[#526860] hover:border-[#145346]/40'
                    }`}
                  >
                    <span
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full ${
                        checked
                          ? 'bg-[#145346] text-white'
                          : 'border border-[#DCE4DC] bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="text-xs font-semibold">{slot.label}</span>
                    <span className="text-[11px] opacity-80">
                      {khatamPlan.pagesPerPrayer} hal
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Family Today Warm Board */}
        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-[#145346]" />
              <h2 className="font-editorial text-lg font-semibold text-[#132520]">
                Keluarga Hari Ini
              </h2>
            </div>
            <span className="text-xs text-[#526860]">
              {state.members.length} profil
            </span>
          </div>

          <p className="mt-1 text-xs text-[#526860]">
            Saling menyemangati ibadah di rumah hari ke-{state.ramadanDay}.
          </p>

          <div className="mt-4 space-y-3">
            {familySummary.map((item) => (
              <div
                key={item.memberId}
                className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: item.avatarColor }}
                    >
                      {item.memberName.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#132520]">
                        {item.memberName}
                      </div>
                      <div className="text-xs text-[#526860]">
                        Tilawah {item.pagesToday}/{item.targetPagesPerDay} hal
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-[#145346]">
                      {item.checklistPercent}% ibadah
                    </div>
                    <div className="text-[11px] text-[#526860]">
                      Streak {item.streak} hr
                    </div>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#1B7A56]"
                    style={{ width: `${item.checklistPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
