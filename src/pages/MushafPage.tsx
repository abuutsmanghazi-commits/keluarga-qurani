import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Languages,
  Loader2,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import { AyahAudioButton } from '../components/AyahAudioButton';
import { useApp } from '../context/AppContext';
import { SURAH_META } from '../data/surah-meta';
import {
  JUZ_START_PAGES,
  fetchMushafPage,
  type MushafPageData,
} from '../lib/quran-service';

type PaperTheme = 'madinah' | 'white' | 'night';

// Approximate first Mushaf Madinah page for key surahs (plus direct Juz & page jump)
const SURAH_START_PAGES: Record<number, number> = {
  1: 1,
  2: 2,
  3: 50,
  4: 77,
  5: 106,
  6: 128,
  7: 151,
  18: 293,
  36: 440,
  55: 531,
  56: 534,
  67: 562,
  78: 582,
  87: 591,
  93: 596,
  97: 598,
  103: 601,
  108: 602,
  112: 604,
  113: 604,
  114: 604,
};

function toArabicIndic(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

interface MushafPageProps {
  initialPage?: number | null;
  onClearInitialPage?: () => void;
}

export const MushafPage: React.FC<MushafPageProps> = ({
  initialPage,
  onClearInitialPage,
}) => {
  const {
    activeMember,
    arabicSizeClass,
    reciterId,
    toggleCompletedPage,
    setLastReadPage,
  } = useApp();

  const [pageNumber, setPageNumber] = useState<number>(
    initialPage ?? activeMember.lastReadPage ?? 1
  );
  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [source, setSource] = useState<'cache' | 'network' | 'offline_bundle'>(
    'network'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('madinah');
  const [selectedAyahKey, setSelectedAyahKey] = useState<string | null>(null);

  useEffect(() => {
    if (initialPage && initialPage >= 1 && initialPage <= 604) {
      setPageNumber(initialPage);
      onClearInitialPage?.();
    }
  }, [initialPage, onClearInitialPage]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setSelectedAyahKey(null);
    setLastReadPage(pageNumber);

    fetchMushafPage(pageNumber)
      .then((res) => {
        if (!active) return;
        setPageData(res.data);
        setSource(res.source);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat halaman Mushaf Madinah.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageNumber]);

  const isCompleted = (activeMember.completedPages ?? []).includes(pageNumber);

  const paperStyles: Record<
    PaperTheme,
    { sheet: string; border: string; text: string; muted: string; headerBg: string }
  > = {
    madinah: {
      sheet: 'bg-[#FDF8EC]',
      border: 'border-[#E6D3A3]',
      text: 'text-[#1C1917]',
      muted: 'text-[#78633B]',
      headerBg: 'bg-[#F5E9CB]',
    },
    white: {
      sheet: 'bg-white',
      border: 'border-[#DAE6FC]',
      text: 'text-[#0F172A]',
      muted: 'text-[#475569]',
      headerBg: 'bg-[#F0F6FF]',
    },
    night: {
      sheet: 'bg-[#0F172A]',
      border: 'border-[#334155]',
      text: 'text-[#F8FAFC]',
      muted: 'text-[#94A3B8]',
      headerBg: 'bg-[#1E293B]',
    },
  };

  const ps = paperStyles[paperTheme];

  // Group ayahs by surah transitions on the page
  const primarySurah = pageData?.ayahs[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-extrabold text-[#137336]">
            MUSHAF MADINAH • 30 JUZ • 604 HALAMAN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Baca Al-Qur'an 30 Juz
          </h1>
        </div>

        {/* Paper theme & translation controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${
              showTranslation
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-[#DAE6FC] bg-white text-[#475569]'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            Terjemahan
          </button>

          <div className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setPaperTheme('madinah')}
              aria-label="Tema kertas krem Madinah"
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                paperTheme === 'madinah'
                  ? 'bg-[#F5E9CB] text-[#78350F]'
                  : 'text-[#475569]'
              }`}
            >
              Krem
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme('white')}
              aria-label="Tema kertas putih"
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                paperTheme === 'white'
                  ? 'bg-[#DBEAFE] text-[#1842B4]'
                  : 'text-[#475569]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPaperTheme('night')}
              aria-label="Tema malam"
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                paperTheme === 'night'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Bar: Jump by Page, Juz, or Popular Surah */}
      <section className="clay-card grid gap-2.5 p-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="mushaf-juz-select"
            className="mb-1 block text-[11px] font-extrabold text-[#475569]"
          >
            Lompat ke Juz (1–30)
          </label>
          <select
            id="mushaf-juz-select"
            value={pageData?.juz ?? 1}
            onChange={(e) => {
              const j = Number(e.target.value);
              setPageNumber(JUZ_START_PAGES[j] ?? 1);
            }}
            className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
          >
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
              <option key={j} value={j}>
                Juz {j} (Mulai Hal. {JUZ_START_PAGES[j]})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="mushaf-page-select"
            className="mb-1 block text-[11px] font-extrabold text-[#475569]"
          >
            Nomor Halaman (1–604)
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="mushaf-page-select"
              type="number"
              min={1}
              max={604}
              value={pageNumber}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 1 && v <= 604) setPageNumber(v);
              }}
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="mushaf-surah-jump"
            className="mb-1 block text-[11px] font-extrabold text-[#475569]"
          >
            Surat Pilihan Cepat
          </label>
          <select
            id="mushaf-surah-jump"
            value=""
            onChange={(e) => {
              const p = Number(e.target.value);
              if (p >= 1 && p <= 604) setPageNumber(p);
            }}
            className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#2563EB]"
          >
            <option value="">-- Pilih Surat --</option>
            {Object.entries(SURAH_START_PAGES).map(([sNum, startPage]) => {
              const meta = SURAH_META.find((s) => s.number === Number(sNum));
              return (
                <option key={sNum} value={startPage}>
                  {sNum}. {meta?.nameLatin ?? `Surat ${sNum}`} (Hal. {startPage})
                </option>
              );
            })}
          </select>
        </div>
      </section>

      {/* Mushaf Madinah Sheet */}
      <section
        data-testid="mushaf-sheet"
        className={`overflow-hidden rounded-[28px] border-[3px] shadow-md transition-colors ${ps.sheet} ${ps.border}`}
      >
        {/* Ornate Madinah Header Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-xs font-extrabold ${ps.headerBg} ${ps.border} ${ps.muted}`}
        >
          <span>Juz {pageData?.juz ?? '—'}</span>
          <span className="inline-flex items-center gap-1.5">
            <Bookmark className="h-3.5 w-3.5 text-[#F59E0B]" />
            Halaman {pageNumber} / 604
          </span>
          <span className="arabic-text text-base font-bold">
            {primarySurah?.surahNameArabic ?? 'القرآن الكريم'}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#2563EB]" />
              <p className={`mt-3 text-sm font-bold ${ps.muted}`}>
                Memuat Halaman {pageNumber} Mushaf Madinah...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
              <WifiOff className="h-8 w-8 text-[#F59E0B]" />
              <p className={`mt-2 text-sm font-bold ${ps.text}`}>{error}</p>
              <p className={`mt-1 text-xs ${ps.muted}`}>
                Halaman 1 (Al-Fatihah) dan Halaman 604 (Al-Ikhlas, Al-Falaq, An-Nas)
                tersedia offline kapan saja.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPageNumber(1)}
                  className="clay-btn-primary px-4 py-2 text-xs"
                >
                  Buka Hal. 1 (Offline)
                </button>
                <button
                  type="button"
                  onClick={() => setPageNumber(604)}
                  className="clay-btn-cta px-4 py-2 text-xs"
                >
                  Buka Hal. 604 (Offline)
                </button>
              </div>
            </div>
          ) : pageData ? (
            <div>
              {source === 'offline_bundle' && (
                <div className="mb-4 rounded-xl bg-[#FEF4C7] px-3 py-1.5 text-center text-xs font-bold text-[#B45309]">
                  Mode Offline — Menampilkan bundel Mushaf Utsmani terverifikasi
                </div>
              )}

              {showTranslation ? (
                /* Verse-by-verse with translation & direct audio */
                <div className="space-y-4">
                  {pageData.ayahs.map((ayah, idx) => {
                    const prev = pageData.ayahs[idx - 1];
                    const isNewSurah = !prev || prev.surahNumber !== ayah.surahNumber;
                    return (
                      <div key={`${ayah.surahNumber}_${ayah.numberInSurah}`}>
                        {isNewSurah && (
                          <div
                            className={`mb-3 rounded-2xl border py-2 text-center ${ps.headerBg} ${ps.border}`}
                          >
                            <div className={`arabic-text text-xl font-bold ${ps.text}`}>
                              سُورَةُ {ayah.surahNameArabic}
                            </div>
                            <div className={`text-xs font-bold ${ps.muted}`}>
                              QS. {ayah.surahNameLatin}
                            </div>
                          </div>
                        )}
                        <div className={`border-b pb-3 ${ps.border}`}>
                          <p
                            dir="rtl"
                            lang="ar"
                            className={`arabic-text ${arabicSizeClass} text-right ${ps.text}`}
                          >
                            {ayah.text}{' '}
                            <span className="mx-1 inline-block text-[#B8862B]">
                              ﴿{toArabicIndic(ayah.numberInSurah)}﴾
                            </span>
                          </p>
                          {ayah.translationId && (
                            <p className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${ps.muted}`}>
                              {ayah.numberInSurah}. {ayah.translationId}
                            </p>
                          )}
                          <div className="mt-2">
                            <AyahAudioButton
                              surahNumber={ayah.surahNumber}
                              ayahNumber={ayah.numberInSurah}
                              reciterId={reciterId}
                              label="Putar Ayat"
                              compact
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Authentic Flowing Mushaf Madinah Paragraph Layout (Tap any verse for audio) */
                <div className="space-y-4">
                  <p className={`text-center text-[11px] font-bold ${ps.muted}`}>
                    Ketuk ayat mana saja untuk memutar audio murottal ayat tersebut
                  </p>
                  <div dir="rtl" lang="ar" className="text-justify leading-[2.45]">
                    {pageData.ayahs.map((ayah, idx) => {
                      const prev = pageData.ayahs[idx - 1];
                      const isNewSurah = !prev || prev.surahNumber !== ayah.surahNumber;
                      const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                      const selected = selectedAyahKey === key;
                      return (
                        <React.Fragment key={key}>
                          {isNewSurah && (
                            <div
                              dir="ltr"
                              className={`my-4 rounded-2xl border-2 py-2.5 text-center ${ps.headerBg} ${ps.border}`}
                            >
                              <div className={`arabic-text text-xl font-bold ${ps.text}`}>
                                {ayah.surahNameArabic}
                              </div>
                              <div className={`text-xs font-extrabold ${ps.muted}`}>
                                QS. {ayah.surahNameLatin}
                              </div>
                              {ayah.surahNumber !== 1 &&
                                ayah.surahNumber !== 9 &&
                                ayah.numberInSurah === 1 && (
                                  <div
                                    dir="rtl"
                                    className={`arabic-text mt-1 text-lg font-semibold ${ps.text}`}
                                  >
                                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                  </div>
                                )}
                            </div>
                          )}
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setSelectedAyahKey(selected ? null : key)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedAyahKey(selected ? null : key);
                              }
                            }}
                            className={`arabic-text ${arabicSizeClass} cursor-pointer rounded-lg px-0.5 transition-colors ${ps.text} ${
                              selected
                                ? 'bg-[#FDE68A]/70 text-[#0F172A]'
                                : 'hover:bg-[#FDE68A]/35'
                            }`}
                          >
                            {ayah.text}{' '}
                            <span className="mx-1 text-[#B8862B]">
                              ﴿{toArabicIndic(ayah.numberInSurah)}﴾
                            </span>{' '}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Floating selected-ayah quick audio bar */}
                  {selectedAyahKey && (() => {
                    const [sStr, aStr] = selectedAyahKey.split('_');
                    const found = pageData.ayahs.find(
                      (a) =>
                        a.surahNumber === Number(sStr) &&
                        a.numberInSurah === Number(aStr)
                    );
                    if (!found) return null;
                    return (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#F59E0B] bg-[#FFF7E6] p-3.5 text-[#0F172A]">
                        <div>
                          <div className="text-xs font-extrabold text-[#B45309]">
                            QS. {found.surahNameLatin}: Ayat {found.numberInSurah}
                          </div>
                          {found.translationId && (
                            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
                              {found.translationId}
                            </p>
                          )}
                        </div>
                        <AyahAudioButton
                          surahNumber={found.surahNumber}
                          ayahNumber={found.numberInSurah}
                          reciterId={reciterId}
                          label="Dengar Ayat Ini"
                          compact
                        />
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Bottom Mushaf Controls: Complete 1 Page + Next/Prev Page */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 ${ps.headerBg} ${ps.border}`}
        >
          <button
            type="button"
            disabled={pageNumber >= 604}
            onClick={() => setPageNumber((p) => Math.min(604, p + 1))}
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#DAE6FC] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#DBEAFE] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Hal. Berikutnya ({Math.min(604, pageNumber + 1)})
          </button>

          <button
            type="button"
            onClick={() => toggleCompletedPage(pageNumber)}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
              isCompleted
                ? 'bg-[#22C55E] text-white'
                : 'clay-btn-cta'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Halaman {pageNumber} Selesai Dibaca
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Tandai Selesai Baca Hal. {pageNumber}
              </>
            )}
          </button>

          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#DAE6FC] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#DBEAFE] disabled:opacity-40"
          >
            Hal. Sebelumnya ({Math.max(1, pageNumber - 1)})
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
