import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Flame,
  Gamepad2,
  GraduationCap,
  MapPin,
  Moon,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Users,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  INDONESIA_CITIES,
  getFallbackTimingsForCity,
} from '../data/indonesia-cities';
import {
  DEFAULT_HIJRI_YEAR,
  DEFAULT_MASEHI_YEAR,
  getMonthsForSystem,
} from '../lib/calendar-months';
import {
  fetchPrayerTimings,
  getSalaamPrayerPhase,
} from '../lib/prayer-service';
import {
  buildFamilyTodaySummary,
  calculateKhatamPlan,
  calculateMemberStreak,
  getCompletedJuzCount,
  getCurrentJuzForMember,
} from '../lib/ramadan-math';
import { getUnlockedStickers } from '../lib/rewards';
import type {
  GameLaunchPreset,
  NavTab,
  PrayerSkyPhase,
  PrayerSlot,
  PrayerTimings,
} from '../types/app';

const PRAYER_SLOTS: Array<{ id: PrayerSlot; label: string }> = [
  { id: 'subuh', label: 'Subuh' },
  { id: 'dzuhur', label: 'Dzuhur' },
  { id: 'ashar', label: 'Ashar' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isya', label: 'Isya' },
];

const SKY_THEMES: Record<
  PrayerSkyPhase,
  {
    label: string;
    gradient: string;
    cloudColor: string;
    showStars: boolean;
    celestial: 'dawn' | 'sun_high' | 'sun_low' | 'sunset' | 'moon';
    iconColor: string;
  }
> = {
  subuh: {
    label: 'Subuh',
    gradient: 'linear-gradient(180deg, #0B1E33 0%, #163B60 55%, #235884 100%)',
    cloudColor: 'rgba(147, 197, 253, 0.16)',
    showStars: true,
    celestial: 'dawn',
    iconColor: '#FDE68A',
  },
  dzuhur: {
    label: 'Dzuhur',
    gradient: 'linear-gradient(180deg, #0E7AE6 0%, #3A9BF4 55%, #7CC4FA 100%)',
    cloudColor: 'rgba(255, 255, 255, 0.30)',
    showStars: false,
    celestial: 'sun_high',
    iconColor: '#FDE047',
  },
  ashar: {
    label: 'Ashar',
    gradient: 'linear-gradient(180deg, #456B85 0%, #8CA09A 45%, #E8C688 100%)',
    cloudColor: 'rgba(255, 247, 230, 0.28)',
    showStars: false,
    celestial: 'sun_low',
    iconColor: '#FDE68A',
  },
  maghrib: {
    label: 'Maghrib',
    gradient: 'linear-gradient(180deg, #26285A 0%, #7E356B 55%, #D9704A 100%)',
    cloudColor: 'rgba(253, 186, 116, 0.20)',
    showStars: true,
    celestial: 'sunset',
    iconColor: '#DDD6FE',
  },
  isya: {
    label: 'Isya',
    gradient: 'linear-gradient(180deg, #06111E 0%, #0A2545 55%, #124378 100%)',
    cloudColor: 'rgba(147, 197, 253, 0.12)',
    showStars: true,
    celestial: 'moon',
    iconColor: '#E0E7FF',
  },
};

function formatIndonesianDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

interface BerandaPageProps {
  onNavigate: (tab: NavTab, preset?: GameLaunchPreset) => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({ onNavigate }) => {
  const {
    state,
    activeMember,
    calendarSystem,
    selectedMonth,
    selectedYear,
    activeMonthKey,
    activeMonthLabel,
    daysInActiveMonth,
    isRamadanActive,
    setCalendarMonth,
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
  const [previewPhase, setPreviewPhase] = useState<PrayerSkyPhase | null>(null);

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

  const salaamState = useMemo(
    () => getSalaamPrayerPhase(timings, now),
    [timings, now]
  );

  const activeSkyPhase = previewPhase ?? salaamState.phase;
  const sky = SKY_THEMES[activeSkyPhase];

  const khatamPlan = useMemo(
    () =>
      calculateKhatamPlan(
        activeMember.khatamTarget,
        activeMember.customPagesPerDay,
        daysInActiveMonth
      ),
    [activeMember.khatamTarget, activeMember.customPagesPerDay, daysInActiveMonth]
  );

  const monthOptions = getMonthsForSystem(calendarSystem);
  const todayEntry = activeMember.mutabaahByDay[state.ramadanDay];
  const completedJuz = getCompletedJuzCount(activeMember);
  const currentJuz = getCurrentJuzForMember(activeMember, state.ramadanDay);
  const streak = calculateMemberStreak(
    activeMember.mutabaahByDay,
    state.ramadanDay
  );
  const scopedMembers = useMemo(
    () =>
      state.members.map((m) => ({
        ...m,
        completedPages:
          m.khatamPagesByMonth?.[activeMonthKey] ??
          (activeMonthKey === 'hijri-1448-09' ? m.completedPages ?? [] : []),
        mutabaahByDay:
          m.mutabaahByMonth?.[activeMonthKey] ??
          (activeMonthKey === 'hijri-1448-09' ? m.mutabaahByDay : {}),
      })),
    [state.members, activeMonthKey]
  );
  const familySummary = useMemo(
    () => buildFamilyTodaySummary(scopedMembers, state.ramadanDay),
    [scopedMembers, state.ramadanDay]
  );
  const stickers = useMemo(
    () => getUnlockedStickers(activeMember),
    [activeMember]
  );

  const isLastTenNights = isRamadanActive && state.ramadanDay >= 21;
  const pagesToday = todayEntry?.pagesRead ?? 0;
  const targetTotalJuz = Math.max(30, activeMember.khatamTarget * 30);
  const khatamProgressPct = Math.min(
    100,
    Math.round((completedJuz / targetTotalJuz) * 100)
  );

  const scheduleRows = [
    { key: 'imsak', label: 'Imsak', time: timings.Imsak },
    { key: 'subuh', label: 'Subuh', time: timings.Fajr },
    { key: 'syuruq', label: 'Syuruq', time: timings.Sunrise ?? '05:56' },
    { key: 'dzuhur', label: 'Dzuhur', time: timings.Dhuhr },
    { key: 'ashar', label: 'Ashar', time: timings.Asr },
    { key: 'maghrib', label: 'Maghrib', time: timings.Maghrib },
    { key: 'isya', label: 'Isya', time: timings.Isha },
  ];

  const renderPhaseIcon = () => {
    const cls = 'h-7 w-7';
    if (activeSkyPhase === 'subuh') return <Sunrise className={cls} style={{ color: sky.iconColor }} />;
    if (activeSkyPhase === 'dzuhur') return <Sun className={cls} style={{ color: sky.iconColor }} />;
    if (activeSkyPhase === 'ashar') return <Sunset className={cls} style={{ color: sky.iconColor }} />;
    return <Moon className={cls} style={{ color: sky.iconColor }} />;
  };

  return (
    <div className="space-y-6">
      {/* S-SALAAM INSPIRED 5-PHASE DYNAMIC SKY PRAYER HERO */}
      <section
        aria-label="Jadwal Waktu Sholat"
        className="overflow-hidden rounded-[32px] border-[3px] border-[#DAE6FC] bg-white shadow-[0_10px_0_#C7DAFA,0_24px_40px_rgba(37,99,235,0.14)]"
      >
        {/* Atmospheric Sky Canvas */}
        <div
          className="relative overflow-hidden px-5 pb-16 pt-5 text-white transition-all duration-500 sm:px-7 sm:pb-20 sm:pt-6"
          style={{ background: sky.gradient }}
        >
          {/* Twinkling stars for Subuh, Maghrib, Isya */}
          {sky.showStars && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
              viewBox="0 0 600 220"
              preserveAspectRatio="none"
            >
              <circle cx="80" cy="36" r="1.6" fill="#FFFFFF" />
              <circle cx="165" cy="64" r="1.2" fill="#FDE68A" />
              <circle cx="240" cy="28" r="1.8" fill="#FFFFFF" />
              <circle cx="330" cy="48" r="1.3" fill="#FFFFFF" />
              <circle cx="420" cy="26" r="2" fill="#FDE68A" />
              <circle cx="515" cy="58" r="1.5" fill="#FFFFFF" />
              <circle cx="560" cy="30" r="1.2" fill="#FFFFFF" />
              <circle cx="295" cy="86" r="1.1" fill="#FFFFFF" />
            </svg>
          )}

          {/* Celestial Sun / Moon */}
          <div className="pointer-events-none absolute right-8 top-10 sm:right-16">
            {sky.celestial === 'sun_high' && (
              <div className="relative flex h-24 w-24 items-center justify-center">
                <div className="absolute h-24 w-24 rounded-full bg-white/15" />
                <div className="absolute h-16 w-16 rounded-full bg-white/25" />
                <div className="h-10 w-10 rounded-full bg-[#FFFBEB] shadow-[0_0_28px_#FEF08A]" />
              </div>
            )}
            {sky.celestial === 'sun_low' && (
              <div className="relative flex h-24 w-24 translate-y-6 items-center justify-center">
                <div className="absolute h-24 w-24 rounded-full bg-[#FDE68A]/20" />
                <div className="h-12 w-12 rounded-full bg-[#FFF7E6] shadow-[0_0_30px_#F59E0B]" />
              </div>
            )}
            {(sky.celestial === 'dawn' || sky.celestial === 'sunset') && (
              <div className="relative flex h-24 w-24 translate-y-8 items-center justify-center">
                <div className="absolute h-28 w-28 rounded-full bg-[#FDBA74]/20 blur-md" />
                <div className="h-10 w-10 rounded-full bg-[#FDE68A]/85 shadow-[0_0_25px_#F59E0B]" />
              </div>
            )}
            {sky.celestial === 'moon' && (
              <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-[0_0_16px_rgba(255,255,255,0.65)]">
                <path
                  d="M38 10C26 12 18 22 18 34C18 46 28 56 40 56C45 56 50 54 54 51C49 58 41 62 32 62C17 62 5 50 5 35C5 21 15 10 29 8C32 8 35 9 38 10Z"
                  fill="#F8FAFC"
                />
              </svg>
            )}
          </div>

          {/* Layered atmospheric clouds */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-8 h-24 w-full"
          >
            <path
              d="M0 95 Q110 45 230 80 T480 72 T730 86 L800 75 L800 120 L0 120 Z"
              fill={sky.cloudColor}
            />
            <path
              d="M0 110 Q160 65 320 96 T640 88 L800 95 L800 120 L0 120 Z"
              fill={sky.cloudColor}
            />
          </svg>

          {/* Istiqlal-inspired Mosque Horizon Silhouette */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 96"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-20"
          >
            {/* Horizon ground */}
            <rect x="0" y="76" width="800" height="24" fill="rgba(15, 23, 42, 0.32)" />
            {/* Main modern Istiqlal dome */}
            <path d="M270 76 C270 28, 390 28, 390 76 Z" fill="rgba(255, 255, 255, 0.90)" />
            <rect x="328" y="18" width="4" height="16" fill="rgba(255, 255, 255, 0.95)" />
            {/* Main building colonnade */}
            <rect x="210" y="58" width="240" height="22" fill="rgba(241, 245, 249, 0.92)" />
            <rect x="225" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            <rect x="247" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            <rect x="269" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            <rect x="379" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            <rect x="401" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            <rect x="423" y="62" width="12" height="14" rx="2" fill="rgba(15, 23, 42, 0.38)" />
            {/* Tall slender minaret on right */}
            <rect x="498" y="12" width="14" height="68" fill="rgba(255, 255, 255, 0.92)" />
            <path d="M496 14 L505 2 L514 14 Z" fill="rgba(253, 230, 138, 0.95)" />
            {/* Secondary side pavilion */}
            <path d="M120 78 C120 50, 185 50, 185 78 Z" fill="rgba(255, 255, 255, 0.72)" />
            <rect x="540" y="64" width="120" height="16" fill="rgba(255, 255, 255, 0.65)" />
          </svg>

          {/* Top Bar inside Salaam Sky: Brand & 5-Phase Sky Switcher */}
          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" />
              Waktu Sholat • Dari Cahaya Subuh hingga Senja Malam
            </span>

            <div
              className="flex flex-wrap items-center gap-1 rounded-full bg-black/20 p-1 backdrop-blur-xs"
              role="group"
              aria-label="Pratinjau 5 fase langit shalat"
            >
              {(['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as PrayerSkyPhase[]).map(
                (p) => {
                  const isCurrent = activeSkyPhase === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        setPreviewPhase(previewPhase === p ? null : p)
                      }
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
                        isCurrent
                          ? 'bg-white text-[#0F172A]'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {SKY_THEMES[p].label}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Primary Salaam Prayer Status & Spaced Countdown */}
          <div className="relative mt-5 max-w-md">
            <div className="flex items-center gap-2.5">
              {renderPhaseIcon()}
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                {previewPhase ? SKY_THEMES[previewPhase].label : salaamState.phaseTitle}
              </h1>
            </div>

            <div
              data-testid="ramadan-countdown"
              className="mt-2 font-display text-2xl font-bold tracking-wider text-white/95 tabular-nums sm:text-3xl"
            >
              {salaamState.countdownSpaced}
            </div>
            <p className="mt-0.5 text-sm font-semibold text-white/85">
              {salaamState.subtitle} ({salaamState.nextPrayerLabel}{' '}
              {salaamState.nextPrayerTime})
            </p>

            {prayerSource === 'fallback' && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#FDE68A]">
                <WifiOff className="h-3 w-3" />
                Jadwal estimasi offline
              </p>
            )}
          </div>
        </div>

        {/* S-Salaam Overlapping Crisp White Bottom Sheet */}
        <div className="relative -mt-4 rounded-t-[28px] bg-[#F8FAFC] px-4 pb-5 pt-3 sm:px-6">
          {/* Centered Pill Handle */}
          <div className="mx-auto mb-3.5 h-1.5 w-12 rounded-full bg-[#CBD5E1]" />

          {/* Location & Dual Date Pills (Signature Salaam Cards) */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
              <MapPin className="h-5 w-5 shrink-0 text-[#18977D]" />
              <div className="flex-1">
                <label
                  htmlFor="city-selector"
                  className="block text-[11px] font-bold text-[#64748B]"
                >
                  Lokasi Waktu Sholat (KEMENAG RI)
                </label>
                <select
                  id="city-selector"
                  value={state.city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-transparent text-sm font-extrabold text-[#0F172A] outline-none"
                >
                  {INDONESIA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}, Indonesia
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
              <Calendar className="h-5 w-5 shrink-0 text-[#18977D]" />
              <div className="flex-1">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-[#64748B]">
                    Bulan Target Khatam ({formatIndonesianDate(now)})
                  </span>
                  <div className="inline-flex rounded-full bg-[#F0F6FF] p-0.5 text-[10px] font-extrabold">
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          'hijri',
                          calendarSystem === 'hijri' ? selectedMonth : 9,
                          DEFAULT_HIJRI_YEAR
                        )
                      }
                      className={`rounded-full px-2 py-0.5 ${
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
                      className={`rounded-full px-2 py-0.5 ${
                        calendarSystem === 'masehi'
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#475569]'
                      }`}
                    >
                      Masehi
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="beranda-ramadan-day" className="sr-only">
                    Pilih hari bulan aktif
                  </label>
                  <select
                    id="beranda-ramadan-day"
                    value={Math.min(state.ramadanDay, daysInActiveMonth)}
                    onChange={(e) => setRamadanDay(Number(e.target.value))}
                    className="bg-transparent text-sm font-extrabold text-[#0F172A] outline-none"
                  >
                    {Array.from({ length: daysInActiveMonth }, (_, i) => i + 1).map(
                      (d) => (
                        <option key={d} value={d}>
                          Hari {d}
                        </option>
                      )
                    )}
                  </select>
                  <label htmlFor="beranda-month-select" className="sr-only">
                    Pilih bulan
                  </label>
                  <select
                    id="beranda-month-select"
                    value={selectedMonth}
                    onChange={(e) =>
                      setCalendarMonth(
                        calendarSystem,
                        Number(e.target.value),
                        selectedYear
                      )
                    }
                    className="bg-transparent text-sm font-extrabold text-[#1842B4] outline-none"
                  >
                    {monthOptions.map((m) => (
                      <option key={m.index} value={m.index}>
                        {m.name} {selectedYear}
                        {calendarSystem === 'hijri' ? ' H' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                {isLastTenNights && (
                  <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#FEF4C7] px-2 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                    <Sparkles className="h-3 w-3" />
                    10 Malam Terakhir
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 7-Time Prayer Strip (Imsak, Subuh, Syuruq, Dzuhur, Ashar, Maghrib, Isya) */}
          <div className="mt-3.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {scheduleRows.map((row) => {
              const isNext =
                row.label.toLowerCase() ===
                salaamState.nextPrayerLabel.toLowerCase();
              const isCurrent = row.key === activeSkyPhase;
              return (
                <div
                  key={row.key}
                  className={`rounded-2xl border-2 px-2 py-2 text-center transition-colors ${
                    isNext
                      ? 'border-[#18977D] bg-[#ECFDF5] text-[#115E59]'
                      : isCurrent
                        ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1842B4]'
                        : 'border-[#E2E8F0] bg-white text-[#334155]'
                  }`}
                >
                  <div className="text-[11px] font-bold opacity-80">
                    {row.label}
                  </div>
                  <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                    {row.time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUICK PLAYFUL KID ACTIONS */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('khatam')}
          className="clay-btn-cta flex items-center justify-center gap-2 px-4 py-3.5 text-sm sm:text-base"
        >
          <Check className="h-5 w-5" />
          Target Khatam (Per Halaman)
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mushaf')}
          className="clay-btn-primary flex items-center justify-center gap-2 px-4 py-3.5 text-sm sm:text-base"
        >
          <BookOpen className="h-5 w-5" />
          Baca Mushaf 30 Juz
        </button>

        <button
          type="button"
          onClick={() =>
            onNavigate('game', {
              scopeType: currentJuz === 30 ? 'juz30' : 'juz',
              juz: currentJuz,
            })
          }
          className="flex items-center justify-center gap-2 rounded-full border-[3px] border-[#4ADE80] bg-[#DCFCE7] px-4 py-3.5 font-display text-sm font-bold text-[#137336] shadow-[0_5px_0_#86EFAC] transition-transform hover:bg-[#BBF7D0] active:translate-y-0.5 sm:text-base"
        >
          <Gamepad2 className="h-5 w-5" />
          7 Game Juz {currentJuz}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('belajar')}
          className="flex items-center justify-center gap-2 rounded-full border-[3px] border-[#F472B6] bg-[#FCE7F3] px-4 py-3.5 font-display text-sm font-bold text-[#B81F64] shadow-[0_5px_0_#F9A8D4] transition-transform hover:bg-[#FBCFE8] active:translate-y-0.5 sm:text-base"
        >
          <GraduationCap className="h-5 w-5" />
          Hijaiyah & Makhraj
        </button>
      </section>

      {/* TARGET KHATAM + KELUARGA HARI INI */}
      <div className="grid gap-5 md:grid-cols-5">
        <section className="clay-card p-5 md:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
                TARGET KHATAM
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
                Tilawah {activeMember.name} Hari ke-{state.ramadanDay}
              </h2>
              <p className="text-xs font-semibold text-[#475569]">
                Target {activeMember.khatamTarget}x khatam ({khatamPlan.pagesPerDay}{' '}
                hal/hari • {khatamPlan.pagesPerPrayer} hal tiap selesai shalat)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-[#FEF4C7] px-3 py-1 text-xs font-extrabold text-[#B45309]">
              <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
              {streak} hari
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#475569]">
              <span>
                Progres {activeMonthLabel}: {completedJuz} / {targetTotalJuz} Juz
              </span>
              <span className="text-[#2563EB]">{khatamProgressPct}%</span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22C55E] transition-all"
                style={{ width: `${khatamProgressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0F172A]">
                Centang Selesai Shalat ({pagesToday}/{khatamPlan.pagesPerDay} hal)
              </span>
              <button
                type="button"
                onClick={() => onNavigate('khatam')}
                className="text-xs font-extrabold text-[#2563EB] hover:underline"
              >
                Centang Per 1 Halaman & Mutaba'ah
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
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-2.5 text-center transition-colors ${
                      checked
                        ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                        : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    <span
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full ${
                        checked
                          ? 'bg-[#22C55E] text-white'
                          : 'border-2 border-[#C7DAFA] bg-white'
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
          </div>
        </section>

        {/* Family Today Warm Board */}
        <section className="clay-card p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FCE7F3] text-[#EC4899]">
                <Users className="h-4.5 w-4.5" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Keluarga Hari Ini
              </h2>
            </div>
            <span className="rounded-full bg-[#F0F6FF] px-2.5 py-0.5 text-xs font-bold text-[#475569]">
              {state.members.length} profil
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {familySummary.map((item) => {
              const memberObj = state.members.find((m) => m.id === item.memberId);
              return (
                <div
                  key={item.memberId}
                  className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F0F6FF] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: item.avatarColor }}
                      >
                        {item.memberName.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="text-sm font-extrabold text-[#0F172A]">
                          {item.memberName}
                        </div>
                        <div className="text-xs font-semibold text-[#475569]">
                          Tilawah {item.pagesToday}/{item.targetPagesPerDay} hal
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="inline-flex items-center gap-0.5 rounded-full bg-[#FEF4C7] px-2 py-0.5 text-xs font-extrabold text-[#B45309]">
                        <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                        {memberObj?.stars ?? 0}
                      </div>
                      <div className="mt-0.5 text-[11px] font-bold text-[#2563EB]">
                        {item.checklistPercent}% ibadah
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#22C55E]"
                      style={{ width: `${item.checklistPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* STIKER PENYEMANGAT & BINTANG */}
      <section className="clay-card-warm p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Stiker Penyemangat {activeMember.name}
            </h2>
            <p className="text-xs font-semibold text-[#78350F]">
              Kumpulkan bintang dari Game, Hijaiyah, Adab, dan Tilawah untuk membuka
              semua stiker!
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE68A] px-3.5 py-1.5 text-sm font-extrabold text-[#5A3D00]">
            <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
            {activeMember.stars ?? 0} Bintang
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {stickers.map((sticker) => (
            <div
              key={sticker.id}
              className={`rounded-2xl border-2 p-3 text-center transition-all ${
                sticker.unlocked
                  ? 'border-[#F59E0B] bg-white shadow-xs'
                  : 'border-dashed border-[#E6CE9C] bg-[#FFF7E6]/60 opacity-60'
              }`}
            >
              <div className="text-2xl">{sticker.unlocked ? sticker.emoji : '🔒'}</div>
              <div className="mt-1 text-xs font-extrabold text-[#0F172A]">
                {sticker.title}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#475569]">
                {sticker.description}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
