import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DUA_CATEGORY_LABELS,
  RAMADAN_DUAS,
  type DuaCategory,
  type RamadanDua,
} from '../data/ramadan-duas';
import {
  playDuaWordByWord,
  playFullDuaRecitation,
  speakSingleArabicWord,
  splitArabicWords,
  stopDuaAudio,
  type DuaVoiceTempo,
} from '../lib/dua-audio';
import { playCorrectSound } from '../lib/sound-effects';
import type { ArabicFontSize } from '../types/app';

const LAST_READ_KEY = 'keluarga_qurani_last_dzikir_v1';

const CATEGORIES: Array<{ id: 'semua' | DuaCategory; label: string }> = [
  { id: 'semua', label: `Semua (${RAMADAN_DUAS.length})` },
  { id: 'dzikir_pagi', label: DUA_CATEGORY_LABELS.dzikir_pagi },
  { id: 'dzikir_petang', label: DUA_CATEGORY_LABELS.dzikir_petang },
  { id: 'setelah_shalat', label: DUA_CATEGORY_LABELS.setelah_shalat },
  { id: 'harian', label: DUA_CATEGORY_LABELS.harian },
  { id: 'puasa', label: DUA_CATEGORY_LABELS.puasa },
  { id: 'lailatul_qadar', label: DUA_CATEGORY_LABELS.lailatul_qadar },
  { id: 'quran', label: DUA_CATEGORY_LABELS.quran },
];

function triggerGentleVibrate(ms = 22): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported environments
  }
}

