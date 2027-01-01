import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Gamepad2,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SURAH_META, getSurahMeta } from '../data/surah-meta';
import {
  calculateKhatamPlan,
  calculateMemberStreak,
  getDailyCompletionPercent,
} from '../lib/ramadan-math';
import type {
  DailyChecklist,
  GameLaunchPreset,
  MurajaahQuality,
} from '../types/app';

const CHECKLIST_ITEMS: Array<{ key: keyof DailyChecklist; label: string }> = [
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

const QUALITY_STYLES: Record<
  MurajaahQuality,
  { label: string; active: string; badge: string }
> = {
  mutqin: {
    label: 'Mutqin',
    active: 'border-[#1B7A56] bg-[#1B7A56] text-white',
    badge: 'bg-[#EDF7F2] text-[#1B7A56]',
  },
  lancar: {
    label: 'Lancar',
    active: 'border-[#B8862B] bg-[#B8862B] text-white',
    badge: 'bg-[#FBF4E4] text-[#8A6118]',
  },
  ulang: {
    label: 'Perlu Ulang',
    active: 'border-[#B84233] bg-[#B84233] text-white',
    badge: 'bg-[#FDF2F0] text-[#B84233]',
  },
};

interface MutabaahPageProps {
  onLaunchGame: (preset: GameLaunchPreset) => void;
}

export const MutabaahPage: React.FC<MutabaahPageProps> = ({ onLaunchGame }) => {
  const {
    state,
    activeMember,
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

  const day = state.ramadanDay;
  const entry = activeMember.mutabaahByDay[day];
  const streak = calculateMemberStreak(activeMember.mutabaahByDay, day);
  const completionPct = getDailyCompletionPercent(entry);
  const khatamPlan = calculateKhatamPlan(
    activeMember.khatamTarget,
    activeMember.customPagesPerDay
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
    setLogSavedMsg(`Catatan QS. ${surahLabel} (${QUALITY_STYLES[quality].label}) tersimpan.`);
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
          <h1 className="font-editorial text-2xl font-bold text-[#132520]">
            Mutaba'ah Ramadan {activeMember.name}
          </h1>
          <p className="mt-0.5 text-sm text-[#526860]">
            Jaga ritme ibadah dan catat hafalan yang masih perlu diulang.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-[#DCE4DC] bg-white p-1.5">
          <button
            type="button"
            onClick={() => setRamadanDay(day - 1)}
            disabled={day <= 1}
            aria-label="Hari Ramadan sebelumnya"
            className="rounded-xl p-2 text-[#526860] hover:bg-[#EDF3EE] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[116px] text-center text-sm font-semibold text-[#132520]">
            Ramadan Hari {day}
          </span>
          <button
            type="button"
            onClick={() => setRamadanDay(day + 1)}
            disabled={day >= 30}
            aria-label="Hari Ramadan berikutnya"
            className="rounded-xl p-2 text-[#526860] hover:bg-[#EDF3EE] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {day >= 21 && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#B8862B]/40 bg-[#FBF4E4] px-4 py-3 text-sm text-[#7A5412]">
          <Sparkles className="h-5 w-5 shrink-0 text-[#B8862B]" />
          <div>
            <strong>10 Malam Terakhir (Hari ke-{day}):</strong> Perbanyak tilawah,
            qiyamullail, dan doa Lailatul Qadar bersama keluarga.
          </div>
        </div>
      )}

      {/* Target Khatam & Daily Pages */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#132520]">
              Target Khatam Ramadan
            </h2>
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#FBF4E4] px-2.5 py-1 text-xs font-semibold text-[#8A6118]">
              <Flame className="h-3.5 w-3.5 text-[#B8862B]" />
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
                className={`flex-1 rounded-xl py-2 text-sm font-semibold ${
                  activeMember.khatamTarget === target &&
                  !activeMember.customPagesPerDay
                    ? 'bg-[#145346] text-white'
                    : 'border border-[#DCE4DC] bg-[#F6F8F5] text-[#526860]'
                }`}
              >
                {target}x Khatam
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <label htmlFor="custom-pages-input" className="text-xs text-[#526860]">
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
              className="w-20 rounded-lg border border-[#DCE4DC] bg-[#F6F8F5] px-2.5 py-1 text-xs text-[#132520] outline-none focus:border-[#145346]"
            />
            <button
              type="button"
              onClick={handleApplyCustomPages}
              className="rounded-lg border border-[#145346] px-2.5 py-1 text-xs font-semibold text-[#145346] hover:bg-[#EDF3EE]"
            >
              Terapkan
            </button>
          </div>
          <p className="mt-2.5 text-xs text-[#526860]">
            Kebutuhan: <strong>{khatamPlan.pagesPerDay} halaman/hari</strong> (
            {khatamPlan.pagesPerPrayer} halaman per waktu shalat).
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#132520]">
            Halaman Dibaca Hari ke-{day}
          </h2>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setDailyPagesRead(day, Math.max(0, (entry?.pagesRead ?? 0) - 2))
              }
              className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3.5 py-2 text-sm font-bold text-[#132520] hover:bg-[#EDF3EE]"
            >
              -2
            </button>
            <div className="flex-1 text-center">
              <div className="font-editorial text-2xl font-bold text-[#145346]">
                {entry?.pagesRead ?? 0}{' '}
                <span className="text-sm font-normal text-[#526860]">
                  / {khatamPlan.pagesPerDay} hal
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setDailyPagesRead(day, (entry?.pagesRead ?? 0) + 2)
              }
              className="rounded-xl bg-[#145346] px-3.5 py-2 text-sm font-bold text-white hover:bg-[#0F4036]"
            >
              +2
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-[#526860]">
            Kelengkapan ibadah hari ini: <strong>{completionPct}%</strong>
          </p>
        </div>
      </section>

      {/* Checklist Ibadah Harian */}
      <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-lg font-semibold text-[#132520]">
            Checklist Ibadah Hari ke-{day}
          </h2>
          <span className="text-xs font-semibold text-[#145346]">
            {completionPct}% selesai
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {CHECKLIST_ITEMS.map((item) => {
            const checked = Boolean(entry?.checklist[item.key]);
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                  checked
                    ? 'border-[#145346] bg-[#EDF3EE]/75'
                    : 'border-[#DCE4DC] bg-[#F6F8F5] hover:border-[#145346]/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChecklistItem(day, item.key)}
                  className="h-4.5 w-4.5 accent-[#145346]"
                />
                <span
                  className={`text-sm font-medium ${
                    checked ? 'text-[#145346]' : 'text-[#132520]'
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
      <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
        <h2 className="font-editorial text-lg font-semibold text-[#132520]">
          Catat Murajaah & Kualitas Hafalan
        </h2>
        <form onSubmit={handleAddLog} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="mutabaah-surah-select"
                className="mb-1 block text-xs font-medium text-[#526860]"
              >
                Pilih Surat
              </label>
              <select
                id="mutabaah-surah-select"
                value={surahNumber}
                onChange={(e) => setSurahNumber(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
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
                className="mb-1 block text-xs font-medium text-[#526860]"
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
                className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#526860]">
              Kualitas Hafalan
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['mutqin', 'lancar', 'ulang'] as MurajaahQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`rounded-xl border py-2 text-sm font-semibold transition-colors ${
                    quality === q
                      ? QUALITY_STYLES[q].active
                      : 'border-[#DCE4DC] bg-[#F6F8F5] text-[#526860]'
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
              className="mb-1 block text-xs font-medium text-[#526860]"
            >
              Catatan Murajaah (opsional, mis. ayat mutasyabihat yang sering tertukar)
            </label>
            <input
              id="mutabaah-note-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Perhatikan akhiran ayat 12-15"
              className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
            />
          </div>

          {logSavedMsg && (
            <p className="rounded-xl bg-[#EDF7F2] px-3.5 py-2 text-xs font-medium text-[#145346]">
              {logSavedMsg}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#145346] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036]"
          >
            <PlusCircle className="h-4 w-4" />
            Simpan Catatan Murajaah
          </button>
        </form>
      </section>

      {/* Priority Perlu Ulang */}
      <section
        data-testid="priority-ulang-list"
        className="rounded-2xl border border-[#DCE4DC] bg-white p-5"
      >
        <h2 className="font-editorial text-lg font-semibold text-[#132520]">
          Prioritas Perlu Ulang ({priorityUlangLogs.length})
        </h2>
        {priorityUlangLogs.length === 0 ? (
          <p className="mt-2 text-sm text-[#526860]">
            Belum ada surat yang ditandai Perlu Ulang. Tandai surat yang terasa ragu
            agar mudah dilatih ulang lewat Game.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {priorityUlangLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B84233]/25 bg-[#FDF2F0]/60 p-3.5"
              >
                <div>
                  <div className="font-semibold text-[#132520]">
                    {log.surahName.startsWith('QS.') ? log.surahName : `QS. ${log.surahName}`}
                  </div>
                  {log.note && (
                    <p className="mt-0.5 text-xs text-[#526860]">{log.note}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMurajaahQuality(log.id, 'mutqin')}
                    className="rounded-lg border border-[#1B7A56] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1B7A56] hover:bg-[#EDF7F2]"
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
                    className="inline-flex items-center gap-1 rounded-lg bg-[#145346] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F4036]"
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

      {/* Riwayat Murajaah Terbaru (Mutqin, Lancar, Perlu Ulang) */}
      {activeMember.murajaahLogs.length > 0 && (
        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
          <h2 className="font-editorial text-lg font-semibold text-[#132520]">
            Riwayat Murajaah Terbaru ({activeMember.murajaahLogs.length})
          </h2>
          <div className="mt-3 space-y-2">
            {activeMember.murajaahLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F8F5] px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#132520]">
                    {log.surahName.startsWith('QS.') ? log.surahName : `QS. ${log.surahName}`}
                  </span>
                  <span className="ml-2 text-xs text-[#526860]">
                    Hari {log.ramadanDay} • {log.pages} hal
                  </span>
                  {log.note && (
                    <p className="text-xs text-[#526860]">{log.note}</p>
                  )}
                </div>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${QUALITY_STYLES[log.quality].badge}`}
                >
                  {QUALITY_STYLES[log.quality].label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Kalender 30 Hari Ramadan */}
      <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
        <h2 className="font-editorial text-lg font-semibold text-[#132520]">
          Kalender 30 Hari Ramadan
        </h2>
        <p className="mt-0.5 text-xs text-[#526860]">
          Ketuk tanggal untuk melihat atau memperbarui catatan hari tersebut.
        </p>
        <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const pct = getDailyCompletionPercent(activeMember.mutabaahByDay[d]);
            const isSelected = d === day;
            const bg =
              pct >= 80
                ? 'bg-[#145346] text-white'
                : pct >= 40
                  ? 'bg-[#74A898] text-white'
                  : pct > 0
                    ? 'bg-[#DCECE6] text-[#132520]'
                    : 'bg-[#F6F8F5] text-[#526860]';

            return (
              <button
                key={d}
                type="button"
                onClick={() => setRamadanDay(d)}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-semibold transition-all ${bg} ${
                  isSelected ? 'ring-2 ring-[#B8862B] ring-offset-1' : ''
                }`}
              >
                <span>{d}</span>
                {d >= 21 && (
                  <span className="text-[9px] opacity-80">★</span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
