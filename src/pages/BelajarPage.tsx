import React, { useMemo, useRef, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  GitCompareArrows,
  Map,
  Mic,
  Play,
  Sparkles,
  Square,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  MakhrajDiagram,
  type AnimationSpeed,
} from '../components/MakhrajDiagram';
import { useApp } from '../context/AppContext';
import { ADAB_LESSONS, ADAB_QUIZ } from '../data/adab-quran';
import {
  HIJAIYAH_LETTERS,
  MAKHRAJ_STYLES,
  type HijaiyahLetter,
  type MakhrajGroup,
} from '../data/hijaiyah';
import {
  FIVE_MAKHRAJ_AREAS,
  SIFAT_EXPLANATIONS,
  SIMILAR_LETTER_COMPARISONS,
} from '../data/makhraj-guide';
import {
  playHijaiyahLetterAudio,
  stopHijaiyahAudio,
  type HarakatType,
} from '../lib/hijaiyah-audio';

type BelajarTab = 'hijaiyah' | 'peta_banding' | 'adab';

const ADAB_CARD_STYLES: Record<
  'blue' | 'amber' | 'green' | 'pink',
  { bg: string; badge: string; border: string }
> = {
  blue: { bg: 'bg-[#DBEAFE]/45', badge: 'bg-[#2563EB] text-white', border: 'border-[#93C5FD]' },
  amber: { bg: 'bg-[#FEF4C7]/60', badge: 'bg-[#F59E0B] text-white', border: 'border-[#FCD34D]' },
  green: { bg: 'bg-[#DCFCE7]/55', badge: 'bg-[#22C55E] text-white', border: 'border-[#86EFAC]' },
  pink: { bg: 'bg-[#FCE7F3]/55', badge: 'bg-[#EC4899] text-white', border: 'border-[#F9A8D4]' },
};