export const DoaPage: React.FC = () => {
  const {
    state,
    arabicSizeClass,
    reciterId,
    soundEffectsMuted,
    setArabicFontSize,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<'semua' | DuaCategory>(
    'semua'
  );
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [activeWordAudio, setActiveWordAudio] = useState<{
    duaId: string;
    wordIndex: number;
  } | null>(null);
  const [playingFullDuaId, setPlayingFullDuaId] = useState<string | null>(null);
  const [voiceTempo, setVoiceTempo] = useState<DuaVoiceTempo>('semangat');

  // Display customization toggles (ATM Dzikir Pagi Petang & Doa app)
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showFadhilah, setShowFadhilah] = useState(true);

  // Resume last read dzikir (ATM Navigasi Lanjutkan Membaca)
  const [lastReadId, setLastReadId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(LAST_READ_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => stopDuaAudio, []);

  const markLastRead = (duaId: string) => {
    setLastReadId(duaId);
    try {
      window.localStorage.setItem(LAST_READ_KEY, duaId);
    } catch {
      // ignore
    }
  };

  const visibleDuas =
    selectedCategory === 'semua'
      ? RAMADAN_DUAS
      : RAMADAN_DUAS.filter((d) => d.category === selectedCategory);

  const lastReadDua = lastReadId
    ? RAMADAN_DUAS.find((d) => d.id === lastReadId)
    : null;

  const incrementCount = (dua: RamadanDua) => {
    markLastRead(dua.id);
    triggerGentleVibrate(22);
    setCounts((prev) => {
      const next = (prev[dua.id] ?? 0) + 1;
      if (next === dua.targetCount) {
        triggerGentleVibrate(60);
        playCorrectSound(soundEffectsMuted);
      }
      return { ...prev, [dua.id]: next };
    });
  };

  const resetCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const handleTapWord = (duaId: string, wordIndex: number, word: string) => {
    markLastRead(duaId);
    setPlayingFullDuaId(null);
    setActiveWordAudio({ duaId, wordIndex });
    void speakSingleArabicWord(word, voiceTempo).then(() => {
      setActiveWordAudio((curr) =>
        curr && curr.duaId === duaId && curr.wordIndex === wordIndex ? null : curr
      );
    });
  };

  const handleToggleWordByWord = (dua: RamadanDua) => {
    markLastRead(dua.id);
    if (activeWordAudio?.duaId === dua.id) {
      stopDuaAudio();
      setActiveWordAudio(null);
      return;
    }
    setPlayingFullDuaId(null);
    const words = splitArabicWords(dua.arabic);
    void playDuaWordByWord({
      words,
      tempo: voiceTempo,
      onWordIndex: (idx) => {
        if (idx === null) {
          setActiveWordAudio(null);
        } else {
          setActiveWordAudio({ duaId: dua.id, wordIndex: idx });
        }
      },
    });
  };

  const handleToggleFullAudio = (dua: RamadanDua) => {
    markLastRead(dua.id);
    if (playingFullDuaId === dua.id) {
      stopDuaAudio();
      setPlayingFullDuaId(null);
      return;
    }
    setActiveWordAudio(null);
    void playFullDuaRecitation({
      duaId: dua.id,
      arabicText: dua.arabic,
      quranRef: dua.quranRef,
      reciterId,
      tempo: voiceTempo,
      onStateChange: (playing) => {
        setPlayingFullDuaId(playing ? dua.id : null);
      },
    });
  };

  const handleResumeLastRead = () => {
    if (!lastReadDua) return;
    setSelectedCategory(lastReadDua.category);
    window.setTimeout(() => {
      document
        .getElementById(`dua-card-${lastReadDua.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const completedInCategory = visibleDuas.filter(
    (d) => (counts[d.id] ?? 0) >= d.targetCount
  ).length;

  return (
    <div className="space-y-5">
      {/* Header + Voice Tempo Selector */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#CCFBF1] px-3 py-0.5 text-xs font-extrabold text-[#0F766E]">
            DZIKIR PAGI PETANG, SETELAH SHALAT & DOA HARIAN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Doa dan Dzikir
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-[#475569]">
            Lengkap dengan penghitung tasbih, kartu keutamaan (Fadhilah),
            pengaturan tampilan, dan audio suara laki-laki semangat.
          </p>
        </div>

        <div
          className="inline-flex rounded-full border-2 border-[#DAE6FC] bg-white p-1 shadow-xs"
          role="group"
          aria-label="Pilih gaya suara doa"
        >
          <button
            type="button"
            onClick={() => setVoiceTempo('semangat')}
            aria-pressed={voiceTempo === 'semangat'}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              voiceTempo === 'semangat'
                ? 'bg-[#FFA200] text-[#2B1A00]'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            🔥 Laki-laki Semangat
          </button>
          <button
            type="button"
            onClick={() => setVoiceTempo('pelan')}
            aria-pressed={voiceTempo === 'pelan'}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              voiceTempo === 'pelan'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            🐢 Pelan Anak
          </button>
        </div>
      </div>

      {/* Lanjutkan Membaca Banner (ATM Dzikir Pagi Petang) */}
      {lastReadDua && (
        <div className="clay-card-warm flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#78350F]">
            <Bookmark className="h-4 w-4 text-[#F59E0B]" />
            <span>
              Terakhir dibaca: <strong>{lastReadDua.title}</strong> (
              {DUA_CATEGORY_LABELS[lastReadDua.category]})
            </span>
          </div>
          <button
            type="button"
            onClick={handleResumeLastRead}
            className="rounded-full bg-[#FFA200] px-3.5 py-1 text-xs font-extrabold text-[#2B1A00] hover:bg-[#F59E0B]"
          >
            Lanjutkan Membaca →
          </button>
        </div>
      )}

      {/* Pengaturan Tampilan + Progres Kategori */}
      <section className="clay-card flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#475569]">
            <Eye className="h-3.5 w-3.5 text-[#0D9488]" />
            Tampilan:
          </span>
          {[
            { label: 'Latin', active: showLatin, toggle: () => setShowLatin((v) => !v) },
            {
              label: 'Terjemahan',
              active: showTranslation,
              toggle: () => setShowTranslation((v) => !v),
            },
            {
              label: 'Fadhilah',
              active: showFadhilah,
              toggle: () => setShowFadhilah((v) => !v),
            },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={opt.toggle}
              aria-pressed={opt.active}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                opt.active
                  ? 'bg-[#0D9488] text-white'
                  : 'border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-extrabold text-[#137336]">
            {completedInCategory}/{visibleDuas.length} tuntas
          </span>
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
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  state.arabicFontSize === fs.id
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#475569]'
                }`}
              >
                {fs.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori doa">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'border-2 border-[#DAE6FC] bg-white text-[#475569] hover:bg-[#CCFBF1]/50 hover:text-[#0F766E]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Dzikir & Doa Cards */}
      <div className="space-y-4">
        {visibleDuas.map((dua, idx) => {
          const count = counts[dua.id] ?? 0;
          const reachedTarget = count >= dua.targetCount;
          const pct = Math.min(100, Math.round((count / dua.targetCount) * 100));
          const words = splitArabicWords(dua.arabic);
          const isWordPlaying = activeWordAudio?.duaId === dua.id;
          const isFullPlaying = playingFullDuaId === dua.id;

          return (
            <article
              key={dua.id}
              id={`dua-card-${dua.id}`}
              className={`clay-card p-5 transition-colors ${
                reachedTarget ? 'border-[#86EFAC]' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F766E]">
                      {DUA_CATEGORY_LABELS[dua.category]}
                    </span>
                    <span className="text-[11px] font-bold text-[#64748B]">
                      Bacaan {idx + 1} dari {visibleDuas.length} • Dibaca{' '}
                      {dua.targetCount}×
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-[#0F172A]">
                    {dua.title}
                  </h2>
                </div>

                {/* Dzikir Counter + Reset (works for 1x, 3x, 10x, 33x, 100x) */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => incrementCount(dua)}
                    aria-label={`Hitung dzikir ${dua.title}`}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold tabular-nums transition-all active:scale-95 ${
                      reachedTarget
                        ? 'bg-[#22C55E] text-white'
                        : 'bg-[#FEF4C7] text-[#B45309] hover:bg-[#FDE68A]'
                    }`}
                  >
                    {reachedTarget && <CheckCircle2 className="h-4 w-4" />}
                    {count} / {dua.targetCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetCount(dua.id)}
                    aria-label={`Reset hitungan ${dua.title}`}
                    className="rounded-full border-2 border-[#DAE6FC] p-2 text-[#475569] hover:bg-[#F0F6FF]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Tasbih Progress Bar */}
              {dua.targetCount > 1 && (
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F0F6FF]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      reachedTarget ? 'bg-[#22C55E]' : 'bg-[#0D9488]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}

              {/* Audio Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleWordByWord(dua)}
                  aria-label={`Putar per kata ${dua.title}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                    isWordPlaying
                      ? 'border-[#F59E0B] bg-[#FFA200] text-[#2B1A00]'
                      : 'border-[#F6DFB0] bg-[#FEF4C7] text-[#B45309] hover:bg-[#FDE68A]'
                  }`}
                >
                  {isWordPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  {isWordPlaying ? 'Hentikan Per Kata' : 'Putar Per Kata'}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleFullAudio(dua)}
                  aria-label={`Putar utuh ${dua.title}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                    isFullPlaying
                      ? 'border-[#0D9488] bg-[#0D9488] text-white'
                      : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#1842B4] hover:bg-[#DBEAFE]'
                  }`}
                >
                  {isFullPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  {isFullPlaying
                    ? 'Hentikan'
                    : dua.quranRef
                      ? 'Putar Murottal Qari'
                      : 'Putar Utuh'}
                </button>
              </div>

              {/* Interactive Word-by-Word Tappable Arabic Box */}
              <div
                dir="rtl"
                lang="ar"
                className="mt-3 flex flex-wrap gap-1.5 rounded-3xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-4 py-4"
              >
                {words.map((word, wIdx) => {
                  const isHighlighted =
                    activeWordAudio?.duaId === dua.id &&
                    activeWordAudio.wordIndex === wIdx;
                  return (
                    <button
                      key={`${dua.id}_w_${wIdx}`}
                      type="button"
                      onClick={() => handleTapWord(dua.id, wIdx, word)}
                      title="Ketuk untuk dengar kata ini"
                      className={`arabic-text ${arabicSizeClass} rounded-xl px-2 py-0.5 transition-all ${
                        isHighlighted
                          ? 'scale-105 bg-[#FDE68A] text-[#0F172A] ring-2 ring-[#F59E0B]'
                          : 'text-[#0F172A] hover:bg-white'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              {showLatin && (
                <p className="mt-3 text-sm font-bold italic text-[#137336]">
                  {dua.latin}
                </p>
              )}

              {showTranslation && (
                <p className="mt-2 text-sm font-semibold leading-relaxed text-[#0F172A]">
                  {dua.translation}
                </p>
              )}

              {/* Kartu Keutamaan (Fadhilah) + Dalil */}
              {showFadhilah && (
                <div className="mt-3 rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-3 text-xs text-[#115E59]">
                  <div className="inline-flex items-center gap-1 font-extrabold text-[#0F766E]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Keutamaan (Fadhilah):
                  </div>
                  <p className="mt-0.5 font-semibold leading-relaxed">
                    {dua.fadhilah}
                  </p>
                  <p className="mt-1 text-[11px] font-bold opacity-80">
                    Sumber: {dua.source}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
