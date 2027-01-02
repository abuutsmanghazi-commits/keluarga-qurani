import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  EyeOff,
  Languages,
  Loader2,
  Map as MapIcon,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  Palette,
  Pause,
  Play,
  Repeat,
  ShieldCheck,
  StickyNote,
  Sun,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { AyahAudioButton } from '../components/AyahAudioButton';
import {
  BookmarkRibbon,
  SurahOrnamentBanner,
} from '../components/MushafOrnaments';
import { useApp } from '../context/AppContext';
import { SURAH_META } from '../data/surah-meta';
import { RECITERS, buildAyahAudioUrl } from '../lib/audio-service';
import {
  loadMushafHifzData,
  saveMushafHifzData,
  type MushafHifzProfileData,
  type PageMemorizationStrength,
} from '../lib/mushaf-hifz-storage';
import {
  loadQcfPageFont,
  prefetchQcfPageFont,
  type QcfVariant,
} from '../lib/qcf-font-loader';
import {
  JUZ_START_PAGES,
  fetchMushafPage,
  getPageRangeForJuz,
  type MushafPageData,
} from '../lib/quran-service';
import {
  TAJWEED_LEGEND,
  detectWordTajweedRule,
  doesTranscriptMatchAyah,
  getTajweedClassForRule,
} from '../lib/tajweed-highlighter';
import type { ArabicFontSize, ReciterId } from '../types/app';

