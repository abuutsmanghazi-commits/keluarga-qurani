import React, { useMemo, useState } from 'react';
import {
  Gamepad2,
  PlusCircle,
  Printer,
  Share2,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SURAH_META, getSurahMeta } from '../data/surah-meta';
import { buildRaporHafalan, buildWhatsAppRaporUrl } from '../lib/rewards';
import type { GameLaunchPreset, MurajaahQuality } from '../types/app';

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

interface HafalanPageProps {
  onLaunchGame: (preset: GameLaunchPreset) => void;
}

export const HafalanPage: React.FC<HafalanPageProps> = ({ onLaunchGame }) => {
  const { state, activeMember, addMurajaahLog, updateMurajaahQuality } =
    useApp();

  const [surahNumber, setSurahNumber] = useState(78);
  const [pagesInput, setPagesInput] = useState(2);
  const [quality, setQuality] = useState<MurajaahQuality>('lancar');
  const [note, setNote] = useState('');
  const [logSavedMsg, setLogSavedMsg] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'semua' | MurajaahQuality>(
    'semua'
  );

  const day = state.ramadanDay;

  const rapor = useMemo(
    () => buildRaporHafalan(activeMember, day),
    [activeMember, day]
  );

  const priorityUlangLogs = useMemo(
    () => activeMember.murajaahLogs.filter((l) => l.quality === 'ulang'),
    [activeMember.murajaahLogs]
  );

  const filteredLogs = useMemo(
    () =>
      historyFilter === 'semua'
        ? activeMember.murajaahLogs
        : activeMember.murajaahLogs.filter((l) => l.quality === historyFilter),
    [activeMember.murajaahLogs, historyFilter]
  );

  const qualityCounts = useMemo(() => {
    const counts = { mutqin: 0, lancar: 0, ulang: 0 };
    for (const l of activeMember.murajaahLogs) {
      counts[l.quality] += 1;
    }
    return counts;
  }, [activeMember.murajaahLogs]);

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

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full bg-[#EDE9FE] px-3 py-0.5 text-xs font-extrabold text-[#5B21B6]">
          MENU KHUSUS HAFALAN QURAN
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Hafalan & Murajaah {activeMember.name}
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-[#475569]">
          Catat setoran murajaah, tandai kualitas hafalan (Mutqin / Lancar / Perlu
          Ulang), dan latih langsung surat yang perlu diulang di Game Murojaah.
        </p>
      </div>

      {/* Ringkasan Kualitas Hafalan */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="rounded-3xl border-2 border-[#86EFAC] bg-[#DCFCE7] p-3.5 text-center">
          <div className="font-display text-2xl font-extrabold text-[#137336]">
            {qualityCounts.mutqin}
          </div>
          <div className="text-xs font-extrabold text-[#14532D]">Mutqin</div>
        </div>
        <div className="rounded-3xl border-2 border-[#93C5FD] bg-[#DBEAFE] p-3.5 text-center">
          <div className="font-display text-2xl font-extrabold text-[#1842B4]">
            {qualityCounts.lancar}
          </div>
          <div className="text-xs font-extrabold text-[#1E3A8A]">Lancar</div>
        </div>
        <div className="rounded-3xl border-2 border-[#FCD34D] bg-[#FEF4C7] p-3.5 text-center">
          <div className="font-display text-2xl font-extrabold text-[#B45309]">
            {qualityCounts.ulang}
          </div>
          <div className="text-xs font-extrabold text-[#78350F]">Perlu Ulang</div>
        </div>
      </section>

      {/* Catat Murajaah & Kualitas Hafalan */}
      <section className="clay-card p-5">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Catat Murajaah & Kualitas Hafalan
        </h2>
        <form onSubmit={handleAddLog} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="hafalan-surah-select"
                className="mb-1 block text-xs font-bold text-[#475569]"
              >
                Pilih Surat
              </label>
              <select
                id="hafalan-surah-select"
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
                htmlFor="hafalan-pages-input"
                className="mb-1 block text-xs font-bold text-[#475569]"
              >
                Jumlah Halaman
              </label>
              <input
                id="hafalan-pages-input"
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
              htmlFor="hafalan-note-input"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Catatan Murajaah (opsional, mis. ayat mutasyabihat yang sering tertukar)
            </label>
            <input
              id="hafalan-note-input"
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

      {/* Prioritas Perlu Ulang */}
      <section data-testid="priority-ulang-list" className="clay-card p-5">
        <h2 className="font-display text-xl font-bold text-[#0F172A]">
          Prioritas Perlu Ulang ({priorityUlangLogs.length})
        </h2>
        {priorityUlangLogs.length === 0 ? (
          <p className="mt-2 text-sm font-semibold text-[#475569]">
            Belum ada surat yang ditandai Perlu Ulang. Tandai surat yang masih
            ragu agar mudah dilatih ulang lewat Game Murojaah.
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

      {/* Riwayat Murajaah + Filter Kualitas */}
      <section className="clay-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Riwayat Murajaah ({filteredLogs.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'mutqin', label: 'Mutqin' },
                { id: 'lancar', label: 'Lancar' },
                { id: 'ulang', label: 'Perlu Ulang' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setHistoryFilter(f.id)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  historyFilter === f.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#F0F6FF] text-[#475569]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <p className="mt-3 text-sm font-semibold text-[#475569]">
            Belum ada catatan murajaah di kategori ini.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {filteredLogs.slice(0, 15).map((log) => (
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
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${QUALITY_STYLES[log.quality].badge}`}
                  >
                    {QUALITY_STYLES[log.quality].label}
                  </span>
                  {log.quality !== 'mutqin' && (
                    <button
                      type="button"
                      onClick={() => updateMurajaahQuality(log.id, 'mutqin')}
                      className="rounded-full border border-[#22C55E] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#137336] hover:bg-[#DCFCE7]"
                    >
                      Mutqin ✓
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Rapor Hafalan 3 Tingkat */}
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
    </div>
  );
};
