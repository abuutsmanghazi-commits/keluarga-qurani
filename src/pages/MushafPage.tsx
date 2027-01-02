import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Languages,
  Loader2,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { AyahAudioButton } from '../components/AyahAudioButton';
import { useApp } from '../context/AppContext';
import { SURAH_META } from '../data/surah-meta';
import {
  RECITERS,
  buildAyahAudioUrl,
} from '../lib/audio-service';
import {
  JUZ_START_PAGES,
  fetchMushafPage,
  type MushafPageData,
} from '../lib/quran-service';
import type { ArabicFontSize, ReciterId } from '../types/app';

type PaperTheme = 'quran_light' | 'madinah' | 'night';
type ReaderMode = 'reading' | 'translation';
type MushafFontStyle = 'madinah' | 'lpmq';

const MUSHAF_FONT_KEY = 'keluarga_qurani_mushaf_font_v1';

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
    state,
    activeMember,
    arabicSizeClass,
    reciterId,
    setReciterId,
    setArabicFontSize,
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
  const [readerMode, setReaderMode] = useState<ReaderMode>('reading');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('madinah');
  const [mushafFont, setMushafFont] = useState<MushafFontStyle>(() => {
    try {
      return window.localStorage.getItem(MUSHAF_FONT_KEY) === 'lpmq'
        ? 'lpmq'
        : 'madinah';
    } catch {
      return 'madinah';
    }
  });
  const [selectedAyahKey, setSelectedAyahKey] = useState<string | null>(null);

  const handleSelectMushafFont = (next: MushafFontStyle) => {
    setMushafFont(next);
    try {
      window.localStorage.setItem(MUSHAF_FONT_KEY, next);
    } catch {
      // ignore
    }
  };

  const mushafFontClass =
    mushafFont === 'lpmq' ? 'mushaf-font-lpmq' : 'mushaf-font-madinah';

  const mushafLineSizeClass =
    state.arabicFontSize === 'sm'
      ? 'mushaf-line-sm'
      : state.arabicFontSize === 'lg'
        ? 'mushaf-line-lg'
        : 'mushaf-line-md';

  // Page sequential audio playback (Quran.com bottom bar experience)
  const [playingPageIndex, setPlayingPageIndex] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopPageAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setPlayingPageIndex(null);
  };

  useEffect(() => stopPageAudio, []);

  useEffect(() => {
    if (initialPage && initialPage >= 1 && initialPage <= 604) {
      setPageNumber(initialPage);
      onClearInitialPage?.();
    }
  }, [initialPage, onClearInitialPage]);

  useEffect(() => {
    let active = true;
    stopPageAudio();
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
            : 'Gagal memuat halaman Mushaf.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageNumber]);

  const playAyahAtIndex = (index: number) => {
    if (!pageData || index >= pageData.ayahs.length) {
      stopPageAudio();
      return;
    }
    const ayah = pageData.ayahs[index];
    const url = buildAyahAudioUrl(
      ayah.surahNumber,
      ayah.numberInSurah,
      reciterId
    );
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (typeof Audio === 'undefined') {
      stopPageAudio();
      return;
    }
    const audio = new Audio(url);
    audioRef.current = audio;
    setPlayingPageIndex(index);
    setSelectedAyahKey(`${ayah.surahNumber}_${ayah.numberInSurah}`);
    audio.onended = () => playAyahAtIndex(index + 1);
    audio.onerror = () => stopPageAudio();
    void audio.play().catch(() => stopPageAudio());
  };

  const handleTogglePlayPage = () => {
    if (playingPageIndex !== null) {
      stopPageAudio();
    } else {
      playAyahAtIndex(0);
    }
  };

  const isCompleted = (activeMember.completedPages ?? []).includes(pageNumber);

  const paperStyles: Record<
    PaperTheme,
    {
      sheet: string;
      border: string;
      text: string;
      muted: string;
      headerBg: string;
      accent: string;
      highlight: string;
    }
  > = {
    quran_light: {
      sheet: 'bg-white',
      border: 'border-[#E2E8F0]',
      text: 'text-[#18181B]',
      muted: 'text-[#64748B]',
      headerBg: 'bg-[#F8FAFC]',
      accent: 'text-[#0D9488]',
      highlight: 'bg-[#CCFBF1]/70',
    },
    madinah: {
      sheet: 'bg-[#F6F2E9]',
      border: 'border-[#E6DEC8]',
      text: 'text-[#141413]',
      muted: 'text-[#6B655B]',
      headerBg: 'bg-[#EFE9DA]',
      accent: 'text-[#0E7C6B]',
      highlight: 'bg-[#D1F2EB]',
    },
    night: {
      sheet: 'bg-[#1F2125]',
      border: 'border-[#343A40]',
      text: 'text-[#F8FAFC]',
      muted: 'text-[#94A3B8]',
      headerBg: 'bg-[#16181C]',
      accent: 'text-[#2DD4BF]',
      highlight: 'bg-[#134E4A]/70',
    },
  };

  const ps = paperStyles[paperTheme];
  const primarySurah = pageData?.ayahs[0];
  const hizbApprox = Math.min(60, Math.ceil((pageNumber / 604) * 60));

  return (
    <div className="space-y-4">
      {/* Top Quran.com-inspired Mushaf Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block rounded-full bg-[#CCFBF1] px-3 py-0.5 text-xs font-extrabold text-[#0F766E]">
            MUSHAF ALA QURAN.COM • 30 JUZ • 604 HALAMAN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Baca Mushaf Al-Qur'an
          </h1>
        </div>

        {/* Quran.com Signature Mode Toggle: Reading (Mushaf) vs Translation (Ayat + Arti) */}
        <div
          className="inline-flex rounded-full border-2 border-[#CBD5E1] bg-white p-1 shadow-xs"
          role="tablist"
          aria-label="Mode tampilan Mushaf"
        >
          <button
            type="button"
            role="tab"
            aria-selected={readerMode === 'reading'}
            onClick={() => setReaderMode('reading')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              readerMode === 'reading'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Reading (Mushaf)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={readerMode === 'translation'}
            onClick={() => setReaderMode('translation')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              readerMode === 'translation'
                ? 'bg-[#0D9488] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            Translation
          </button>
        </div>
      </div>

      {/* Quran.com Quick Jump + Reading Settings Strip */}
      <section className="clay-card space-y-3 p-4">
        <div className="grid gap-2.5 sm:grid-cols-3">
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
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F8FAFC] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#0D9488]"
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
              Halaman Mushaf (1–604)
            </label>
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
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F8FAFC] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#0D9488]"
            />
          </div>

          <div>
            <label
              htmlFor="mushaf-surah-jump"
              className="mb-1 block text-[11px] font-extrabold text-[#475569]"
            >
              Lompat ke Surat
            </label>
            <select
              id="mushaf-surah-jump"
              value=""
              onChange={(e) => {
                const p = Number(e.target.value);
                if (p >= 1 && p <= 604) setPageNumber(p);
              }}
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F8FAFC] px-3 py-2 text-xs font-extrabold text-[#0F172A] outline-none focus:border-[#0D9488]"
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
        </div>

        {/* Theme, Font Size & Qari Row (Quran.com toolbar) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setPaperTheme('quran_light')}
                aria-label="Tema putih Quran.com"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  paperTheme === 'quran_light'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Putih
              </button>
              <button
                type="button"
                onClick={() => setPaperTheme('madinah')}
                aria-label="Tema sepia Madinah"
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  paperTheme === 'madinah'
                    ? 'bg-[#D97706] text-white'
                    : 'text-[#475569]'
                }`}
              >
                Sepia
              </button>
              <button
                type="button"
                onClick={() => setPaperTheme('night')}
                aria-label="Tema gelap Quran.com"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  paperTheme === 'night'
                    ? 'bg-[#1F2125] text-white'
                    : 'text-[#475569]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Gelap
              </button>
            </div>

            <div className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
              {(
                [
                  { id: 'sm', label: 'A-' },
                  { id: 'md', label: 'A' },
                  { id: 'lg', label: 'A+' },
                ] as Array<{ id: ArabicFontSize; label: string }>
              ).map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => setArabicFontSize(fs.id)}
                  className={`rounded-full px-2 py-1 text-[11px] font-extrabold ${
                    state.arabicFontSize === fs.id
                      ? 'bg-[#0D9488] text-white'
                      : 'text-[#475569]'
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>

            {/* Official Font Style Toggle: Madinah Utsmani vs LPMQ Kemenag RI */}
            <div
              className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5"
              role="group"
              aria-label="Pilih gaya font Mushaf"
            >
              <button
                type="button"
                onClick={() => handleSelectMushafFont('madinah')}
                aria-pressed={mushafFont === 'madinah'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                  mushafFont === 'madinah'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569]'
                }`}
              >
                Madinah (Utsmani)
              </button>
              <button
                type="button"
                onClick={() => handleSelectMushafFont('lpmq')}
                aria-pressed={mushafFont === 'lpmq'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                  mushafFont === 'lpmq'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569]'
                }`}
              >
                LPMQ Kemenag
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="mushaf-qari-select" className="sr-only">
              Pilih Qari
            </label>
            <select
              id="mushaf-qari-select"
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value as ReciterId)}
              className="rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-[#0F172A] outline-none"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  Qari: {r.shortName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleTogglePlayPage}
              disabled={!pageData || loading}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                playingPageIndex !== null
                  ? 'bg-[#0D9488] text-white'
                  : 'border border-[#0D9488] bg-[#CCFBF1]/50 text-[#0F766E] hover:bg-[#CCFBF1]'
              }`}
            >
              {playingPageIndex !== null ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Hentikan Audio
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Putar Halaman
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Quran.com Clean Mushaf Canvas */}
      <section
        data-testid="mushaf-sheet"
        className={`overflow-hidden rounded-[26px] border-2 shadow-sm transition-colors ${ps.sheet} ${ps.border}`}
      >
        {/* Minimal Quran.com Info Header (shown in Translation mode; Reading mode uses clean parchment header) */}
        {readerMode === 'translation' && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-xs font-bold ${ps.headerBg} ${ps.border} ${ps.muted}`}
          >
            <div className="flex items-center gap-2">
              <span className={`font-extrabold ${ps.accent}`}>
                {primarySurah?.surahNameLatin ?? "Al-Qur'an"}
              </span>
              <span>•</span>
              <span>Juz {pageData?.juz ?? '—'}</span>
              <span>•</span>
              <span>Hizb {hizbApprox}</span>
            </div>

            <div className="flex items-center gap-2">
              <Bookmark className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>Halaman {pageNumber} / 604</span>
            </div>
          </div>
        )}

        {/* Minimal Page Sheet Canvas */}
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-8 sm:py-7">
          {loading ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#0D9488]" />
              <p className={`mt-3 text-sm font-bold ${ps.muted}`}>
                Memuat Halaman {pageNumber} Mushaf 15 Baris...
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

              {readerMode === 'translation' ? (
                /* QURAN.COM TRANSLATION VIEW: Verse key sidebar + Arabic + Kemenag Translation */
                <div className="divide-y divide-[#E2E8F0]/70">
                  {pageData.ayahs.map((ayah, idx) => {
                    const prev = pageData.ayahs[idx - 1];
                    const isNewSurah = !prev || prev.surahNumber !== ayah.surahNumber;
                    const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                    const isPlayingThis = playingPageIndex === idx;
                    return (
                      <div key={key} className="py-5 first:pt-0">
                        {isNewSurah && (
                          <div
                            className={`mb-5 rounded-2xl border py-3.5 text-center ${ps.headerBg} ${ps.border}`}
                          >
                            <div className={`arabic-text text-2xl font-bold ${ps.text}`}>
                              سُورَةُ {ayah.surahNameArabic}
                            </div>
                            <div className={`mt-0.5 text-xs font-extrabold ${ps.accent}`}>
                              QS. {ayah.surahNameLatin} ({ayah.surahNumber})
                            </div>
                            {ayah.surahNumber !== 1 &&
                              ayah.surahNumber !== 9 &&
                              ayah.numberInSurah === 1 && (
                                <div
                                  dir="rtl"
                                  className={`arabic-text mt-2 text-xl font-semibold ${ps.text}`}
                                >
                                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                </div>
                              )}
                          </div>
                        )}

                        <div
                          className={`flex flex-col gap-3 rounded-2xl p-2 transition-colors sm:flex-row sm:gap-5 ${
                            isPlayingThis ? ps.highlight : ''
                          }`}
                        >
                          <div className="flex items-center gap-2 sm:w-20 sm:flex-col sm:items-start">
                            <span
                              className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${ps.headerBg} ${ps.muted}`}
                            >
                              {ayah.surahNumber}:{ayah.numberInSurah}
                            </span>
                            <AyahAudioButton
                              surahNumber={ayah.surahNumber}
                              ayahNumber={ayah.numberInSurah}
                              reciterId={reciterId}
                              label="Putar"
                              compact
                            />
                          </div>

                          <div className="flex-1">
                            <p
                              dir="rtl"
                              lang="ar"
                              className={`arabic-text ${mushafFontClass} ${arabicSizeClass} text-right leading-[2.2] ${ps.text}`}
                            >
                              {ayah.text}{' '}
                              <span className="ayah-end-badge mx-1">
                                {toArabicIndic(ayah.numberInSurah)}
                              </span>
                            </p>
                            {ayah.translationId && (
                              <p
                                className={`mt-2.5 text-sm leading-relaxed ${ps.muted}`}
                              >
                                {ayah.translationId}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* AUTHENTIC 15-LINE MUSHAF MADINAH PER-PAGE LAYOUT */
                <div className="mushaf-page-frame">
                  {/* Minimalist Top Running Header matching Printed Mushaf (Left: Surat, Right: Juz') */}
                  <div
                    className={`mb-4 flex items-center justify-between text-xs font-semibold sm:text-sm ${ps.muted}`}
                  >
                    <span>
                      Surat {primarySurah?.surahNameLatin ?? "Al-Qur'an"}
                    </span>
                    <span>Juz&apos; {pageData.juz}</span>
                  </div>

                  {pageData.lines && pageData.lines.length > 0 ? (
                    /* Exact 15-Baris Line-by-Line Justified Mushaf Madinah */
                    <div
                      data-testid="mushaf-15-lines"
                      className="space-y-1 sm:space-y-1.5"
                    >
                      {pageData.lines.map((line) => {
                        const isSpecialCenteredPage =
                          pageNumber <= 2 || line.tokens.length <= 3;
                        return (
                          <div key={line.lineNumber}>
                            {line.surahStart && (
                              <div className="my-3 text-center">
                                <div
                                  className={`rounded-2xl border py-2 ${ps.headerBg} ${ps.border}`}
                                >
                                  <div
                                    className={`arabic-text ${mushafFontClass} text-xl font-bold ${ps.text}`}
                                  >
                                    سُورَةُ {line.surahStart.surahNameArabic}
                                  </div>
                                  <div
                                    className={`text-[11px] font-bold ${ps.muted}`}
                                  >
                                    Surat {line.surahStart.surahNameLatin}
                                  </div>
                                </div>
                                {line.surahStart.showBismillah && (
                                  <div
                                    dir="rtl"
                                    lang="ar"
                                    className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} mt-1.5 text-center ${ps.text}`}
                                  >
                                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                  </div>
                                )}
                              </div>
                            )}

                            <div
                              dir="rtl"
                              lang="ar"
                              className={`mushaf-line-row ${mushafFontClass} ${mushafLineSizeClass} ${ps.text} ${
                                isSpecialCenteredPage
                                  ? 'mushaf-line-row-centered'
                                  : ''
                              }`}
                            >
                              {line.tokens.map((tok, tIdx) => {
                                const key = `${tok.surahNumber}_${tok.ayahNumber}`;
                                const selected = selectedAyahKey === key;
                                if (tok.isEndMarker) {
                                  return (
                                    <button
                                      key={`${line.lineNumber}_end_${tIdx}`}
                                      type="button"
                                      onClick={() =>
                                        setSelectedAyahKey(selected ? null : key)
                                      }
                                      aria-label={`Ayat ${tok.ayahNumber}`}
                                      className={`ayah-end-badge shrink-0 cursor-pointer transition-transform hover:scale-110 ${
                                        selected ? 'ring-2 ring-[#0D9488]' : ''
                                      }`}
                                    >
                                      {toArabicIndic(tok.ayahNumber)}
                                    </button>
                                  );
                                }
                                return (
                                  <span
                                    key={`${line.lineNumber}_w_${tIdx}`}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() =>
                                      setSelectedAyahKey(selected ? null : key)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setSelectedAyahKey(
                                          selected ? null : key
                                        );
                                      }
                                    }}
                                    className={`cursor-pointer rounded px-0.5 transition-colors ${
                                      selected
                                        ? ps.highlight
                                        : 'hover:bg-[#0D9488]/10'
                                    }`}
                                  >
                                    {tok.text}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Clean Justified Fallback Layout (AlQuran.cloud / Offline Bundle) */
                    <div
                      dir="rtl"
                      lang="ar"
                      className="text-justify leading-[2.35]"
                      style={{ textAlignLast: pageNumber <= 2 ? 'center' : 'justify' }}
                    >
                      {pageData.ayahs.map((ayah, idx) => {
                        const prev = pageData.ayahs[idx - 1];
                        const isNewSurah =
                          !prev || prev.surahNumber !== ayah.surahNumber;
                        const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                        const selected = selectedAyahKey === key;
                        return (
                          <React.Fragment key={key}>
                            {isNewSurah && (
                              <div
                                dir="ltr"
                                className="my-4 text-center"
                                style={{ textAlignLast: 'center' }}
                              >
                                <div
                                  className={`rounded-2xl border py-2 ${ps.headerBg} ${ps.border}`}
                                >
                                  <div
                                    className={`arabic-text ${mushafFontClass} text-xl font-bold ${ps.text}`}
                                  >
                                    {ayah.surahNameArabic}
                                  </div>
                                  <div
                                    className={`text-[11px] font-bold ${ps.muted}`}
                                  >
                                    Surat {ayah.surahNameLatin}
                                  </div>
                                </div>
                                {ayah.surahNumber !== 1 &&
                                  ayah.surahNumber !== 9 &&
                                  ayah.numberInSurah === 1 && (
                                    <div
                                      dir="rtl"
                                      className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} mt-1.5 text-center ${ps.text}`}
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
                              className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} cursor-pointer rounded px-0.5 transition-colors ${ps.text} ${
                                selected
                                  ? ps.highlight
                                  : 'hover:bg-[#0D9488]/10'
                              }`}
                            >
                              {ayah.text}{' '}
                              <span className="ayah-end-badge mx-1">
                                {toArabicIndic(ayah.numberInSurah)}
                              </span>{' '}
                            </span>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}

                  {/* Minimalist Bottom-Left Page Number (matching Mushaf reference!) */}
                  <div
                    className={`mt-4 flex items-center justify-between text-xs font-semibold ${ps.muted}`}
                  >
                    <span>{pageNumber}</span>
                    <span className="text-[10px] opacity-75">
                      Ketuk ayat untuk terjemahan & murottal
                    </span>
                  </div>

                  {/* Selected Ayah Pop-up Bar */}
                  {selectedAyahKey && (() => {
                    const [sStr, aStr] = selectedAyahKey.split('_');
                    const found = pageData.ayahs.find(
                      (a) =>
                        a.surahNumber === Number(sStr) &&
                        a.numberInSurah === Number(aStr)
                    );
                    if (!found) return null;
                    return (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#0D9488] bg-[#F0FDFA] p-3.5 text-[#0F172A]">
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E]">
                            <Volume2 className="h-3.5 w-3.5" />
                            QS. {found.surahNameLatin} ({found.surahNumber}:
                            {found.numberInSurah})
                          </div>
                          {found.translationId && (
                            <p className="mt-1 text-xs font-semibold text-[#334155]">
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

              <div
                data-testid="mushaf-legal-attribution"
                className={`mt-5 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2 text-center text-[11px] font-semibold ${ps.headerBg} ${ps.border} ${ps.muted}`}
              >
                <ShieldCheck className={`h-3.5 w-3.5 shrink-0 ${ps.accent}`} />
                <span>
                  Sumber Resmi: Mushaf 15 Baris Rasm Utsmani 604 Hal (Quran.com /
                  KFGQPC / Tanzil.net CC BY 3.0) • Terjemahan Kemenag RI • Font{' '}
                  {mushafFont === 'lpmq'
                    ? 'LPMQ Kemenag RI'
                    : 'Utsmani Madinah'}{' '}
                  • Tanpa modifikasi ayat.
                </span>
              </div>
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
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#F0FDFA] disabled:opacity-40"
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
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#F0FDFA] disabled:opacity-40"
          >
            Hal. Sebelumnya ({Math.max(1, pageNumber - 1)})
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
