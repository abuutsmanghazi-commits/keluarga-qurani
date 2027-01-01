import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  PlusCircle,
  Printer,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SURAH_META, getSurahMeta } from '../data/surah-meta';
import { getMonthInfo } from '../lib/calendar-months';
import {
  calculateKhatamPlan,
  calculateMemberStreak,
  getDailyCompletionPercent,
} from '../lib/ramadan-math';
import { buildRaporHafalan, buildWhatsAppRaporUrl } from '../lib/rewards';
import type {
  DailyChecklist,
  GameLaunchPreset,
  MurajaahQuality,
} from '../types/app';

function getChecklistItems(
  isRamadan: boolean
): Array<{ key: keyof DailyChecklist; label: string }> {
  return [
    { key: 'puasa', label: isRamadan ? 'Puasa Ramadan' : 'Puasa Sunnah / Wajib' },
    { key: 'subuh', label: 'Shalat Subuh' },
    { key: 'dzuhur', label: 'Shalat Dzuhur' },
    { key: 'ashar', label: 'Shalat Ashar' },
    { key: 'maghrib', label: 'Shalat Maghrib' },
    { key: 'isya', label: 'Shalat Isya' },
    {
      key: 'tarawih',
      label: isRamadan ? 'Tarawih / Qiyamullail' : 'Qiyamullail / Tahajud',
    },
    { key: 'tilawah', label: "Tilawah / Murajaah Al-Qur'an" },
    { key: 'dzikir', label: 'Dzikir Pagi & Petang' },
    { key: 'sedekah', label: 'Sedekah Harian' },
  ];
}

const QUALITY_STYLES: Record<
  MurajaahQuality,
  { label: string; active: string; badge: string }
> = {
  mutqin: {
    label: 'Mutqin',
    active: 'border-[#22C55E] bg-[#22C55E] text-white',
    badge: 'bg-[#DCFCE7] text-[#137336]',
  },
  lancar: {
    label: 'Lancar',
    active: 'border-[#2563EB] bg-[#2563EB] text-white',
    badge: 'bg-[#DBEAFE] text-[#1842B4]',
  },
  ulang: {
    label: 'Perlu Ulang',
    active: 'border-[#F59E0B] bg-[#F59E0B] text-white',
    badge: 'bg-[#FEF4C7] text-[#B45309]',
  },
};

interface MutabaahPageProps {
  onLaunchGame: (preset: GameLaunchPreset) => void;
}

