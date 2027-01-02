import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileBarChart2,
  Flame,
  Printer,
  Share2,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_HIJRI_YEAR,
  DEFAULT_MASEHI_YEAR,
  computeDateRange,
  getDaysInMonth,
  getMonthsForSystem,
} from '../lib/calendar-months';
import {
  REMINDER_TIME_PRESETS,
  downloadReminderIcs,
  getNotificationPermissionState,
  loadReminderSettings,
  requestNotificationPermission,
  saveReminderSettings,
  sendKhatamBrowserNotification,
  subscribeReminderSettings,
  type NotificationPermissionState,
} from '../lib/khatam-reminder';
import { getJuzForPage, getPageRangeForJuz } from '../lib/quran-service';
import {
  calculateKhatamPlan,
  calculateMemberStreak,
  getCompletedJuzCount,
} from '../lib/ramadan-math';
import { buildRaporKhatam, buildWhatsAppKhatamRaporUrl } from '../lib/rewards';
import { createDefaultDailyKhatamConfig } from '../lib/storage';
import type { GameLaunchPreset, PrayerSlot } from '../types/app';

const PRAYER_SLOTS: Array<{ id: PrayerSlot; label: string }> = [
  { id: 'subuh', label: 'Subuh' },
  { id: 'dzuhur', label: 'Dzuhur' },
  { id: 'ashar', label: 'Ashar' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isya', label: 'Isya' },
];

const DAILY_PRESET_DAYS = [7, 15, 30, 60];

interface KhatamPageProps {
  onLaunchGame: (preset: GameLaunchPreset) => void;
  onOpenMushafPage: (pageNumber: number) => void;
}

export const KhatamPage: React.FC<KhatamPageProps> = ({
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
    setKhatamMode,
    updateDailyKhatamConfig,
    toggleKhatamPrayer,
    toggleCompletedPage,
    markNextPageCompleted,
  } = useApp();

  const khatamMode = activeMember.khatamMode ?? 'bulanan';
  const dailyCfg =
    activeMember.dailyKhatamConfig ?? createDefaultDailyKhatamConfig();

  const [trackingMode, setTrackingMode] = useState<'per_halaman' | 'lima_waktu'>(
    'per_halaman'
  );
  const [showRapor, setShowRapor] = useState(true);
  const [reminderSettings, setReminderSettings] = useState(() =>
    loadReminderSettings()
  );
  const [notifPermission, setNotifPermission] =
    useState<NotificationPermissionState>(() =>
      getNotificationPermissionState()
    );
  const [reminderFeedback, setReminderFeedback] = useState<string | null>(null);

  useEffect(() => {
    return subscribeReminderSettings(setReminderSettings);
  }, []);

  const monthOptions = getMonthsForSystem(calendarSystem);
  const dailyMonthOptions = getMonthsForSystem(dailyCfg.calendarSystem);
  const maxStartDay = getDaysInMonth(
    dailyCfg.calendarSystem,
    dailyCfg.startMonth,
    dailyCfg.startYear
  );

  const dailyRange = useMemo(
    () =>
      computeDateRange(
        dailyCfg.calendarSystem,
        dailyCfg.startYear,
        dailyCfg.startMonth,
        Math.min(dailyCfg.startDay, maxStartDay),
        dailyCfg.totalDays
      ),
    [dailyCfg, maxStartDay]
  );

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

  const effectiveTargetTimes =
    khatamMode === 'harian' ? dailyCfg.targetTimes : activeMember.khatamTarget;
  const effectiveTotalDays =
    khatamMode === 'harian' ? dailyCfg.totalDays : daysInActiveMonth;

  const khatamPlan = calculateKhatamPlan(
    effectiveTargetTimes,
    khatamMode === 'bulanan' ? activeMember.customPagesPerDay : undefined,
    effectiveTotalDays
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

  const raporKhatam = useMemo(
    () =>
      buildRaporKhatam({
        memberName: activeMember.name,
        modeLabel:
          khatamMode === 'harian'
            ? `Khatam Harian (${dailyCfg.totalDays} hari)`
            : 'Khatam Bulanan',
        periodLabel:
          khatamMode === 'harian'
            ? `${dailyRange.startLabel} – ${dailyRange.endLabel}`
            : activeMonthLabel,
        targetTimes: effectiveTargetTimes,
        totalDays: effectiveTotalDays,
        currentDayInPeriod: state.ramadanDay,
        completedPagesCount: completedPages.length,
        streakDays: streak,
      }),
    [
      activeMember.name,
      khatamMode,
      dailyCfg.totalDays,
      dailyRange.startLabel,
      dailyRange.endLabel,
      activeMonthLabel,
      effectiveTargetTimes,
      effectiveTotalDays,
      state.ramadanDay,
      completedPages.length,
      streak,
    ]
  );

  const handleCompleteOnePage = () => {
    const marked = markNextPageCompleted();
    setJustCheckedPage(marked);
    setSelectedJuz(getJuzForPage(Math.min(604, marked + 1)));
  };

  const handleSwitchDailyCalendar = (sys: 'hijri' | 'masehi') => {
    const nextMonth = sys === 'hijri' ? 9 : new Date().getMonth() + 1;
    const nextYear = sys === 'hijri' ? DEFAULT_HIJRI_YEAR : DEFAULT_MASEHI_YEAR;
    updateDailyKhatamConfig({
      calendarSystem: sys,
      startMonth: nextMonth,
      startYear: nextYear,
      startDay: 1,
    });
    setCalendarMonth(sys, nextMonth, nextYear);
  };

  const handleToggleReminder = async () => {
    if (!reminderSettings.enabled) {
      const perm = await requestNotificationPermission();
      setNotifPermission(perm);
      const updated = saveReminderSettings({
        ...reminderSettings,
        enabled: true,
      });
      setReminderSettings(updated);
      if (perm === 'granted') {
        setReminderFeedback(
          `Pengingat aktif setiap pukul ${updated.timeHHMM}! Notifikasi & banner Beranda akan mengingatkan jika target harian belum terpenuhi.`
        );
      } else if (perm === 'denied') {
        setReminderFeedback(
          'Izin notifikasi browser ditolak. Banner pengingat di Beranda tetap aktif, atau pakai tombol "Pasang Alarm di Kalender HP (.ics)" di bawah.'
        );
      } else {
        setReminderFeedback(
          `Pengingat di Beranda aktif pukul ${updated.timeHHMM}. Agar berbunyi walau browser tertutup, pasang juga Alarm Kalender HP (.ics) di bawah.`
        );
      }
    } else {
      const updated = saveReminderSettings({
        ...reminderSettings,
        enabled: false,
      });
      setReminderSettings(updated);
      setReminderFeedback('Pengingat harian dinonaktifkan.');
    }
  };

  const handleChangeReminderTime = (timeHHMM: string) => {
    const updated = saveReminderSettings({
      ...reminderSettings,
      timeHHMM,
      lastNotifiedDate: undefined,
    });
    setReminderSettings(updated);
    setReminderFeedback(`Jam pengingat diatur ke pukul ${updated.timeHHMM}.`);
  };

  const handleTestNotification = async () => {
    let perm = getNotificationPermissionState();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
    }
    setNotifPermission(perm);

    const pagesToday = todayEntry?.pagesRead ?? 0;
    const remaining = Math.max(0, khatamPlan.pagesPerDay - pagesToday);
    const body =
      remaining > 0
        ? `Hari ini baru terbaca ${pagesToday} dari ${khatamPlan.pagesPerDay} halaman (sisa ${remaining} halaman lagi). Yuk lanjutkan tilawahnya!`
        : `Masya Allah! Target ${khatamPlan.pagesPerDay} halaman hari ini sudah terpenuhi!`;

    const sent = await sendKhatamBrowserNotification({
      title: `📖 Tes Pengingat Khatam (${activeMember.name})`,
      body,
    });

    if (sent) {
      setReminderFeedback(
        'Notifikasi uji coba berhasil dikirim ke perangkat Anda!'
      );
    } else {
      setReminderFeedback(
        'Browser ini belum mengizinkan notifikasi sistem. Gunakan tombol "Pasang Alarm di Kalender HP (.ics)" agar alarm selalu berbunyi di HP.'
      );
    }
  };

  const handleDownloadIcs = () => {
    downloadReminderIcs({
      timeHHMM: reminderSettings.timeHHMM,
      memberName: activeMember.name,
      targetPagesPerDay: khatamPlan.pagesPerDay,
    });
    setReminderFeedback(
      `File kalender (.ics) pukul ${reminderSettings.timeHHMM} berhasil diunduh! Buka file tersebut di HP untuk langsung memasang alarm tilawah harian.`
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full bg-[#FEF4C7] px-3 py-0.5 text-xs font-extrabold text-[#B45309]">
          TARGET KHATAM AL-QUR'AN
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Target Khatam {activeMonthLabel} — {activeMember.name}
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-[#475569]">
          Pilih mode Target Khatam Harian (tentukan jumlah hari & rentang tanggal)
          atau Target Khatam Bulanan (1x / 2x / 3x dalam 1 bulan).
        </p>
      </div>

      {/* 2 Pilihan Mode Utama: Target Khatam Harian vs Target Khatam Bulanan */}
      <div
        className="grid grid-cols-2 gap-2.5 rounded-3xl border-[3px] border-[#DAE6FC] bg-white p-2"
        role="tablist"
        aria-label="Pilih mode target khatam"
      >
        <button
          type="button"
          role="tab"
          aria-selected={khatamMode === 'harian'}
          onClick={() => setKhatamMode('harian')}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition-colors sm:text-base ${
            khatamMode === 'harian'
              ? 'bg-[#FFA200] text-[#2B1A00] shadow-sm'
              : 'text-[#475569] hover:bg-[#FEF4C7]/50'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Target Khatam Harian
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={khatamMode === 'bulanan'}
          onClick={() => setKhatamMode('bulanan')}
          className={`flex items-center justify-center gap-2 rounded-2xl py-3 font-display text-sm font-bold transition-colors sm:text-base ${
            khatamMode === 'bulanan'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F0F6FF]'
          }`}
        >
          <Target className="h-4 w-4" />
          Target Khatam Bulanan
        </button>
      </div>

      {/* ALUR LANGKAH BERURUTAN: HARIAN ATAU BULANAN */}
      {khatamMode === 'harian' ? (
        <section
          aria-label="Alur Target Khatam Harian"
          className="clay-card space-y-4 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#FEF4C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                ALUR TARGET KHATAM HARIAN
              </span>
              <h2 className="mt-1 font-display text-lg font-extrabold text-[#0F172A]">
                Susun Jadwal Khatam Harianmu
              </h2>
            </div>
            <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-extrabold text-[#1842B4]">
              {khatamPlan.pagesPerDay} hal/hari ({khatamPlan.pagesPerPrayer} hal/shalat)
            </span>
          </div>

          {/* Langkah 1: Tentukan target khatam & jumlah hari */}
          <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white">
                1
              </span>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Tentukan Target Khatam & Jumlah Hari
              </h3>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-xs font-bold text-[#475569]">
                  Target Khatam
                </span>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateDailyKhatamConfig({ targetTimes: t })}
                      className={`flex-1 rounded-full py-1.5 text-xs font-extrabold ${
                        dailyCfg.targetTimes === t
                          ? 'bg-[#2563EB] text-white'
                          : 'border-2 border-[#DAE6FC] bg-white text-[#475569]'
                      }`}
                    >
                      {t}x Khatam
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="daily-total-days"
                  className="mb-1.5 block text-xs font-bold text-[#475569]"
                >
                  Dalam Berapa Hari?
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {DAILY_PRESET_DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => updateDailyKhatamConfig({ totalDays: d })}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        dailyCfg.totalDays === d
                          ? 'bg-[#FFA200] text-[#2B1A00]'
                          : 'border-2 border-[#DAE6FC] bg-white text-[#475569]'
                      }`}
                    >
                      {d} hr
                    </button>
                  ))}
                  <input
                    id="daily-total-days"
                    type="number"
                    min={1}
                    max={365}
                    value={dailyCfg.totalDays}
                    onChange={(e) =>
                      updateDailyKhatamConfig({
                        totalDays: Number(e.target.value) || 1,
                      })
                    }
                    className="w-16 rounded-xl border-2 border-[#DAE6FC] bg-white px-2 py-1 text-center text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Langkah 2: Pilih Kalender (Hijriyah/Masehi), Bulan, & Rentang Tanggal */}
          <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white">
                2
              </span>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Pilih Bulan (Hijriyah / Masehi) & Tanggal Mulai
              </h3>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-white p-1"
                role="group"
                aria-label="Pilih kalender khatam harian"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchDailyCalendar('hijri')}
                  aria-pressed={dailyCfg.calendarSystem === 'hijri'}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    dailyCfg.calendarSystem === 'hijri'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  Hijriyah
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchDailyCalendar('masehi')}
                  aria-pressed={dailyCfg.calendarSystem === 'masehi'}
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    dailyCfg.calendarSystem === 'masehi'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  Masehi
                </button>
              </div>

              <div>
                <label htmlFor="daily-start-day" className="sr-only">
                  Tanggal mulai
                </label>
                <select
                  id="daily-start-day"
                  value={Math.min(dailyCfg.startDay, maxStartDay)}
                  onChange={(e) =>
                    updateDailyKhatamConfig({ startDay: Number(e.target.value) })
                  }
                  className="rounded-xl border-2 border-[#DAE6FC] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F172A]"
                >
                  {Array.from({ length: maxStartDay }, (_, i) => i + 1).map(
                    (d) => (
                      <option key={d} value={d}>
                        Tanggal {d}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="daily-start-month" className="sr-only">
                  Bulan mulai
                </label>
                <select
                  id="daily-start-month"
                  value={dailyCfg.startMonth}
                  onChange={(e) => {
                    const m = Number(e.target.value);
                    updateDailyKhatamConfig({ startMonth: m });
                    setCalendarMonth(
                      dailyCfg.calendarSystem,
                      m,
                      dailyCfg.startYear
                    );
                  }}
                  className="rounded-xl border-2 border-[#DAE6FC] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F172A]"
                >
                  {dailyMonthOptions.map((m) => (
                    <option key={m.index} value={m.index}>
                      {m.name} {dailyCfg.startYear}
                      {dailyCfg.calendarSystem === 'hijri' ? ' H' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Ringkasan Rentang Tanggal Otomatis */}
            <div className="mt-3 rounded-2xl border-2 border-[#93C5FD] bg-[#DBEAFE]/45 p-3 text-xs font-bold text-[#0F172A]">
              <div>
                📅 <strong>Rentang Target:</strong>{' '}
                <span className="text-[#1842B4]">{dailyRange.startLabel}</span>{' '}
                sampai{' '}
                <span className="text-[#1842B4]">{dailyRange.endLabel}</span> (
                {dailyCfg.totalDays} hari)
              </div>
              <div className="mt-1 text-[#334155]">
                🎯 Target {dailyCfg.targetTimes}x Khatam ({604 * dailyCfg.targetTimes}{' '}
                halaman) → baca{' '}
                <strong>{khatamPlan.pagesPerDay} halaman/hari</strong> (sekitar{' '}
                <strong>{khatamPlan.pagesPerPrayer} halaman</strong> tiap selesai
                shalat fardhu).
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* ALUR TARGET KHATAM BULANAN */
        <section
          aria-label="Alur Target Khatam Bulanan"
          className="clay-card space-y-4 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
                ALUR TARGET KHATAM BULANAN
              </span>
              <h2 className="mt-1 font-display text-lg font-extrabold text-[#0F172A]">
                Atur Target Khatam 1 Bulan Penuh
              </h2>
            </div>
            <span className="rounded-full bg-[#FEF4C7] px-3 py-1 text-xs font-extrabold text-[#B45309]">
              {activeMonthLabel} ({daysInActiveMonth} hari)
            </span>
          </div>

          {/* Langkah 1: Pilih 1x, 2x, atau 3x Khatam */}
          <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white">
                1
              </span>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Tentukan Target Khatam dalam 1 Bulan
              </h3>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[1, 2, 3].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateMemberKhatam(t)}
                  className={`rounded-2xl border-2 py-2.5 text-center text-xs font-extrabold transition-colors sm:text-sm ${
                    activeMember.khatamTarget === t
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-[#DAE6FC] bg-white text-[#0F172A] hover:border-[#2563EB]'
                  }`}
                >
                  Target {t}x Khatam
                  <div className="text-[10px] opacity-85">
                    {Math.ceil((604 * t) / daysInActiveMonth)} hal/hari
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Langkah 2: Pilih Bulan Hijriyah atau Masehi */}
          <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white">
                2
              </span>
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Pilih Bulan (Hijriyah atau Masehi)
              </h3>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-white p-1"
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
                className="rounded-xl border-2 border-[#DAE6FC] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                {monthOptions.map((m) => (
                  <option key={m.index} value={m.index}>
                    {m.name}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1 rounded-xl border-2 border-[#DAE6FC] bg-white px-1.5 py-1">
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
                  className="rounded-lg p-1 text-[#475569] hover:bg-[#F0F6FF]"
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
                  className="rounded-lg p-1 text-[#475569] hover:bg-[#F0F6FF]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* LANGKAH 3: PROGRES & CENTANG BACAAN */}
      <section className="clay-card-warm p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-display text-2xl font-extrabold text-[#0F172A]">
              {completedPages.length} / 604 Halaman Selesai
            </div>
            <p className="text-xs font-bold text-[#78350F]">
              Setara {completedJuz} Juz • Target {effectiveTargetTimes}x khatam (
              {khatamPlan.pagesPerDay} hal/hari • {khatamPlan.pagesPerPrayer} hal/shalat)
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
      </section>

      {/* Tracking Mode Toggle: Per 1 Halaman vs 5 Waktu Shalat */}
      <section className="clay-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#22C55E] text-xs font-extrabold text-white">
              3
            </span>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Centang Bacaan Harian
            </h2>
          </div>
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

            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="khatam-juz-picker"
                  className="text-xs font-extrabold text-[#0F172A]"
                >
                  Pilih Juz untuk Centang Halaman (Mushaf 604 Hal):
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

      {/* RAPOR KHUSUS KHATAM AL-QUR'AN */}
      <section data-testid="rapor-khatam-card" className="clay-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#137336]">
              <FileBarChart2 className="h-3.5 w-3.5" />
              RAPOR KHUSUS KHATAM AL-QUR'AN
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
              Rapor Khatam {raporKhatam.memberName} — {raporKhatam.statusLabel}
            </h2>
            <p className="text-xs font-semibold text-[#475569]">
              <Calendar className="mr-1 inline h-3.5 w-3.5 text-[#2563EB]" />
              {raporKhatam.modeLabel} • {raporKhatam.periodLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildWhatsAppKhatamRaporUrl(raporKhatam)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#1ebe5b]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2563EB] bg-white px-4 py-2 text-xs font-extrabold text-[#2563EB] hover:bg-[#DBEAFE]"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
            <button
              type="button"
              onClick={() => setShowRapor((v) => !v)}
              className="rounded-full border-2 border-[#DAE6FC] px-3 py-2 text-xs font-bold text-[#475569]"
            >
              {showRapor ? 'Ringkas' : 'Detail'}
            </button>
          </div>
        </div>

        {showRapor && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-2xl bg-[#DBEAFE] p-3 text-center">
                <div className="font-display text-xl font-extrabold text-[#1842B4]">
                  {raporKhatam.completedPagesCount} / {raporKhatam.totalTargetPages}
                </div>
                <div className="text-[11px] font-bold text-[#1E3A8A]">
                  Halaman Dibaca
                </div>
              </div>
              <div className="rounded-2xl bg-[#DCFCE7] p-3 text-center">
                <div className="font-display text-xl font-extrabold text-[#137336]">
                  {raporKhatam.completedJuz} / {30 * raporKhatam.targetTimes} Juz
                </div>
                <div className="text-[11px] font-bold text-[#14532D]">
                  Progres ({raporKhatam.percentComplete}%)
                </div>
              </div>
              <div className="rounded-2xl bg-[#FEF4C7] p-3 text-center">
                <div className="font-display text-xl font-extrabold text-[#B45309]">
                  {raporKhatam.remainingPages} hal
                </div>
                <div className="text-[11px] font-bold text-[#78350F]">
                  Sisa Menuju Khatam
                </div>
              </div>
              <div className="rounded-2xl bg-[#FCE7F3] p-3 text-center">
                <div className="font-display text-xl font-extrabold text-[#B81F64]">
                  {raporKhatam.pagesPerDayRequired} hal/hr
                </div>
                <div className="text-[11px] font-bold text-[#831843]">
                  Kebutuhan ({raporKhatam.pagesPerPrayerRequired}/shalat)
                </div>
              </div>
            </div>

            <div className="mt-3.5 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-3.5 text-xs font-semibold leading-relaxed text-[#78350F]">
              <strong>Evaluasi Khatam:</strong> {raporKhatam.guidance}
            </div>
          </>
        )}
      </section>

      {/* PENGINGAT TARGET KHATAM HARIAN (3 LAPIS: NOTIFIKASI, BANNER BERANDA, KALENDER HP .ICS) */}
      <section
        data-testid="khatam-reminder-card"
        className="clay-card space-y-4 p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
              <Bell className="h-3.5 w-3.5" />
              PENGINGAT OTOMATIS
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
              Pengingat Target Khatam Harian
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
              Dapatkan pengingat otomatis jika target{' '}
              <strong>{khatamPlan.pagesPerDay} halaman/hari</strong> belum
              terpenuhi — berhenti otomatis jika target hari ini sudah selesai.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reminderSettings.enabled}
            onClick={handleToggleReminder}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-extrabold transition-colors ${
              reminderSettings.enabled
                ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#475569] hover:border-[#2563EB]'
            }`}
          >
            {reminderSettings.enabled ? (
              <>
                <Bell className="h-4 w-4" />
                Pengingat Aktif
              </>
            ) : (
              <>
                <BellOff className="h-4 w-4" />
                Aktifkan Pengingat
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-[#0F172A]">
                Pilih Jam Pengingat Harian:
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {REMINDER_TIME_PRESETS.map((preset) => (
                  <button
                    key={preset.timeHHMM}
                    type="button"
                    onClick={() => handleChangeReminderTime(preset.timeHHMM)}
                    className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      reminderSettings.timeHHMM === preset.timeHHMM
                        ? 'bg-[#2563EB] text-white'
                        : 'border-2 border-[#DAE6FC] bg-white text-[#475569] hover:border-[#2563EB]'
                    }`}
                  >
                    {preset.timeHHMM} • {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="khatam-reminder-time"
                className="text-xs font-bold text-[#475569]"
              >
                Jam Khusus:
              </label>
              <input
                id="khatam-reminder-time"
                type="time"
                value={reminderSettings.timeHHMM}
                onChange={(e) => handleChangeReminderTime(e.target.value)}
                className="rounded-xl border-2 border-[#DAE6FC] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestNotification}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2563EB] bg-white px-4 py-2 text-xs font-extrabold text-[#2563EB] hover:bg-[#DBEAFE]"
            >
              <Bell className="h-3.5 w-3.5" />
              Tes Notifikasi
            </button>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="clay-btn-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <CalendarPlus className="h-4 w-4" />
              Pasang Alarm di Kalender HP (.ics)
            </button>
          </div>

          <p className="mt-3 text-[11px] font-semibold leading-relaxed text-[#475569]">
            💡 <strong>Tips Android & iPhone:</strong> Tombol{' '}
            <em>Pasang Alarm di Kalender HP (.ics)</em> membuat pengingat harian
            di Google Calendar / Apple Calendar sehingga alarm tetap berbunyi
            tepat waktu meski browser sedang ditutup penuh. Status izin browser:{' '}
            <strong>
              {notifPermission === 'granted'
                ? 'Diizinkan'
                : notifPermission === 'denied'
                  ? 'Diblokir browser'
                  : notifPermission === 'default'
                    ? 'Belum diminta'
                    : 'Tidak didukung browser'}
            </strong>
            .
          </p>

          {reminderFeedback && (
            <div
              role="status"
              className="mt-2.5 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2 text-xs font-bold text-[#14532D]"
            >
              {reminderFeedback}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
