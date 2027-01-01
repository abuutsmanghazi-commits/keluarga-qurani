import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pause, RotateCcw, Volume2 } from 'lucide-react';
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

const CATEGORIES: Array<{ id: 'semua' | DuaCategory; label: string }> = [
  { id: 'semua', label: `Semua (${RAMADAN_DUAS.length})` },
  { id: 'harian', label: DUA_CATEGORY_LABELS.harian },
  { id: 'puasa', label: DUA_CATEGORY_LABELS.puasa },
  { id: 'lailatul_qadar', label: DUA_CATEGORY_LABELS.lailatul_qadar },
  { id: 'quran', label: DUA_CATEGORY_LABELS.quran },
  { id: 'dzikir', label: DUA_CATEGORY_LABELS.dzikir },
];

export const DoaPage: React.FC = () => {
  const { arabicSizeClass, reciterId } = useApp();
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

  useEffect(() => stopDuaAudio, []);

  const visibleDuas =
    selectedCategory === 'semua'
      ? RAMADAN_DUAS
      : RAMADAN_DUAS.filter((d) => d.category === selectedCategory);

  const incrementCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const resetCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const handleTapWord = (duaId: string, wordIndex: number, word: string) => {
    setPlayingFullDuaId(null);
    setActiveWordAudio({ duaId, wordIndex });
    void speakSingleArabicWord(word, voiceTempo).then(() => {
      setActiveWordAudio((curr) =>
        curr && curr.duaId === duaId && curr.wordIndex === wordIndex ? null : curr
      );
    });
  };

  const handleToggleWordByWord = (dua: RamadanDua) => {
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#FCE7F3] px-3 py-0.5 text-xs font-extrabold text-[#B81F64]">
            24 DOA POPULER HARIAN & RAMADAN • SUARA LAKI-LAKI SEMANGAT
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Doa Harian & Dzikir
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-[#475569]">
            Ketuk tiap kata Arab atau tekan <strong>Putar Per Kata</strong> untuk
            mendengar bacaan suara laki-laki yang fasih, tegas, dan penuh semangat.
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
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'border-2 border-[#DAE6FC] bg-white text-[#475569] hover:bg-[#DBEAFE] hover:text-[#1842B4]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visibleDuas.map((dua, idx) => {
          const count = counts[dua.id] ?? 0;
          const reachedTarget = count >= dua.targetCount;
          const words = splitArabicWords(dua.arabic);
          const isWordPlaying = activeWordAudio?.duaId === dua.id;
          const isFullPlaying = playingFullDuaId === dua.id;

          return (
            <article key={dua.id} className="clay-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
                      {DUA_CATEGORY_LABELS[dua.category]}
                    </span>
                    <span className="text-[11px] font-bold text-[#64748B]">
                      Doa {idx + 1} dari {visibleDuas.length}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-[#0F172A]">
                    {dua.title}
                  </h2>
                </div>

                {dua.targetCount > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => incrementCount(dua.id)}
                      aria-label={`Hitung dzikir ${dua.title}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold tabular-nums transition-colors ${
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
                )}
              </div>

              {/* Per-word & full adult fluent audio controls */}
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
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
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

              <p className="mt-3 text-sm font-bold italic text-[#137336]">
                {dua.latin}
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-[#0F172A]">
                {dua.translation}
              </p>
              <p className="mt-2.5 text-xs font-semibold text-[#64748B]">
                Rujukan: {dua.source}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