export const MutabaahPage: React.FC<MutabaahPageProps> = ({ onLaunchGame }) => {
  const {
    state,
    activeMember,
    calendarSystem,
    selectedMonth,
    selectedYear,
    activeMonthLabel,
    daysInActiveMonth,
    isRamadanActive,
    setRamadanDay,
    updateMemberKhatam,
    toggleChecklistItem,
    setDailyPagesRead,
    addMurajaahLog,
    updateMurajaahQuality,
  } = useApp();

  const [surahNumber, setSurahNumber] = useState(78);
  const [pagesInput, setPagesInput] = useState(2);
  const [quality, setQuality] = useState<MurajaahQuality>('lancar');
  const [note, setNote] = useState('');
  const [logSavedMsg, setLogSavedMsg] = useState<string | null>(null);
  const [customPagesDraft, setCustomPagesDraft] = useState(
    String(activeMember.customPagesPerDay ?? '')
  );

  const day = Math.min(state.ramadanDay, daysInActiveMonth);
  const monthNameOnly = getMonthInfo(
    calendarSystem,
    selectedMonth,
    selectedYear
  ).name;
  const checklistItems = useMemo(
    () => getChecklistItems(isRamadanActive),
    [isRamadanActive]
  );
  const entry = activeMember.mutabaahByDay[day];
  const streak = calculateMemberStreak(activeMember.mutabaahByDay, day);
  const completionPct = getDailyCompletionPercent(entry);
  const khatamPlan = calculateKhatamPlan(
    activeMember.khatamTarget,
    activeMember.customPagesPerDay,
    daysInActiveMonth
  );

  const rapor = useMemo(
    () => buildRaporHafalan(activeMember, day),
    [activeMember, day]
  );

  const priorityUlangLogs = useMemo(
    () => activeMember.murajaahLogs.filter((l) => l.quality === 'ulang'),
    [activeMember.murajaahLogs]
  );

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    const meta = getSurahMeta(surahNumber);
    const surahLabel = meta?.nameLatin ?? `Surat ${surahNumber}`;
    addMurajaahLog({
      surahNumber,
      surahName: surahLabel,
      pages: pagesInput,
      quality,
      note,
      ramadanDay: day,
    });
    setNote('');
    setLogSavedMsg(
      `Catatan QS. ${surahLabel} (${QUALITY_STYLES[quality].label}) tersimpan.`
    );
  };

  const handleApplyCustomPages = () => {
    const parsed = Number(customPagesDraft);
    if (Number.isFinite(parsed) && parsed >= 1) {
      updateMemberKhatam(activeMember.khatamTarget, parsed);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Day stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#DBEAFE] px-3 py-0.5 text-xs font-extrabold text-[#1842B4]">
            MUTABA'AH & RAPOR HAFALAN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Mutaba'ah {activeMonthLabel} — {activeMember.name}
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-full border-2 border-[#DAE6FC] bg-white p-1.5">
          <button
            type="button"
            onClick={() => setRamadanDay(day - 1)}
            disabled={day <= 1}
            aria-label="Hari sebelumnya"
            className="rounded-full p-2 text-[#475569] hover:bg-[#DBEAFE] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[130px] text-center text-sm font-extrabold text-[#0F172A]">
            {monthNameOnly} Hari {day}
          </span>
          <button
            type="button"
            onClick={() => setRamadanDay(day + 1)}
            disabled={day >= daysInActiveMonth}
            aria-label="Hari berikutnya"
            className="rounded-full p-2 text-[#475569] hover:bg-[#DBEAFE] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isRamadanActive && day >= 21 && (
        <div className="clay-card-warm flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#78350F]">
          <Sparkles className="h-5 w-5 shrink-0 text-[#F59E0B]" />
          <div>
            <strong>10 Malam Terakhir (Hari ke-{day}):</strong> Perbanyak tilawah,
            qiyamullail, dan doa Lailatul Qadar bersama keluarga.
          </div>
        </div>
      )}

      {/* RAPOR HAFALAN 3 TINGKAT + SHARE WHATSAPP & PRINT PDF */}
      <section className="clay-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#137336]">
              RAPOR HAFALAN 3 TINGKAT
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A]">
              Rapor {rapor.memberName} — {rapor.levelLabel}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildWhatsAppRaporUrl(rapor, day)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#1ebe5b]"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan ke WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2563EB] bg-white px-4 py-2 text-xs font-extrabold text-[#2563EB] hover:bg-[#DBEAFE]"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
          </div>
        </div>

        {/* 3-step fluency meter: 1. Belum Lancar (orange) · 2. Lancar (blue) · 3. Mutqin (green) */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            {
              id: 'belum_lancar',
              label: '1. Belum Lancar',
              active: 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]',
            },
            {
              id: 'lancar',
              label: '2. Lancar',
              active: 'border-[#2563EB] bg-[#DBEAFE] text-[#1842B4]',
            },
            {
              id: 'mutqin',
              label: '3. Mutqin',
              active: 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]',
            },
          ].map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl border-2 px-3 py-2 text-center text-xs font-extrabold ${
                rapor.level === tier.id
                  ? `${tier.active} ring-2 ring-[#0F172A]/15`
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]'
              }`}
            >
              {tier.label}
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#FEF4C7] p-3 text-center">
            <div className="inline-flex items-center gap-1 font-display text-xl font-extrabold text-[#B45309]">
              <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
              {rapor.totalStars}
            </div>
            <div className="text-[11px] font-bold text-[#78350F]">Total Bintang</div>
          </div>
          <div className="rounded-2xl bg-[#DBEAFE] p-3 text-center">
            <div className="font-display text-xl font-extrabold text-[#1842B4]">
              {rapor.averageAccuracy}%
            </div>
            <div className="text-[11px] font-bold text-[#1E3A8A]">
              Akurasi ({rapor.totalSessions} sesi)
            </div>
          </div>
          <div className="rounded-2xl bg-[#DCFCE7] p-3 text-center">
            <div className="font-display text-xl font-extrabold text-[#137336]">
              {rapor.totalPages} hal
            </div>
            <div className="text-[11px] font-bold text-[#14532D]">Total Tilawah</div>
          </div>
          <div className="rounded-2xl bg-[#FCE7F3] p-3 text-center">
            <div className="font-display text-xl font-extrabold text-[#B81F64]">
              {rapor.learnedHijaiyahCount}/29
            </div>
            <div className="text-[11px] font-bold text-[#831843]">Hijaiyah</div>
          </div>
        </div>

        <div className="mt-3.5 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-3.5 text-xs font-semibold leading-relaxed text-[#78350F]">
          <strong>Saran Pendampingan:</strong> {rapor.guidance}
        </div>
      </section>

      {/* Target Khatam & Daily Pages */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="clay-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              Target Khatam {activeMonthLabel}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF4C7] px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
              <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
              Streak {streak} hari
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3].map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => {
                  setCustomPagesDraft('');
                  updateMemberKhatam(target);
                }}
                className={`flex-1 rounded-full py-2 text-xs font-extrabold sm:text-sm ${
                  activeMember.khatamTarget === target &&
                  !activeMember.customPagesPerDay
                    ? 'bg-[#2563EB] text-white'
                    : 'border-2 border-[#DAE6FC] bg-[#F0F6FF] text-[#475569]'
                }`}
              >
                {target}x Khatam
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <label
              htmlFor="custom-pages-input"
              className="text-xs font-bold text-[#475569]"
            >
              Atau target kustom:
            </label>
            <input
              id="custom-pages-input"
              type="number"
              min={1}
              max={100}
              value={customPagesDraft}
              onChange={(e) => setCustomPagesDraft(e.target.value)}
              placeholder="hal/hari"
              className="w-20 rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-2.5 py-1 text-xs font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
            <button
              type="button"
              onClick={handleApplyCustomPages}
              className="rounded-full border-2 border-[#2563EB] px-3 py-1 text-xs font-extrabold text-[#2563EB] hover:bg-[#DBEAFE]"
            >
              Terapkan
            </button>
          </div>
          <p className="mt-2.5 text-xs font-semibold text-[#475569]">
            Kebutuhan: <strong>{khatamPlan.pagesPerDay} halaman/hari</strong> (
            {khatamPlan.pagesPerPrayer} halaman per waktu shalat).
          </p>
        </div>

        <div className="clay-card p-5">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Halaman Dibaca Hari ke-{day}
          </h2>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setDailyPagesRead(day, Math.max(0, (entry?.pagesRead ?? 0) - 2))
              }
              className="rounded-full border-2 border-[#DAE6FC] bg-[#F0F6FF] px-4 py-2 text-sm font-extrabold text-[#0F172A] hover:bg-[#DBEAFE]"
            >
              -2
            </button>
            <div className="flex-1 text-center">
              <div className="font-display text-3xl font-extrabold text-[#2563EB]">
                {entry?.pagesRead ?? 0}{' '}
                <span className="text-sm font-bold text-[#475569]">
                  / {khatamPlan.pagesPerDay} hal
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setDailyPagesRead(day, (entry?.pagesRead ?? 0) + 2)
              }
              className="clay-btn-primary px-4 py-2 text-sm"
            >
              +2
            </button>
          </div>
          <p className="mt-2 text-center text-xs font-bold text-[#475569]">
            Kelengkapan ibadah hari ini: <strong>{completionPct}%</strong>
          </p>
        </div>
      </section>

      {/* Checklist Ibadah Harian */}
      <section className="clay-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Checklist Ibadah Hari ke-{day}
          </h2>
          <span className="rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-extrabold text-[#137336]">
            {completionPct}% selesai
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {checklistItems.map((item) => {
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

      {/* Catat Murajaah / Tilawah */}
      <section className="clay-card p-5">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Catat Murajaah & Kualitas Hafalan
        </h2>
        <form onSubmit={handleAddLog} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="mutabaah-surah-select"
                className="mb-1 block text-xs font-bold text-[#475569]"
              >
                Pilih Surat
              </label>
              <select
                id="mutabaah-surah-select"
                value={surahNumber}
                onChange={(e) => setSurahNumber(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                {SURAH_META.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.nameLatin}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mutabaah-pages-input"
                className="mb-1 block text-xs font-bold text-[#475569]"
              >
                Jumlah Halaman
              </label>
              <input
                id="mutabaah-pages-input"
                type="number"
                min={0}
                max={60}
                value={pagesInput}
                onChange={(e) => setPagesInput(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#475569]">
              Kualitas Hafalan
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['mutqin', 'lancar', 'ulang'] as MurajaahQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`rounded-full border-2 py-2 text-sm font-extrabold transition-colors ${
                    quality === q
                      ? QUALITY_STYLES[q].active
                      : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#475569]'
                  }`}
                >
                  {QUALITY_STYLES[q].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="mutabaah-note-input"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Catatan Murajaah (opsional, mis. ayat mutasyabihat yang sering tertukar)
            </label>
            <input
              id="mutabaah-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Perhatikan akhiran ayat 12-15"
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-semibold text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
          </div>

          {logSavedMsg && (
            <p className="rounded-2xl bg-[#DCFCE7] px-3.5 py-2 text-xs font-extrabold text-[#137336]">
              {logSavedMsg}
            </p>
          )}

          <button
            type="submit"
            className="clay-btn-cta inline-flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
          >
            <PlusCircle className="h-4 w-4" />
            Simpan Catatan Murajaah
          </button>
        </form>
      </section>

      {/* Priority Perlu Ulang */}
      <section data-testid="priority-ulang-list" className="clay-card p-5">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Prioritas Perlu Ulang ({priorityUlangLogs.length})
        </h2>
        {priorityUlangLogs.length === 0 ? (
          <p className="mt-2 text-sm font-semibold text-[#475569]">
            Belum ada surat yang ditandai Perlu Ulang. Tandai surat yang terasa ragu
            agar mudah dilatih ulang lewat Game.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {priorityUlangLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-3.5"
              >
                <div>
                  <div className="font-extrabold text-[#0F172A]">
                    {log.surahName.startsWith('QS.')
                      ? log.surahName
                      : `QS. ${log.surahName}`}
                  </div>
                  {log.note && (
                    <p className="mt-0.5 text-xs font-semibold text-[#78350F]">
                      {log.note}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMurajaahQuality(log.id, 'mutqin')}
                    className="rounded-full border-2 border-[#22C55E] bg-white px-3 py-1.5 text-xs font-extrabold text-[#137336] hover:bg-[#DCFCE7]"
                  >
                    Tandai Mutqin
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchGame({
                        scopeType: 'surah',
                        surahNumber: log.surahNumber,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#1842B4]"
                  >
                    <Gamepad2 className="h-3.5 w-3.5" />
                    Latih di Game
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Riwayat Murajaah Terbaru */}
      {activeMember.murajaahLogs.length > 0 && (
        <section className="clay-card p-5">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Riwayat Murajaah Terbaru ({activeMember.murajaahLogs.length})
          </h2>
          <div className="mt-3 space-y-2">
            {activeMember.murajaahLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F0F6FF] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-extrabold text-[#0F172A]">
                    {log.surahName.startsWith('QS.')
                      ? log.surahName
                      : `QS. ${log.surahName}`}
                  </span>
                  <span className="ml-2 text-xs font-semibold text-[#475569]">
                    Hari {log.ramadanDay} • {log.pages} hal
                  </span>
                  {log.note && (
                    <p className="text-xs font-semibold text-[#475569]">
                      {log.note}
                    </p>
                  )}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${QUALITY_STYLES[log.quality].badge}`}
                >
                  {QUALITY_STYLES[log.quality].label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Kalender Bulan Aktif */}
      <section className="clay-card p-5">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Kalender {daysInActiveMonth} Hari — {activeMonthLabel}
        </h2>
        <p className="mt-0.5 text-xs font-semibold text-[#475569]">
          Ketuk tanggal untuk melihat atau memperbarui catatan hari tersebut.
        </p>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
          {Array.from({ length: daysInActiveMonth }, (_, i) => i + 1).map((d) => {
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
                className={`flex flex-col items-center justify-center rounded-2xl py-2 text-xs font-extrabold transition-all ${bg} ${
                  isSelected ? 'ring-2 ring-[#FFA200] ring-offset-1' : ''
                }`}
              >
                <span>{d}</span>
                {isRamadanActive && d >= 21 && (
                  <span className="text-[9px] opacity-90">★</span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