export const BelajarPage: React.FC = () => {
  const { activeMember, toggleHijaiyahLearned, markAdabCompleted } = useApp();
  const [audioSourceNote, setAudioSourceNote] = useState<string>(
    'Ketuk huruf untuk mendengar pelafalan audio MP3 asli'
  );
  const [animSpeed, setAnimSpeed] = useState<AnimationSpeed>(1);

  // Voice recording & compare state (ATM Makhroj app)
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  React.useEffect(() => {
    return () => {
      stopHijaiyahAudio();
      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
    };
  }, [recordedAudioUrl]);

  const handlePlayLetter = async (
    letter: HijaiyahLetter,
    harakat: HarakatType = 'isolated',
    mark = ''
  ) => {
    const modeUsed = await playHijaiyahLetterAudio({
      letterId: letter.id,
      arabicText: mark ? `${letter.char}${mark}` : letter.char,
      harakat,
      playbackRate: animSpeed,
    });
    setAudioSourceNote(
      modeUsed === 'ayman_mp3'
        ? 'Memutar rekaman lokal Syaikh Prof. Dr. Aiman Rusydi Suwaid'
        : modeUsed === 'bundled_mp3'
          ? 'Memutar audio MP3 pelafalan huruf Hijaiyah asli (offline)'
          : 'Memutar pelafalan harakat bahasa Arab fasih'
    );
  };

  const handleToggleRecord = async () => {
    setRecordError(null);
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordError(
        'Fitur rekam suara belum didukung di browser ini. Coba buka lewat Chrome/Edge/Safari.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
        setRecordedAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setRecordError(
        'Izin mikrofon belum diberikan. Izinkan mikrofon di browser untuk merekam & membandingkan suara.'
      );
    }
  };

  const handlePlayMyRecording = () => {
    if (!recordedAudioUrl || typeof Audio === 'undefined') return;
    const audio = new Audio(recordedAudioUrl);
    void audio.play().catch(() => {});
  };

  const [subTab, setSubTab] = useState<BelajarTab>('hijaiyah');
  const [makhrajFilter, setMakhrajFilter] = useState<'semua' | MakhrajGroup>(
    'semua'
  );
  const [selectedLetter, setSelectedLetter] = useState<HijaiyahLetter>(
    HIJAIYAH_LETTERS[0]
  );
  const [selectedAreaId, setSelectedAreaId] = useState<
    'rongga' | 'tenggorokan' | 'lidah' | 'bibir' | 'hidung'
  >('tenggorokan');

  // Hijaiyah mini-quiz state
  const [hijaiyahQuizOpen, setHijaiyahQuizOpen] = useState(false);
  const [hqIndex, setHqIndex] = useState(0);
  const [hqScore, setHqScore] = useState(0);
  const [hqFeedback, setHqFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Adab mini-quiz state
  const [adabQuizOpen, setAdabQuizOpen] = useState(false);
  const [aqIndex, setAqIndex] = useState(0);
  const [aqScore, setAqScore] = useState(0);
  const [aqSelected, setAqSelected] = useState<number | null>(null);
  const [aqDone, setAqDone] = useState(false);

  const learnedIds = activeMember.learnedHijaiyah ?? [];
  const learnedCount = learnedIds.length;
  const learnedPct = Math.round((learnedCount / HIJAIYAH_LETTERS.length) * 100);

  const visibleLetters =
    makhrajFilter === 'semua'
      ? HIJAIYAH_LETTERS
      : HIJAIYAH_LETTERS.filter((l) => l.makhrajGroup === makhrajFilter);

  const letterById = useMemo(() => {
    const map: Record<string, HijaiyahLetter> = {};
    for (const l of HIJAIYAH_LETTERS) map[l.id] = l;
    return map;
  }, []);

  const hijaiyahQuizItems = useMemo(() => {
    const picks = [
      HIJAIYAH_LETTERS[0],
      HIJAIYAH_LETTERS[5],
      HIJAIYAH_LETTERS[13],
      HIJAIYAH_LETTERS[17],
      HIJAIYAH_LETTERS[20],
    ];
    return picks.map((target, idx) => {
      const distractors = HIJAIYAH_LETTERS.filter((l) => l.id !== target.id).slice(
        idx * 3,
        idx * 3 + 3
      );
      const options = [target, ...distractors].sort((a, b) =>
        a.id.localeCompare(b.id)
      );
      return { target, options };
    });
  }, []);

  const handleHijaiyahAnswer = (picked: HijaiyahLetter) => {
    if (hqFeedback) return;
    const current = hijaiyahQuizItems[hqIndex];
    const ok = picked.id === current.target.id;
    setHqFeedback(ok ? 'correct' : 'wrong');
    if (ok) {
      setHqScore((s) => s + 1);
      if (!learnedIds.includes(current.target.id)) {
        toggleHijaiyahLearned(current.target.id);
      }
    }
  };

  const handleAdabOption = (idx: number) => {
    if (aqSelected !== null) return;
    setAqSelected(idx);
    if (idx === ADAB_QUIZ[aqIndex].correctIndex) {
      setAqScore((s) => s + 1);
    }
  };

  const handleNextAdab = () => {
    if (aqIndex + 1 < ADAB_QUIZ.length) {
      setAqIndex((i) => i + 1);
      setAqSelected(null);
    } else {
      setAqDone(true);
      markAdabCompleted();
    }
  };

  const selectedStyle = MAKHRAJ_STYLES[selectedLetter.makhrajGroup];
  const isSelectedLearned = learnedIds.includes(selectedLetter.id);
  const activeArea =
    FIVE_MAKHRAJ_AREAS.find((a) => a.id === selectedAreaId) ??
    FIVE_MAKHRAJ_AREAS[1];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-extrabold text-[#137336]">
            BELAJAR MAKHROJUL HURUF & ADAB AL-QUR'AN
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Kenal 29 Huruf Hijaiyah & Adab Al-Qur’an
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#475569] sm:text-sm">
            Animasi penampang kepala (½× / ¾× / 1×), Peta 17 Makhraj, Sifat Huruf,
            Perbandingan Huruf Mirip, Audio MP3 Offline & Rekam Suara.
          </p>
        </div>
      </div>

      {/* Sub-tab switcher (3 rich modules) */}
      <div className="grid grid-cols-3 gap-2 rounded-3xl border-[3px] border-[#DAE6FC] bg-white p-2">
        <button
          type="button"
          onClick={() => setSubTab('hijaiyah')}
          className={`flex items-center justify-center gap-1.5 rounded-2xl px-2 py-3 font-display text-xs font-bold sm:text-sm ${
            subTab === 'hijaiyah'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F0F6FF]'
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>29 Huruf ({learnedCount}/29)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('peta_banding')}
          className={`flex items-center justify-center gap-1.5 rounded-2xl px-2 py-3 font-display text-xs font-bold sm:text-sm ${
            subTab === 'peta_banding'
              ? 'bg-[#7C3AED] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#F5F3FF]'
          }`}
        >
          <GitCompareArrows className="h-4 w-4 shrink-0" />
          <span>Peta & Huruf Mirip</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('adab')}
          className={`flex items-center justify-center gap-1.5 rounded-2xl px-2 py-3 font-display text-xs font-bold sm:text-sm ${
            subTab === 'adab'
              ? 'bg-[#EC4899] text-white shadow-sm'
              : 'text-[#475569] hover:bg-[#FCE7F3]/50'
          }`}
        >
          <BookHeart className="h-4 w-4 shrink-0" />
          <span>Adab Al-Qur’an & Kuis</span>
        </button>
      </div>

      {subTab === 'hijaiyah' ? (
        <div className="space-y-5">
          {/* Progress & Quiz launcher */}
          <section className="clay-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Progres Belajar Hijaiyah {activeMember.name}
                </h2>
                <p className="text-xs font-semibold text-[#475569]">
                  {learnedCount} dari 29 huruf sudah dipelajari — warna menunjukkan
                  area makhraj huruf.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHijaiyahQuizOpen((o) => !o);
                  setHqIndex(0);
                  setHqScore(0);
                  setHqFeedback(null);
                }}
                className="clay-btn-cta px-4 py-2 text-xs sm:text-sm"
              >
                {hijaiyahQuizOpen ? 'Kembali ke Daftar Huruf' : 'Latihan Kenal Huruf'}
              </button>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
              <div
                className="h-full rounded-full bg-[#22C55E] transition-all"
                style={{ width: `${learnedPct}%` }}
              />
            </div>
          </section>

          {hijaiyahQuizOpen ? (
            <section className="clay-card p-6 text-center">
              {hqIndex >= hijaiyahQuizItems.length ? (
                <div>
                  <div className="text-4xl">🌟</div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0F172A]">
                    Masya Allah, Hebat!
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#475569]">
                    Skor Kuis Kenal Huruf: {hqScore} / {hijaiyahQuizItems.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setHqIndex(0);
                      setHqScore(0);
                      setHqFeedback(null);
                    }}
                    className="clay-btn-primary mt-5 px-5 py-2.5 text-sm"
                  >
                    Ulangi Kuis Huruf
                  </button>
                </div>
              ) : (
                <div>
                  <span className="rounded-full bg-[#FEF4C7] px-3 py-1 text-xs font-extrabold text-[#B45309]">
                    Kuis Huruf {hqIndex + 1} / {hijaiyahQuizItems.length}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
                    Mana huruf{' '}
                    <span className="zk-mark">
                      {hijaiyahQuizItems[hqIndex].target.name}
                    </span>
                    ?
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#475569]">
                    Petunjuk makhraj: {hijaiyahQuizItems[hqIndex].target.makhrajDetail}
                  </p>

                  <div className="mx-auto mt-3">
                    <button
                      type="button"
                      onClick={() =>
                        void handlePlayLetter(
                          hijaiyahQuizItems[hqIndex].target,
                          'isolated'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-4 py-1.5 text-xs font-extrabold text-[#1842B4] hover:bg-[#BFDBFE]"
                    >
                      <Volume2 className="h-4 w-4" />
                      Dengar Bunyi Huruf
                    </button>
                  </div>

                  <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-3">
                    {hijaiyahQuizItems[hqIndex].options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(hqFeedback)}
                        onClick={() => handleHijaiyahAnswer(opt)}
                        className={`rounded-3xl border-[3px] py-5 font-bold transition-all ${
                          hqFeedback &&
                          opt.id === hijaiyahQuizItems[hqIndex].target.id
                            ? 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                            : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#0F172A] hover:border-[#2563EB]'
                        }`}
                      >
                        <span className="arabic-text text-4xl">{opt.char}</span>
                      </button>
                    ))}
                  </div>

                  {hqFeedback && (
                    <div className="mt-5">
                      <p
                        className={`text-sm font-extrabold ${
                          hqFeedback === 'correct'
                            ? 'text-[#137336]'
                            : 'text-[#DC2626]'
                        }`}
                      >
                        {hqFeedback === 'correct'
                          ? 'Benar! +1 Bintang jika huruf baru dipelajari!'
                          : `Yang benar adalah huruf ${hijaiyahQuizItems[hqIndex].target.name} (${hijaiyahQuizItems[hqIndex].target.char})`}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setHqIndex((i) => i + 1);
                          setHqFeedback(null);
                        }}
                        className="clay-btn-primary mt-3 px-5 py-2 text-sm"
                      >
                        Soal Berikutnya
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          ) : (
            <div className="grid gap-5 lg:grid-cols-5">
              {/* 29 Hijaiyah Color-Coded Grid */}
              <section className="clay-card p-5 lg:col-span-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'semua', label: 'Semua (29)' },
                      { id: 'tenggorokan', label: 'Tenggorokan' },
                      { id: 'lidah', label: 'Lidah' },
                      { id: 'bibir', label: 'Bibir' },
                      { id: 'rongga', label: 'Rongga' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setMakhrajFilter(f.id)}
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        makhrajFilter === f.id
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-[#F0F6FF] text-[#475569] hover:bg-[#DBEAFE]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div
                  dir="rtl"
                  className="mt-4 grid grid-cols-5 gap-2"
                >
                  {visibleLetters.map((letter) => {
                    const st = MAKHRAJ_STYLES[letter.makhrajGroup];
                    const learned = learnedIds.includes(letter.id);
                    const active = selectedLetter.id === letter.id;
                    return (
                      <button
                        key={letter.id}
                        type="button"
                        onClick={() => {
                          setSelectedLetter(letter);
                          setRecordedAudioUrl(null);
                          void handlePlayLetter(letter, 'isolated');
                        }}
                        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 transition-transform active:scale-95 ${st.bg} ${st.border} ${
                          active ? 'ring-2 ring-[#0F172A] ring-offset-1' : ''
                        }`}
                      >
                        {learned && (
                          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-xs">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                        <span className={`arabic-text text-2xl font-bold ${st.text}`}>
                          {letter.char}
                        </span>
                        <span
                          dir="ltr"
                          className="text-[10px] font-extrabold text-[#0F172A]"
                        >
                          {letter.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Interactive Letter Detail Card (Makhroj-style Anatomy, Sifat, Audio MP3 & Voice Recorder) */}
              <section className="clay-card p-5 lg:col-span-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${selectedStyle.badge}`}
                    >
                      {selectedStyle.label}
                    </span>
                    <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[#0F172A]">
                      Huruf {selectedLetter.name} ({selectedLetter.char})
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handlePlayLetter(selectedLetter, 'isolated')}
                    aria-label={`Dengar bunyi huruf ${selectedLetter.name}`}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#2563EB] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#1842B4]"
                  >
                    <Volume2 className="h-4 w-4" />
                    Putar Audio
                  </button>
                </div>

                <p className="mt-1.5 text-[11px] font-bold text-[#1842B4]">
                  🔊 {audioSourceNote}
                </p>

                {/* Animated Penampang Kepala SVG (NO YouTube iframe!) */}
                <div className="mt-3">
                  <MakhrajDiagram
                    letter={selectedLetter}
                    speed={animSpeed}
                    onSpeedChange={setAnimSpeed}
                    onReplay={() =>
                      void handlePlayLetter(selectedLetter, 'isolated')
                    }
                  />
                </div>

                {/* Harakat Fathah / Kasrah / Dhammah */}
                <div
                  className={`mt-3 rounded-3xl border-2 p-3.5 text-center ${selectedStyle.bg} ${selectedStyle.border}`}
                >
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void handlePlayLetter(selectedLetter, 'isolated')
                      }
                      className="rounded-2xl bg-white/95 px-2 py-2 text-center shadow-xs hover:bg-white"
                    >
                      <div className={`arabic-text text-2xl font-bold ${selectedStyle.text}`}>
                        {selectedLetter.char}
                      </div>
                      <div className="text-[11px] font-extrabold text-[#0F172A]">
                        Asli
                      </div>
                      <div className="text-[10px] font-semibold text-[#475569]">
                        MP3
                      </div>
                    </button>
                    {[
                      { key: 'fathah' as const, mark: 'َ', label: 'Fathah', sound: selectedLetter.fathah },
                      { key: 'kasrah' as const, mark: 'ِ', label: 'Kasrah', sound: selectedLetter.kasrah },
                      { key: 'dhammah' as const, mark: 'ُ', label: 'Dhammah', sound: selectedLetter.dhammah },
                    ].map((h) => (
                      <button
                        key={h.label}
                        type="button"
                        onClick={() =>
                          void handlePlayLetter(selectedLetter, h.key, h.mark)
                        }
                        className="rounded-2xl bg-white/90 px-2 py-2 text-center shadow-xs hover:bg-white"
                      >
                        <div className="arabic-text text-2xl font-bold text-[#0F172A]">
                          {selectedLetter.char}
                          {h.mark}
                        </div>
                        <div className="text-xs font-extrabold text-[#2563EB]">
                          {h.sound}
                        </div>
                        <div className="text-[10px] font-semibold text-[#475569]">
                          {h.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Penjelasan Makhraj & Sifat Huruf + Cara Merasakannya (ATM Makhroj) */}
                <div className="mt-4 space-y-3 text-sm">
                  <div className="rounded-2xl bg-[#F0F6FF] p-3.5">
                    <div className="text-xs font-extrabold text-[#1842B4]">
                      Cara Pengucapan & Titik Makhraj
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#0F172A]">
                      {selectedLetter.makhrajDetail}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-[#78350F]">
                      💡 Tip Praktik: {selectedLetter.tip}
                    </p>
                  </div>

                  {/* Detail Sifat Huruf */}
                  <div>
                    <div className="text-xs font-extrabold text-[#475569]">
                      Sifat Huruf & Cara Merasakannya
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {selectedLetter.sifat.map((sf) => {
                        const info = SIFAT_EXPLANATIONS[sf];
                        return (
                          <div
                            key={sf}
                            className="rounded-2xl border border-[#F6DFB0] bg-[#FFF7E6] p-2.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-[#B45309]">
                                {sf}
                              </span>
                              {info && (
                                <span className="arabic-text text-xs font-bold text-[#78350F]">
                                  {info.arabic}
                                </span>
                              )}
                            </div>
                            {info && (
                              <>
                                <p className="mt-0.5 text-[11px] font-semibold text-[#0F172A]">
                                  {info.meaning}
                                </p>
                                <p className="mt-0.5 text-[10px] text-[#78350F]">
                                  ✋ {info.howToFeel}
                                </p>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rekam & Bandingkan Suara + Checklist Pelafalan (ATM Makhroj) */}
                  <div className="rounded-2xl border-2 border-[#C4B5FD] bg-[#F5F3FF] p-3.5">
                    <div className="text-xs font-extrabold text-[#5B21B6]">
                      🎙️ Rekam & Bandingkan Suaramu
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#475569]">
                      Rekam bacaan huruf {selectedLetter.name}, lalu bandingkan
                      bergantian dengan suara contoh!
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleRecord()}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
                          isRecording
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
                        }`}
                      >
                        {isRecording ? (
                          <>
                            <Square className="h-3.5 w-3.5" />
                            Stop Rekam
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" />
                            Rekam Suara Saya
                          </>
                        )}
                      </button>

                      {recordedAudioUrl && (
                        <button
                          type="button"
                          onClick={handlePlayMyRecording}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#7C3AED] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#5B21B6] hover:bg-[#EDE9FE]"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Putar Rekamanku
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          void handlePlayLetter(selectedLetter, 'isolated')
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2563EB] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1842B4] hover:bg-[#DBEAFE]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Putar Contoh
                      </button>
                    </div>
                    {recordError && (
                      <p className="mt-2 text-[11px] font-bold text-[#DC2626]">
                        {recordError}
                      </p>
                    )}

                    {/* Mini Self-Check */}
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#DDD6FE] pt-2.5">
                      {[
                        { id: 'makhraj', label: 'Posisi lidah/bibir sudah tepat' },
                        { id: 'sifat', label: 'Tebal/tipis & napas sesuai sifat' },
                      ].map((chk) => {
                        const key = `${selectedLetter.id}_${chk.id}`;
                        return (
                          <label
                            key={key}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F172A]"
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(selfChecks[key])}
                              onChange={() =>
                                setSelfChecks((p) => ({ ...p, [key]: !p[key] }))
                              }
                              className="accent-[#7C3AED]"
                            />
                            {chk.label}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleHijaiyahLearned(selectedLetter.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-full py-2.5 font-display text-sm font-bold ${
                      isSelectedLearned
                        ? 'bg-[#DCFCE7] text-[#137336]'
                        : 'clay-btn-primary'
                    }`}
                  >
                    {isSelectedLearned ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Sudah Dipelajari
                      </>
                    ) : (
                      <>
                        <Star className="h-4 w-4 fill-[#FDE68A] text-[#FDE68A]" />
                        Tandai Sudah Dipelajari (+1 ⭐)
                      </>
                    )}
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>
      ) : subTab === 'peta_banding' ? (
        /* PETA 17 MAKHRAJ (5 AREA UTAMA) + PERBANDINGAN HURUF MIRIP (ATM MAKHROJ) */
        <div className="space-y-5">
          {/* Peta 5 Area Utama (17 Makhraj) */}
          <section className="clay-card p-5">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-[#7C3AED]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Peta 17 Makhraj dalam 5 Area Utama
                </h2>
                <p className="text-xs font-semibold text-[#475569]">
                  Ketuk salah satu area untuk melihat bait Matan Al-Jazariyyah dan
                  langsung memutar huruf-hurufnya.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {FIVE_MAKHRAJ_AREAS.map((area) => {
                const active = area.id === activeArea.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setSelectedAreaId(area.id)}
                    className={`rounded-2xl border-2 p-3 text-center transition-all ${
                      active
                        ? 'border-[#7C3AED] bg-[#EDE9FE] ring-2 ring-[#7C3AED]/20'
                        : 'border-[#DAE6FC] bg-[#F8FAFC] hover:border-[#7C3AED]'
                    }`}
                  >
                    <div
                      className="arabic-text text-xl font-bold"
                      style={{ color: area.color }}
                    >
                      {area.arabicName}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-[#0F172A]">
                      {area.title.split(' (')[0]}
                    </div>
                    <div className="text-[10px] font-bold text-[#64748B]">
                      {area.subCount} Makhraj
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`mt-4 rounded-3xl p-4 ${activeArea.bg}`}>
              <h3 className="font-display text-lg font-extrabold text-[#0F172A]">
                {activeArea.title}
              </h3>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-[#334155]">
                {activeArea.summary}
              </p>

              <div className="mt-3 rounded-2xl bg-white/85 p-3">
                <div className="text-[10px] font-extrabold text-[#1842B4]">
                  MATAN AL-JAZARIYYAH
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="arabic-text mt-1 text-right text-base font-bold text-[#0F172A]"
                >
                  {activeArea.jazariyyahArabic}
                </p>
                <p className="mt-1 text-xs italic text-[#475569]">
                  {activeArea.jazariyyahMeaning}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2" dir="rtl">
                {activeArea.letterIds.map((lid) => {
                  const l = letterById[lid];
                  if (!l) return null;
                  return (
                    <button
                      key={lid}
                      type="button"
                      onClick={() => {
                        setSelectedLetter(l);
                        void handlePlayLetter(l, 'isolated');
                      }}
                      className="flex items-center gap-1.5 rounded-2xl border-2 border-white bg-white px-3 py-1.5 shadow-xs hover:border-[#2563EB]"
                    >
                      <span className="arabic-text text-xl font-bold text-[#0F172A]">
                        {l.char}
                      </span>
                      <span dir="ltr" className="text-[11px] font-extrabold text-[#2563EB]">
                        {l.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Perbandingan Huruf Mirip (Khusus Penutur Bahasa Indonesia) */}
          <section className="clay-card p-5">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Perbandingan Huruf yang Sering Tertukar
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[#475569]">
              Dengarkan perbedaannya langsung berdampingan agar tidak salah ucap
              saat membaca Al-Qur'an!
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SIMILAR_LETTER_COMPARISONS.map((cmp) => (
                <article
                  key={cmp.id}
                  className="rounded-3xl border-2 border-[#DAE6FC] bg-[#F8FAFC] p-4"
                >
                  <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                    {cmp.title}
                  </h3>

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {cmp.letterIds.map((lid) => {
                      const l = letterById[lid];
                      if (!l) return null;
                      return (
                        <button
                          key={lid}
                          type="button"
                          onClick={() => void handlePlayLetter(l, 'isolated')}
                          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#93C5FD] bg-white px-3 py-1.5 text-xs font-extrabold text-[#1842B4] hover:bg-[#DBEAFE]"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span className="arabic-text text-lg">{l.char}</span>
                          <span>{l.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-2.5 rounded-xl bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-bold text-[#B91C1C]">
                    ⚠️ Kesalahan umum: {cmp.commonMistakeId}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                    ✅ <strong>Bedanya:</strong> {cmp.keyDifference}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* ADAB TERHADAP AL-QUR'AN + KUIS MINI */
        <div className="space-y-5">
          <section className="clay-card-warm flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                6 Adab Mulia Bersama Al-Qur’an
              </h2>
              <p className="text-xs font-semibold text-[#78350F]">
                Pelajari adab sebelum, saat, dan sesudah membaca Al-Qur’an, lalu
                ikuti Kuis Mini untuk meraih Stiker Penjaga Adab (+3 ⭐)!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdabQuizOpen((o) => !o);
                setAqIndex(0);
                setAqScore(0);
                setAqSelected(null);
                setAqDone(false);
              }}
              className="clay-btn-cta px-5 py-2.5 text-sm"
            >
              {adabQuizOpen ? 'Lihat Materi Adab' : 'Mulai Kuis Mini Adab'}
            </button>
          </section>

          {adabQuizOpen ? (
            <section className="clay-card p-6">
              {aqDone ? (
                <div className="text-center">
                  <div className="text-4xl">📖✨</div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0F172A]">
                    Alhamdulillah! Kuis Adab Selesai
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#475569]">
                    Skor {activeMember.name}:{' '}
                    <strong className="text-[#137336]">
                      {aqScore} / {ADAB_QUIZ.length} benar
                    </strong>{' '}
                    — Stiker Penjaga Adab terbuka!
                  </p>
                  <button
                    type="button"
                    onClick={() => setAdabQuizOpen(false)}
                    className="clay-btn-primary mt-5 px-5 py-2.5 text-sm"
                  >
                    Kembali ke Materi Adab
                  </button>
                </div>
              ) : (
                <div>
                  <span className="rounded-full bg-[#FCE7F3] px-3 py-1 text-xs font-extrabold text-[#B81F64]">
                    Kuis Adab {aqIndex + 1} / {ADAB_QUIZ.length}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A]">
                    {ADAB_QUIZ[aqIndex].question}
                  </h3>

                  <div className="mt-4 space-y-2.5">
                    {ADAB_QUIZ[aqIndex].options.map((opt, idx) => {
                      const isCorrect = idx === ADAB_QUIZ[aqIndex].correctIndex;
                      const isPicked = aqSelected === idx;
                      let cls =
                        'border-[#DAE6FC] bg-[#F0F6FF] text-[#0F172A] hover:border-[#2563EB]';
                      if (aqSelected !== null) {
                        if (isCorrect) {
                          cls = 'border-[#22C55E] bg-[#DCFCE7] text-[#137336]';
                        } else if (isPicked) {
                          cls = 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={aqSelected !== null}
                          onClick={() => handleAdabOption(idx)}
                          className={`w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {aqSelected !== null && (
                    <div className="mt-4 rounded-2xl bg-[#FFF7E6] p-4">
                      <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                        {aqSelected === ADAB_QUIZ[aqIndex].correctIndex ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
                            <span>Masya Allah, tepat sekali!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-[#DC2626]" />
                            <span>Yuk diingat bersama:</span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#475569]">
                        {ADAB_QUIZ[aqIndex].explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextAdab}
                        className="clay-btn-primary mt-3 px-5 py-2 text-xs"
                      >
                        {aqIndex + 1 < ADAB_QUIZ.length
                          ? 'Pertanyaan Berikutnya'
                          : 'Lihat Hasil Kuis'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {ADAB_LESSONS.map((lesson) => {
                const st = ADAB_CARD_STYLES[lesson.color];
                return (
                  <article
                    key={lesson.id}
                    className={`rounded-[26px] border-[3px] p-5 ${st.bg} ${st.border}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-xl font-display text-sm font-extrabold ${st.badge}`}
                      >
                        {lesson.step}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#0F172A]">
                        {lesson.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                      {lesson.summary}
                    </p>
                    <p className="mt-3 rounded-xl bg-white/85 px-3 py-2 text-xs font-semibold italic text-[#1842B4]">
                      {lesson.dalil}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