type PaperTheme = 'quran_light' | 'madinah' | 'night';
type ReaderMode = 'reading' | 'translation';
type MushafFontStyle = 'madinah' | 'lpmq';
type HifzMaskMode = 'normal' | 'first_word' | 'hidden';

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

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0?: { transcript?: string } }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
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
  const [secondPageData, setSecondPageData] = useState<MushafPageData | null>(
    null
  );
  const [source, setSource] = useState<'cache' | 'network' | 'offline_bundle'>(
    'network'
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [readerMode, setReaderMode] = useState<ReaderMode>('reading');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('madinah');
  const [twoPageSpread, setTwoPageSpread] = useState(false);
  const [tajweedEnabled, setTajweedEnabled] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [hifzMode, setHifzMode] = useState<HifzMaskMode>('normal');
  const [revealedAyahKeys, setRevealedAyahKeys] = useState<string[]>([]);
  const [tikrarRepeat, setTikrarRepeat] = useState<1 | 3 | 5 | 7>(1);
  const [showNotesPanel, setShowNotesPanel] = useState(false);
  const [showMemMap, setShowMemMap] = useState(false);
  const [loadedQcfFonts, setLoadedQcfFonts] = useState<Record<string, string>>(
    {}
  );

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

  // HafalanKu per-member Hifz data (Weak ayahs, Page notes, Memorization strength map)
  const [hifzData, setHifzData] = useState<MushafHifzProfileData>(() =>
    loadMushafHifzData(activeMember.id)
  );

  useEffect(() => {
    setHifzData(loadMushafHifzData(activeMember.id));
  }, [activeMember.id]);

  const updateHifzData = (
    updater: (prev: MushafHifzProfileData) => MushafHifzProfileData
  ) => {
    setHifzData((prev) => {
      const next = updater(prev);
      saveMushafHifzData(activeMember.id, next);
      return next;
    });
  };

  // Voice-assisted Simak Hafalan (Web Speech API ar-SA)
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceStatusMsg, setVoiceStatusMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stopVoiceSimak = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListeningVoice(false);
  };

  useEffect(() => stopVoiceSimak, []);

  // Page sequential audio playback with Tikrar repeat
  const [playingPageIndex, setPlayingPageIndex] = useState<number | null>(null);
  const [currentRepeatNum, setCurrentRepeatNum] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopPageAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setPlayingPageIndex(null);
    setCurrentRepeatNum(1);
  };

  useEffect(() => stopPageAudio, []);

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

  useEffect(() => {
    if (initialPage && initialPage >= 1 && initialPage <= 604) {
      setPageNumber(initialPage);
      onClearInitialPage?.();
    }
  }, [initialPage, onClearInitialPage]);

  useEffect(() => {
    let active = true;
    stopPageAudio();
    stopVoiceSimak();
    setLoading(true);
    setError(null);
    setSelectedAyahKey(null);
    setRevealedAyahKeys([]);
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
          err instanceof Error ? err.message : 'Gagal memuat halaman Mushaf.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageNumber]);

  // Load companion second page when 2-page book spread mode is active
  useEffect(() => {
    if (!twoPageSpread || pageNumber >= 604) {
      setSecondPageData(null);
      return;
    }
    let active = true;
    fetchMushafPage(pageNumber + 1)
      .then((res) => {
        if (active) setSecondPageData(res.data);
      })
      .catch(() => {
        if (active) setSecondPageData(null);
      });
    return () => {
      active = false;
    };
  }, [twoPageSpread, pageNumber]);

  // Dynamically load official QCF v4 COLRv1 Tajweed (or QCF v2 plain) per-page font
  const activeQcfVariant: QcfVariant = tajweedEnabled
    ? 'v4_tajweed'
    : 'v2_plain';

  useEffect(() => {
    if (mushafFont !== 'madinah') return;
    let active = true;
    const pagesToLoad = twoPageSpread && pageNumber < 604
      ? [pageNumber, pageNumber + 1]
      : [pageNumber];

    for (const p of pagesToLoad) {
      const cacheKey = `${p}_${activeQcfVariant}`;
      void loadQcfPageFont(p, activeQcfVariant).then((family) => {
        if (!active || !family) return;
        setLoadedQcfFonts((prev) =>
          prev[cacheKey] === family ? prev : { ...prev, [cacheKey]: family }
        );
      });
    }

    // Quietly prefetch next page font for instant page turns
    if (pageNumber < 604) {
      prefetchQcfPageFont(pageNumber + 1, activeQcfVariant);
    }

    return () => {
      active = false;
    };
  }, [pageNumber, twoPageSpread, activeQcfVariant, mushafFont]);

  const playAyahAtIndex = (index: number, repeatCount = 1) => {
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
    setCurrentRepeatNum(repeatCount);
    setSelectedAyahKey(`${ayah.surahNumber}_${ayah.numberInSurah}`);
    audio.onended = () => {
      if (repeatCount < tikrarRepeat) {
        playAyahAtIndex(index, repeatCount + 1);
      } else {
        playAyahAtIndex(index + 1, 1);
      }
    };
    audio.onerror = () => stopPageAudio();
    void audio.play().catch(() => stopPageAudio());
  };

  const handleTogglePlayPage = () => {
    if (playingPageIndex !== null) {
      stopPageAudio();
    } else {
      playAyahAtIndex(0, 1);
    }
  };

  const handleToggleVoiceSimak = () => {
    if (isListeningVoice) {
      stopVoiceSimak();
      setVoiceStatusMsg('Simak mikrofon dihentikan.');
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!RecCtor) {
      setVoiceStatusMsg(
        'Pengenalan suara Arab belum tersedia di browser ini (gunakan Chrome/Edge). Anda tetap bisa mengetuk ayat pada Mode Hafalan untuk membuka bacaan.'
      );
      return;
    }
    try {
      const rec = new RecCtor();
      rec.lang = 'ar-SA';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (ev) => {
        const latest =
          ev.results[ev.results.length - 1]?.[0]?.transcript ?? '';
        if (!latest || !pageData) return;
        for (const ayah of pageData.ayahs) {
          if (doesTranscriptMatchAyah(latest, ayah.text)) {
            const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
            setSelectedAyahKey(key);
            setRevealedAyahKeys((prev) =>
              prev.includes(key) ? prev : [...prev, key]
            );
            setVoiceStatusMsg(
              `✓ Terbaca cocok: QS. ${ayah.surahNameLatin} ayat ${ayah.numberInSurah}`
            );
            break;
          }
        }
      };
      rec.onerror = () => {
        setVoiceStatusMsg(
          'Mikrofon belum mendapat izin atau tidak mendengar suara. Pastikan mikrofon aktif.'
        );
        setIsListeningVoice(false);
      };
      rec.onend = () => {
        setIsListeningVoice(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListeningVoice(true);
      setVoiceStatusMsg(
        '🎙️ Menyimak hafalan Arab... Bacalah ayat di halaman ini, ayat akan terbuka & tersorot otomatis!'
      );
    } catch {
      setVoiceStatusMsg('Gagal memulai mikrofon simak hafalan.');
      setIsListeningVoice(false);
    }
  };

  const toggleWeakAyah = (key: string) => {
    updateHifzData((prev) => {
      const exists = prev.weakAyahs.includes(key);
      return {
        ...prev,
        weakAyahs: exists
          ? prev.weakAyahs.filter((k) => k !== key)
          : [...prev.weakAyahs, key],
      };
    });
  };

  const setCurrentPageNote = (text: string) => {
    updateHifzData((prev) => ({
      ...prev,
      pageNotes: {
        ...prev.pageNotes,
        [pageNumber]: text,
      },
    }));
  };

  const setCurrentPageStrength = (strength: PageMemorizationStrength) => {
    updateHifzData((prev) => ({
      ...prev,
      pageStrength: {
        ...prev.pageStrength,
        [pageNumber]: strength,
      },
    }));
  };

  const handleTapAyah = (key: string) => {
    if (hifzMode !== 'normal' && !revealedAyahKeys.includes(key)) {
      setRevealedAyahKeys((prev) => [...prev, key]);
    }
    setSelectedAyahKey((prev) => (prev === key ? null : key));
  };

  const isCompleted = (activeMember.completedPages ?? []).includes(pageNumber);
  const weakSet = useMemo(
    () => new Set(hifzData.weakAyahs),
    [hifzData.weakAyahs]
  );
  const currentPageStrength = hifzData.pageStrength[pageNumber];
  const currentPageNote = hifzData.pageNotes[pageNumber] ?? '';

  const weakAyahsOnThisPage = useMemo(() => {
    if (!pageData) return [];
    return pageData.ayahs.filter((a) =>
      weakSet.has(`${a.surahNumber}_${a.numberInSurah}`)
    );
  }, [pageData, weakSet]);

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
      sheet: 'bg-[#FBF8F1]',
      border: 'border-[#E8DFC8]',
      text: 'text-[#141413]',
      muted: 'text-[#6B655B]',
      headerBg: 'bg-[#F2ECDD]',
      accent: 'text-[#8C583A]',
      highlight: 'bg-[#EFE2C6]',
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
  const currentJuzRange = getPageRangeForJuz(pageData?.juz ?? 1);

  const renderMushafReadingSheet = (data: MushafPageData) => {
    const firstSurah = data.ayahs[0];
    const seenFirstWordForAyah = new Set<string>();
    const qcfFontFamily =
      mushafFont === 'madinah'
        ? loadedQcfFonts[`${data.pageNumber}_${activeQcfVariant}`] ?? null
        : null;
    const useQcfGlyphs = Boolean(qcfFontFamily);
    const pageHizb =
      data.hizb ?? Math.min(60, Math.ceil((data.pageNumber / 604) * 60));

    const isTokenMasked = (key: string, isFirstWordOfAyah: boolean): boolean => {
      if (hifzMode === 'normal') return false;
      if (revealedAyahKeys.includes(key)) return false;
      if (hifzMode === 'first_word' && isFirstWordOfAyah) return false;
      return true;
    };

    return (
      <div className="mushaf-page-frame">
        {/* Minimalist Printed-Mushaf Running Header (Left: Surah, Right: Juz • Hizb) */}
        <div
          className={`mb-4 flex items-center justify-between pr-9 text-xs font-semibold sm:pr-11 sm:text-sm ${ps.muted}`}
        >
          <span>{firstSurah?.surahNameLatin ?? "Al-Qur'an"}</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Juz {data.juz}</span>
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A96F4B]" />
            <span>Hizb {pageHizb}</span>
          </span>
        </div>

        {data.lines && data.lines.length > 0 ? (
          <div data-testid="mushaf-15-lines" className="space-y-1 sm:space-y-1.5">
            {data.lines.map((line) => {
              const isSpecialCenteredPage =
                data.pageNumber <= 2 || line.tokens.length <= 3;
              return (
                <div key={`${data.pageNumber}_${line.lineNumber}`}>
                  {line.surahStart && (
                    <div className="my-2.5 text-center">
                      <SurahOrnamentBanner
                        surahNameArabic={line.surahStart.surahNameArabic}
                        surahNameLatin={line.surahStart.surahNameLatin}
                        isNight={paperTheme === 'night'}
                      />
                      {line.surahStart.showBismillah && (
                        <div
                          dir="rtl"
                          lang="ar"
                          className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} my-1 text-center ${ps.text}`}
                        >
                          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    dir="rtl"
                    lang="ar"
                    style={
                      useQcfGlyphs && qcfFontFamily
                        ? { fontFamily: `'${qcfFontFamily}', 'KFGQPC Uthmanic Script HAFS', serif` }
                        : undefined
                    }
                    className={`mushaf-line-row ${
                      useQcfGlyphs ? 'mushaf-qcf-line' : mushafFontClass
                    } ${mushafLineSizeClass} ${ps.text} ${
                      isSpecialCenteredPage ? 'mushaf-line-row-centered' : ''
                    }`}
                  >
                    {line.tokens.map((tok, tIdx) => {
                      const key = `${tok.surahNumber}_${tok.ayahNumber}`;
                      const selected = selectedAyahKey === key;
                      const isWeak = weakSet.has(key);

                      // When QCF per-page font is active, render authentic KFGQPC QCF v4 COLRv1 glyph (including built-in octagonal floral ayah marker!)
                      if (useQcfGlyphs && tok.codeV2) {
                        if (tok.isEndMarker) {
                          return (
                            <button
                              key={`${data.pageNumber}_${line.lineNumber}_end_${tIdx}`}
                              type="button"
                              onClick={() => handleTapAyah(key)}
                              aria-label={`Ayat ${tok.ayahNumber}`}
                              className={`shrink-0 cursor-pointer rounded px-0.5 transition-transform hover:scale-105 ${
                                selected ? ps.highlight : ''
                              } ${isWeak ? 'text-[#B45309]' : ''}`}
                            >
                              {tok.codeV2}
                            </button>
                          );
                        }

                        const isFirstWord = !seenFirstWordForAyah.has(key);
                        if (isFirstWord) seenFirstWordForAyah.add(key);
                        const masked = isTokenMasked(key, isFirstWord);

                        return (
                          <span
                            key={`${data.pageNumber}_${line.lineNumber}_w_${tIdx}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleTapAyah(key)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleTapAyah(key);
                              }
                            }}
                            className={`cursor-pointer rounded px-0.5 transition-all ${
                              selected ? ps.highlight : 'hover:bg-[#A96F4B]/10'
                            } ${
                              isWeak
                                ? 'underline decoration-[#F59E0B] decoration-dashed decoration-2 underline-offset-4'
                                : ''
                            } ${
                              masked
                                ? 'select-none bg-[#CBD5E1]/60 text-transparent blur-[5px]'
                                : ''
                            }`}
                          >
                            {tok.codeV2}
                          </span>
                        );
                      }

                      // Graceful Unicode Uthmani / LPMQ fallback before QCF font loads or offline
                      if (tok.isEndMarker) {
                        return (
                          <button
                            key={`${data.pageNumber}_${line.lineNumber}_end_${tIdx}`}
                            type="button"
                            onClick={() => handleTapAyah(key)}
                            aria-label={`Ayat ${tok.ayahNumber}`}
                            className={`ayah-end-badge shrink-0 cursor-pointer transition-transform hover:scale-110 ${
                              selected ? 'ring-2 ring-[#0D9488]' : ''
                            } ${isWeak ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]' : ''}`}
                          >
                            {toArabicIndic(tok.ayahNumber)}
                          </button>
                        );
                      }

                      const isFirstWord = !seenFirstWordForAyah.has(key);
                      if (isFirstWord) seenFirstWordForAyah.add(key);

                      const masked = isTokenMasked(key, isFirstWord);
                      const tajweedClass =
                        tajweedEnabled && !masked
                          ? getTajweedClassForRule(detectWordTajweedRule(tok.text))
                          : '';

                      return (
                        <span
                          key={`${data.pageNumber}_${line.lineNumber}_w_${tIdx}`}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleTapAyah(key)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleTapAyah(key);
                            }
                          }}
                          className={`cursor-pointer rounded px-0.5 transition-all ${tajweedClass} ${
                            selected ? ps.highlight : 'hover:bg-[#A96F4B]/10'
                          } ${
                            isWeak
                              ? 'underline decoration-[#F59E0B] decoration-dashed decoration-2 underline-offset-4'
                              : ''
                          } ${
                            masked
                              ? 'select-none bg-[#CBD5E1]/60 text-transparent blur-[4px]'
                              : ''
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
            style={{
              textAlignLast: data.pageNumber <= 2 ? 'center' : 'justify',
            }}
          >
            {data.ayahs.map((ayah, idx) => {
              const prev = data.ayahs[idx - 1];
              const isNewSurah = !prev || prev.surahNumber !== ayah.surahNumber;
              const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
              const selected = selectedAyahKey === key;
              const isWeak = weakSet.has(key);
              const words = ayah.text.split(/\s+/).filter(Boolean);

              return (
                <React.Fragment key={key}>
                  {isNewSurah && (
                    <div
                      dir="ltr"
                      className="my-3 text-center"
                      style={{ textAlignLast: 'center' }}
                    >
                      <SurahOrnamentBanner
                        surahNameArabic={ayah.surahNameArabic}
                        surahNameLatin={ayah.surahNameLatin}
                        isNight={paperTheme === 'night'}
                      />
                      {ayah.surahNumber !== 1 &&
                        ayah.surahNumber !== 9 &&
                        ayah.numberInSurah === 1 && (
                          <div
                            dir="rtl"
                            className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} my-1 text-center ${ps.text}`}
                          >
                            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                          </div>
                        )}
                    </div>
                  )}
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={() => handleTapAyah(key)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapAyah(key);
                      }
                    }}
                    className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} cursor-pointer rounded px-0.5 transition-colors ${ps.text} ${
                      selected ? ps.highlight : 'hover:bg-[#A96F4B]/10'
                    } ${
                      isWeak
                        ? 'underline decoration-[#F59E0B] decoration-dashed decoration-2 underline-offset-4'
                        : ''
                    }`}
                  >
                    {words.map((w, wIdx) => {
                      const masked = isTokenMasked(key, wIdx === 0);
                      const tCls =
                        tajweedEnabled && !masked
                          ? getTajweedClassForRule(detectWordTajweedRule(w))
                          : '';
                      return (
                        <React.Fragment key={`${key}_fw_${wIdx}`}>
                          <span
                            className={`${tCls} ${
                              masked
                                ? 'rounded bg-[#CBD5E1]/60 text-transparent blur-[4px]'
                                : ''
                            }`}
                          >
                            {w}
                          </span>{' '}
                        </React.Fragment>
                      );
                    })}
                    <span
                      className={`ayah-end-badge mx-1 ${
                        isWeak
                          ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]'
                          : ''
                      }`}
                    >
                      {toArabicIndic(ayah.numberInSurah)}
                    </span>{' '}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Centered Subtle Page Number matching Mushaf Madinah print */}
        <div className={`mt-4 text-center text-xs font-semibold sm:text-sm ${ps.muted}`}>
          {data.pageNumber}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Title + Focus Mode + Reading/Translation Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {!focusMode && (
          <div>
            <span className="inline-block rounded-full bg-[#CCFBF1] px-3 py-0.5 text-xs font-extrabold text-[#0F766E]">
              MUSHAF QCF V4 TAJWID PER-HURUF • MODE HAFALAN & SIMAK MIKROFON
            </span>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              Baca Mushaf Al-Qur'an
            </h1>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            aria-pressed={focusMode}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition-colors ${
              focusMode
                ? 'border-[#8C583A] bg-[#8C583A] text-white'
                : 'border-[#E8DFC8] bg-[#FBF8F1] text-[#6B442A] hover:bg-[#F2ECDD]'
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Tampilkan Pengaturan
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Mode Baca Penuh
              </>
            )}
          </button>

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
      </div>

      {/* Navigation + HafalanKu Control Toolbar (hidden cleanly in Mode Baca Penuh!) */}
      {!focusMode && (
      <section className="clay-card space-y-3 p-4">
        {/* Jump Controls: Juz, Page, Surah */}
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

        {/* HafalanKu Features Row: Mode Hafalan (Hifz), Simak Mikrofon, Tajwid Warna, 2-Halaman, Catatan & Peta Hafalan */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3">
          {/* Mode Hafalan (Hifz Mode: Normal / Kata Pertama / Sembunyikan Ayat) */}
          <div
            className="inline-flex items-center rounded-full border-2 border-[#C4B5FD] bg-[#F5F3FF] p-0.5"
            role="group"
            aria-label="Mode Hafalan Mushaf"
          >
            <button
              type="button"
              onClick={() => {
                setHifzMode('normal');
                setRevealedAyahKeys([]);
              }}
              aria-pressed={hifzMode === 'normal'}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                hifzMode === 'normal'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5B21B6]'
              }`}
            >
              <Eye className="h-3 w-3" />
              Normal
            </button>
            <button
              type="button"
              onClick={() => {
                setHifzMode('first_word');
                setRevealedAyahKeys([]);
              }}
              aria-pressed={hifzMode === 'first_word'}
              className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                hifzMode === 'first_word'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5B21B6]'
              }`}
            >
              Kata Pertama
            </button>
            <button
              type="button"
              onClick={() => {
                setHifzMode('hidden');
                setRevealedAyahKeys([]);
              }}
              aria-pressed={hifzMode === 'hidden'}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                hifzMode === 'hidden'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5B21B6]'
              }`}
            >
              <EyeOff className="h-3 w-3" />
              Sembunyikan Ayat
            </button>
          </div>

          {hifzMode !== 'normal' && pageData && (
            <button
              type="button"
              onClick={() =>
                setRevealedAyahKeys((prev) =>
                  prev.length >= pageData.ayahs.length
                    ? []
                    : pageData.ayahs.map(
                        (a) => `${a.surahNumber}_${a.numberInSurah}`
                      )
                )
              }
              className="rounded-full border border-[#C4B5FD] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#5B21B6] hover:bg-[#EDE9FE]"
            >
              {revealedAyahKeys.length >= pageData.ayahs.length
                ? 'Tutup Semua'
                : 'Buka Semua'}
            </button>
          )}

          {/* Voice Simak Hafalan (Microphone) */}
          <button
            type="button"
            onClick={handleToggleVoiceSimak}
            aria-pressed={isListeningVoice}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
              isListeningVoice
                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                : 'border-[#93C5FD] bg-[#DBEAFE]/60 text-[#1842B4] hover:bg-[#DBEAFE]'
            }`}
          >
            {isListeningVoice ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                Stop Simak
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" />
                Simak Mikrofon
              </>
            )}
          </button>

          {/* Tajwid Berwarna Toggle */}
          <button
            type="button"
            onClick={() => setTajweedEnabled((v) => !v)}
            aria-pressed={tajweedEnabled}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
              tajweedEnabled
                ? 'border-[#DB2777] bg-[#FCE7F3] text-[#B81F64]'
                : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#DB2777]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            Tajwid Warna
          </button>

          {/* 2-Page Book Spread Toggle (Tablet / Desktop) */}
          <button
            type="button"
            onClick={() => setTwoPageSpread((v) => !v)}
            aria-pressed={twoPageSpread}
            className={`hidden items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors lg:inline-flex ${
              twoPageSpread
                ? 'border-[#0D9488] bg-[#CCFBF1] text-[#0F766E]'
                : 'border-[#CBD5E1] bg-white text-[#475569]'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            2 Halaman (Buku)
          </button>

          {/* Catatan Halaman Toggle */}
          <button
            type="button"
            onClick={() => setShowNotesPanel((v) => !v)}
            aria-pressed={showNotesPanel}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
              showNotesPanel || currentPageNote
                ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]'
                : 'border-[#CBD5E1] bg-white text-[#475569]'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
            Catatan Hal. {pageNumber}
          </button>

          {/* Peta Hafalan (Memorization Map) Toggle */}
          <button
            type="button"
            onClick={() => setShowMemMap((v) => !v)}
            aria-pressed={showMemMap}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition-colors ${
              showMemMap
                ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                : 'border-[#CBD5E1] bg-white text-[#475569]'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Peta Hafalan
          </button>
        </div>

        {/* Tajwid Color Legend when active */}
        {tajweedEnabled && (
          <div
            data-testid="tajweed-legend"
            className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#FBCFE8] bg-[#FDF2F8] px-3 py-2 text-[11px] font-bold"
          >
            <span className="font-extrabold text-[#9D174D]">Panduan Tajwid:</span>
            {TAJWEED_LEGEND.map((item) => (
              <span
                key={item.rule}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[#0F172A]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.dotColor }}
                />
                {item.label}
              </span>
            ))}
          </div>
        )}

        {/* Voice Simak Live Status Banner */}
        {voiceStatusMsg && (
          <div className="rounded-2xl border border-[#93C5FD] bg-[#EFF6FF] px-3.5 py-2 text-xs font-bold text-[#1842B4]">
            {voiceStatusMsg}
          </div>
        )}

        {/* Theme, Font, Size, Qari & Tikrar Row */}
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
                Krem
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

          {/* Qari + Tikrar Repeat + Putar Halaman */}
          <div className="flex flex-wrap items-center gap-1.5">
            <label htmlFor="mushaf-qari-select" className="sr-only">
              Pilih Qari
            </label>
            <select
              id="mushaf-qari-select"
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value as ReciterId)}
              className="rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#0F172A] outline-none"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  Qari: {r.shortName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                setTikrarRepeat((r) => (r === 1 ? 3 : r === 3 ? 5 : r === 5 ? 7 : 1))
              }
              title="Jumlah pengulangan audio (Tikrar) per ayat"
              className="inline-flex items-center gap-1 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-extrabold text-[#1842B4] hover:bg-[#DBEAFE]"
            >
              <Repeat className="h-3 w-3" />
              Tikrar {tikrarRepeat}×
            </button>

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
                  Stop ({currentRepeatNum}/{tikrarRepeat}×)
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
      )}

      {/* Collapsible Page Notes Panel (HafalanKu Catatan Halaman) */}
      {showNotesPanel && (
        <section className="clay-card-warm space-y-2 p-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="mushaf-page-note-input"
              className="text-xs font-extrabold text-[#78350F]"
            >
              📝 Catatan Khusus Halaman {pageNumber} (tersimpan otomatis untuk{' '}
              {activeMember.name})
            </label>
            <span className="text-[11px] font-bold text-[#B45309]">
              Pengingat ayat mutasyabihat / tajwid
            </span>
          </div>
          <textarea
            id="mushaf-page-note-input"
            rows={2}
            value={currentPageNote}
            onChange={(e) => setCurrentPageNote(e.target.value)}
            placeholder="Contoh: Hati-hati ujung ayat 19 dan awal ayat 21 sering tertukar..."
            className="w-full rounded-2xl border-2 border-[#F6DFB0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#F59E0B]"
          />
        </section>
      )}

      {/* Collapsible Peta Kekuatan Hafalan per Halaman (HafalanKu Memorization Map) */}
      {showMemMap && (
        <section
          data-testid="mushaf-memorization-map"
          className="clay-card space-y-3 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0F172A]">
                Peta Kekuatan Hafalan — Juz {pageData?.juz ?? 1} (Hal.{' '}
                {currentJuzRange.start}–{currentJuzRange.end})
              </h2>
              <p className="text-[11px] font-semibold text-[#475569]">
                Hijau = Mutqin • Biru = Lancar • Oranye = Lemah / Perlu Murajaah
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold">
              <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[#137336]">
                Mutqin:{' '}
                {
                  Object.values(hifzData.pageStrength).filter(
                    (s) => s === 'mutqin'
                  ).length
                }
              </span>
              <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[#1842B4]">
                Lancar:{' '}
                {
                  Object.values(hifzData.pageStrength).filter(
                    (s) => s === 'lancar'
                  ).length
                }
              </span>
              <span className="rounded-full bg-[#FEF4C7] px-2.5 py-0.5 text-[#B45309]">
                Lemah:{' '}
                {
                  Object.values(hifzData.pageStrength).filter(
                    (s) => s === 'lemah'
                  ).length
                }
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {Array.from(
              { length: currentJuzRange.end - currentJuzRange.start + 1 },
              (_, i) => currentJuzRange.start + i
            ).map((p) => {
              const st = hifzData.pageStrength[p];
              const isCurrent = p === pageNumber;
              const cls =
                st === 'mutqin'
                  ? 'border-[#22C55E] bg-[#22C55E] text-white'
                  : st === 'lancar'
                    ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1842B4]'
                    : st === 'lemah'
                      ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]'
                      : 'border-[#DAE6FC] bg-[#F8FAFC] text-[#475569]';
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPageNumber(p)}
                  className={`rounded-xl border-2 py-1.5 text-xs font-extrabold ${cls} ${
                    isCurrent ? 'ring-2 ring-[#0F172A] ring-offset-1' : ''
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Clean Mushaf Canvas with Copper-Brown Bookmark Ribbon (both Reading & Translation modes!) */}
      <section
        data-testid="mushaf-sheet"
        className={`relative overflow-hidden rounded-[26px] border-2 shadow-sm transition-colors ${ps.sheet} ${ps.border}`}
      >
        <BookmarkRibbon
          bookmarked={isCompleted}
          onClick={() => toggleCompletedPage(pageNumber)}
          pageNumber={pageNumber}
        />

        {readerMode === 'translation' && !focusMode && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 pr-14 text-xs font-bold sm:pr-16 ${ps.headerBg} ${ps.border} ${ps.muted}`}
          >
            <div className="flex items-center gap-2">
              <span className={`font-extrabold ${ps.accent}`}>
                {primarySurah?.surahNameLatin ?? "Al-Qur'an"}
              </span>
              <span>•</span>
              <span>Juz {pageData?.juz ?? '—'}</span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A96F4B]" />
              <span>Hizb {pageData?.hizb ?? hizbApprox}</span>
            </div>

            <div className="flex items-center gap-2">
              <Bookmark className="h-3.5 w-3.5 text-[#8C583A]" />
              <span>Halaman {pageNumber} / 604</span>
            </div>
          </div>
        )}

        <div
          className={`mx-auto px-4 py-5 sm:px-8 sm:py-7 ${
            twoPageSpread && readerMode === 'reading' ? 'max-w-5xl' : 'max-w-3xl'
          }`}
        >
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

              {readerMode === 'translation' ? (() => {
                const qcfFontFamily =
                  mushafFont === 'madinah'
                    ? loadedQcfFonts[`${pageData.pageNumber}_${activeQcfVariant}`] ??
                      null
                    : null;
                const useQcf = Boolean(qcfFontFamily);
                const pageHizb =
                  pageData.hizb ??
                  Math.min(60, Math.ceil((pageData.pageNumber / 604) * 60));

                return (
                  <div className="divide-y divide-[#E6DEC8]/75">
                    {focusMode && (
                      <div
                        className={`mb-3 flex items-center justify-between border-none pb-2 pr-9 text-xs font-semibold sm:pr-11 sm:text-sm ${ps.muted}`}
                      >
                        <span>
                          {primarySurah?.surahNameLatin ?? "Al-Qur'an"}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span>Juz {pageData.juz}</span>
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A96F4B]" />
                          <span>Hizb {pageHizb}</span>
                        </span>
                      </div>
                    )}

                    {pageData.ayahs.map((ayah, idx) => {
                      const prev = pageData.ayahs[idx - 1];
                      const isNewSurah =
                        !prev || prev.surahNumber !== ayah.surahNumber;
                      const key = `${ayah.surahNumber}_${ayah.numberInSurah}`;
                      const isPlayingThis = playingPageIndex === idx;
                      const isWeak = weakSet.has(key);
                      const isRevealed =
                        hifzMode === 'normal' ||
                        revealedAyahKeys.includes(key);
                      const unicodeWords = ayah.text.split(/\s+/).filter(Boolean);

                      return (
                        <div key={key} className="py-5 first:pt-0">
                          {isNewSurah && (
                            <div className="mb-4 text-center">
                              <SurahOrnamentBanner
                                surahNameArabic={ayah.surahNameArabic}
                                surahNameLatin={ayah.surahNameLatin}
                                isNight={paperTheme === 'night'}
                              />
                              {ayah.surahNumber !== 1 &&
                                ayah.surahNumber !== 9 &&
                                ayah.numberInSurah === 1 && (
                                  <div
                                    dir="rtl"
                                    lang="ar"
                                    className={`arabic-text ${mushafFontClass} ${mushafLineSizeClass} my-1.5 text-center ${ps.text}`}
                                  >
                                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                  </div>
                                )}
                            </div>
                          )}

                          <div
                            className={`flex flex-col gap-3 rounded-2xl p-2.5 transition-colors sm:flex-row sm:gap-5 ${
                              isPlayingThis ? ps.highlight : ''
                            }`}
                          >
                            <div className="flex items-center gap-2 sm:w-24 sm:flex-col sm:items-start">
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
                              <button
                                type="button"
                                onClick={() => toggleWeakAyah(key)}
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                  isWeak
                                    ? 'bg-[#FEF4C7] text-[#B45309]'
                                    : 'bg-white/75 text-[#64748B]'
                                }`}
                              >
                                <AlertTriangle className="h-3 w-3" />
                                {isWeak ? 'Ayat Lemah' : 'Tandai'}
                              </button>
                            </div>

                            <div className="flex-1">
                              {useQcf && ayah.codeV2Words && ayah.codeV2Words.length > 0 ? (
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  onClick={() => handleTapAyah(key)}
                                  style={{
                                    fontFamily: `'${qcfFontFamily}', 'KFGQPC Uthmanic Script HAFS', serif`,
                                  }}
                                  className={`mushaf-qcf-line ${arabicSizeClass} cursor-pointer text-right leading-[2.1] ${ps.text} ${
                                    isWeak
                                      ? 'underline decoration-[#F59E0B] decoration-dashed decoration-2 underline-offset-4'
                                      : ''
                                  }`}
                                >
                                  {ayah.codeV2Words.map((glyph, gIdx) => {
                                    const isLastGlyph =
                                      gIdx === ayah.codeV2Words!.length - 1;
                                    const masked =
                                      !isRevealed &&
                                      !isLastGlyph &&
                                      !(hifzMode === 'first_word' && gIdx === 0);
                                    return (
                                      <span
                                        key={`${key}_qcf_${gIdx}`}
                                        className={`inline-block px-0.5 transition-all ${
                                          masked
                                            ? 'select-none rounded bg-[#CBD5E1]/60 text-transparent blur-[5px]'
                                            : ''
                                        }`}
                                      >
                                        {glyph}
                                      </span>
                                    );
                                  })}
                                </p>
                              ) : (
                                <p
                                  dir="rtl"
                                  lang="ar"
                                  onClick={() => handleTapAyah(key)}
                                  className={`arabic-text ${mushafFontClass} ${arabicSizeClass} cursor-pointer text-right leading-[2.25] ${ps.text} ${
                                    isWeak
                                      ? 'underline decoration-[#F59E0B] decoration-dashed decoration-2 underline-offset-4'
                                      : ''
                                  }`}
                                >
                                  {unicodeWords.map((w, wIdx) => {
                                    const masked =
                                      !isRevealed &&
                                      !(hifzMode === 'first_word' && wIdx === 0);
                                    const tCls =
                                      tajweedEnabled && !masked
                                        ? getTajweedClassForRule(
                                            detectWordTajweedRule(w)
                                          )
                                        : '';
                                    return (
                                      <React.Fragment key={`${key}_trw_${wIdx}`}>
                                        <span
                                          className={`${tCls} ${
                                            masked
                                              ? 'select-none rounded bg-[#CBD5E1]/60 text-transparent blur-[4px]'
                                              : ''
                                          }`}
                                        >
                                          {w}
                                        </span>{' '}
                                      </React.Fragment>
                                    );
                                  })}
                                  <span
                                    className={`ayah-end-badge mx-1 ${
                                      isWeak
                                        ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]'
                                        : ''
                                    }`}
                                  >
                                    {toArabicIndic(ayah.numberInSurah)}
                                  </span>
                                </p>
                              )}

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

                    <div
                      className={`border-none pt-4 text-center text-xs font-semibold sm:text-sm ${ps.muted}`}
                    >
                      {pageData.pageNumber}
                    </div>
                  </div>
                );
              })() : (
                /* 1-Page or 2-Page Open Book RTL Spread */
                <div>
                  {twoPageSpread && secondPageData ? (
                    <div className="grid gap-8 lg:grid-cols-2 lg:divide-x lg:divide-[#D9CEB8]">
                      {/* Arabic RTL open book: next page (N+1) sits on left, current page (N) sits on right */}
                      <div className="lg:pr-6">
                        {renderMushafReadingSheet(secondPageData)}
                      </div>
                      <div className="lg:pl-6">
                        {renderMushafReadingSheet(pageData)}
                      </div>
                    </div>
                  ) : (
                    renderMushafReadingSheet(pageData)
                  )}

                  {/* Selected Ayah Pop-up Bar (Terjemahan + Audio + Tandai Ayat Lemah) */}
                  {selectedAyahKey && (() => {
                    const [sStr, aStr] = selectedAyahKey.split('_');
                    const allAyahs = [
                      ...pageData.ayahs,
                      ...(secondPageData?.ayahs ?? []),
                    ];
                    const found = allAyahs.find(
                      (a) =>
                        a.surahNumber === Number(sStr) &&
                        a.numberInSurah === Number(aStr)
                    );
                    if (!found) return null;
                    const isWeak = weakSet.has(selectedAyahKey);
                    return (
                      <div className="mx-auto mt-4 flex max-w-[560px] flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-[#0D9488] bg-[#F0FDFA] p-3.5 text-[#0F172A]">
                        <div className="flex-1">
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
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AyahAudioButton
                            surahNumber={found.surahNumber}
                            ayahNumber={found.numberInSurah}
                            reciterId={reciterId}
                            label="Dengar Ayat"
                            compact
                          />
                          <button
                            type="button"
                            onClick={() => toggleWeakAyah(selectedAyahKey)}
                            className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-extrabold ${
                              isWeak
                                ? 'border-[#F59E0B] bg-[#FEF4C7] text-[#B45309]'
                                : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#F59E0B]'
                            }`}
                          >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {isWeak ? 'Hapus Tanda Lemah' : 'Tandai Ayat Lemah'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Weak Ayahs Summary on this Page */}
                  {weakAyahsOnThisPage.length > 0 && (
                    <div className="mx-auto mt-3 max-w-[560px] rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#92400E]">
                      ⚠️ Ayat Lemah di Halaman {pageNumber} (fokus diulang):{' '}
                      {weakAyahsOnThisPage
                        .map((a) => `${a.surahNameLatin}:${a.numberInSurah}`)
                        .join(', ')}
                    </div>
                  )}
                </div>
              )}

              {/* HafalanKu Page Memorization Strength Quick Selector (hidden in Mode Baca Penuh) */}
              {!focusMode && (
                <>
                  <div className="mx-auto mt-5 flex max-w-[560px] flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DAE6FC] bg-white/85 px-3.5 py-2.5 text-xs">
                    <span className="font-extrabold text-[#0F172A]">
                      Kekuatan Hafalan Hal. {pageNumber}:
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          {
                            id: 'lemah',
                            label: 'Lemah',
                            active: 'bg-[#F59E0B] text-white',
                          },
                          {
                            id: 'lancar',
                            label: 'Lancar',
                            active: 'bg-[#2563EB] text-white',
                          },
                          {
                            id: 'mutqin',
                            label: 'Mutqin',
                            active: 'bg-[#22C55E] text-white',
                          },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setCurrentPageStrength(st.id)}
                          aria-pressed={currentPageStrength === st.id}
                          className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors ${
                            currentPageStrength === st.id
                              ? st.active
                              : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    data-testid="mushaf-legal-attribution"
                    className={`mt-4 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border px-3.5 py-2 text-center text-[11px] font-semibold ${ps.headerBg} ${ps.border} ${ps.muted}`}
                  >
                    <ShieldCheck className={`h-3.5 w-3.5 shrink-0 ${ps.accent}`} />
                    <span>
                      Sumber Resmi: Mushaf QCF v4 Tajwid 15 Baris (Quran.com /
                      KFGQPC / Tanzil.net CC BY 3.0) • Terjemahan Kemenag RI •
                      Font{' '}
                      {mushafFont === 'lpmq'
                        ? 'LPMQ Kemenag RI'
                        : 'QCF v4 Utsmani Madinah'}{' '}
                      • Tanpa modifikasi ayat.
                    </span>
                  </div>
                </>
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
            onClick={() =>
              setPageNumber((p) =>
                Math.min(604, p + (twoPageSpread ? 2 : 1))
              )
            }
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#F0FDFA] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Hal. Berikutnya ({Math.min(604, pageNumber + (twoPageSpread ? 2 : 1))})
          </button>

          <button
            type="button"
            onClick={() => toggleCompletedPage(pageNumber)}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
              isCompleted ? 'bg-[#22C55E] text-white' : 'clay-btn-cta'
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
            onClick={() =>
              setPageNumber((p) => Math.max(1, p - (twoPageSpread ? 2 : 1)))
            }
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#CBD5E1] bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] hover:bg-[#F0FDFA] disabled:opacity-40"
          >
            Hal. Sebelumnya ({Math.max(1, pageNumber - (twoPageSpread ? 2 : 1))})
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
