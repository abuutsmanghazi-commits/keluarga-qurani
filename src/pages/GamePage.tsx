import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  CheckCircle2,
  Gamepad2,
  Languages,
  ListOrdered,
  Loader2,
  Palette,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Type,
  User,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { AyahAudioButton } from '../components/AyahAudioButton';
import { GameModeIllustration } from '../components/GameModeIllustrations';
import { QcfAyahText } from '../components/QcfAyahText';
import { TajweedArabicText } from '../components/TajweedArabicText';
import { useApp } from '../context/AppContext';
import { SURAH_META, getSurahMeta, getSurahsByJuz } from '../data/surah-meta';
import { RECITERS, buildAyahAudioUrl } from '../lib/audio-service';
import {
  buildTurnSchedule,
  summarizeFamilyResults,
  type TurnPlayer,
} from '../lib/family-turn';
import { checkAnswer, generateQuestions } from '../lib/game-engine';
import { fetchSurahsForScope } from '../lib/quran-service';
import { getCurrentJuzForMember } from '../lib/ramadan-math';
import { AGE_MODES, computeStarsEarned } from '../lib/rewards';
import {
  playCelebrationSound,
  playCorrectSound,
  playWrongSound,
} from '../lib/sound-effects';
import { AVATAR_PALETTE } from '../lib/storage';
import type {
  GameLaunchPreset,
  GameMode,
  GameQuestion,
  ReciterId,
} from '../types/app';

type ScopeType = 'juz30' | 'juz' | 'surah' | 'ulang';
type PlayStyle = 'solo' | 'family';

interface AnswerRecord {
  question: GameQuestion;
  isCorrect: boolean;
  userAnswer: string;
  playerId: string;
  playerName: string;
}

const MODE_CARDS: Array<{
  id: GameMode;
  title: string;
  desc: string;
  badgeColor: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'sambung',
    title: 'Sambung Ayat',
    desc: 'Lihat atau dengar ayat pancingan, lalu pilih ayat lanjutan yang tepat.',
    badgeColor: 'bg-[#DBEAFE] text-[#1842B4]',
    icon: Sparkles,
  },
  {
    id: 'lengkapi_kata',
    title: 'Lengkapi Kata',
    desc: 'Isi kata Arab yang hilang di tengah ayat dari beberapa pilihan.',
    badgeColor: 'bg-[#FEF4C7] text-[#B45309]',
    icon: Type,
  },
  {
    id: 'susun',
    title: 'Susun Kata',
    desc: 'Ketuk potongan kata acak untuk menyusun 1 ayat dengan urutan benar.',
    badgeColor: 'bg-[#DCFCE7] text-[#137336]',
    icon: Puzzle,
  },
  {
    id: 'susun_ayat',
    title: 'Susun Urutan Ayat',
    desc: 'Urutkan 3–4 ayat berurutan yang diacak dari awal sampai akhir.',
    badgeColor: 'bg-[#DCFCE7] text-[#137336]',
    icon: ListOrdered,
  },
  {
    id: 'tebak_surat',
    title: 'Tebak Surat',
    desc: 'Baca atau dengar potongan ayat dan tebak nama surat asalnya.',
    badgeColor: 'bg-[#FCE7F3] text-[#B81F64]',
    icon: Search,
  },
  {
    id: 'tebak_arti',
    title: 'Tebak Arti',
    desc: 'Cocokkan ayat Al-Qur’an dengan arti bahasa Indonesianya.',
    badgeColor: 'bg-[#DBEAFE] text-[#1842B4]',
    icon: Languages,
  },
  {
    id: 'tebak_tahsin',
    title: 'Tebak Tahsin',
    desc: 'Kuis seru makhraj huruf, sifat tebal/tipis, dan tajwid dasar.',
    badgeColor: 'bg-[#FEF4C7] text-[#B45309]',
    icon: BookOpenCheck,
  },
];

interface GamePageProps {
  preset?: GameLaunchPreset | null;
  onClearPreset?: () => void;
}

export const GamePage: React.FC<GamePageProps> = ({ preset, onClearPreset }) => {
  const {
    state,
    activeMember,
    arabicSizeClass,
    reciterId,
    setReciterId,
    autoPlayAudio,
    soundEffectsMuted,
    setSoundEffectsMuted,
    setMemberAgeMode,
    createMember,
    addMurajaahLog,
    addMurajaahLogForMember,
    recordGameSession,
    recordGameSessionForMember,
  } = useApp();

  const currentJuz = getCurrentJuzForMember(activeMember, state.ramadanDay);
  const ulangSurahNumbers = useMemo(() => {
    const nums = activeMember.murajaahLogs
      .filter((l) => l.quality === 'ulang')
      .map((l) => l.surahNumber);
    return Array.from(new Set(nums));
  }, [activeMember.murajaahLogs]);

  const [playStyle, setPlayStyle] = useState<PlayStyle>('solo');
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>(() =>
    state.members.map((m) => m.id)
  );
  const [quickMemberName, setQuickMemberName] = useState('');
  const [questionsPerPlayer, setQuestionsPerPlayer] = useState<number>(2);

  const [mode, setMode] = useState<GameMode>(preset?.mode ?? 'sambung');
  const [scopeType, setScopeType] = useState<ScopeType>(
    preset?.scopeType ?? 'juz30'
  );
  const [selectedJuz, setSelectedJuz] = useState<number>(
    preset?.juz ?? currentJuz
  );
  const [selectedSurah, setSelectedSurah] = useState<number>(
    preset?.surahNumber ?? 78
  );
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [phase, setPhase] = useState<
    'setup' | 'loading' | 'handover' | 'play' | 'result'
  >('setup');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offlineNote, setOfflineNote] = useState<string | null>(null);

  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [turnSchedule, setTurnSchedule] = useState<TurnPlayer[]>([]);
  const [activeFamilyPlayers, setActiveFamilyPlayers] = useState<TurnPlayer[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [assembledIndices, setAssembledIndices] = useState<number[]>([]);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [loggedToMutabaah, setLoggedToMutabaah] = useState(false);
  const [tajweedEnabled, setTajweedEnabled] = useState(true);

  const autoAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopAutoAudio = () => {
    if (autoAudioRef.current) {
      autoAudioRef.current.pause();
      autoAudioRef.current.src = '';
      autoAudioRef.current = null;
    }
  };

  useEffect(() => stopAutoAudio, []);

  useEffect(() => {
    setSelectedPlayerIds((prev) => {
      const existingIds = new Set(state.members.map((m) => m.id));
      const kept = prev.filter((id) => existingIds.has(id));
      const newlyAdded = state.members
        .map((m) => m.id)
        .filter((id) => !prev.includes(id));
      const combined = [...kept, ...newlyAdded];
      return combined.length > 0 ? combined : state.members.map((m) => m.id);
    });
  }, [state.members]);

  useEffect(() => {
    if (!preset) return;
    if (preset.mode) setMode(preset.mode);
    if (preset.scopeType) setScopeType(preset.scopeType);
    if (preset.juz) setSelectedJuz(preset.juz);
    if (preset.surahNumber) setSelectedSurah(preset.surahNumber);
    setPhase('setup');
    onClearPreset?.();
  }, [preset, onClearPreset]);

  const toggleFamilyPlayer = (memberId: string) => {
    setSelectedPlayerIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleQuickAddMember = () => {
    const trimmed = quickMemberName.trim();
    if (!trimmed) return;
    createMember({
      name: trimmed,
      role: state.members.length === 1 ? 'ibu' : 'anak',
      ageMode: state.members.length === 1 ? 'mutqin' : 'penjelajah',
      avatarColor:
        AVATAR_PALETTE[state.members.length % AVATAR_PALETTE.length],
      khatamTarget: 1,
    });
    setQuickMemberName('');
    setErrorMsg(null);
  };

  const resolveScope = (): { surahNumbers: number[]; label: string } => {
    if (mode === 'tebak_tahsin') {
      return { surahNumbers: [], label: 'Kuis Tahsin & Tajwid' };
    }
    if (scopeType === 'juz30') {
      return {
        surahNumbers: getSurahsByJuz(30).map((s) => s.number),
        label: 'Juz 30 (Siap Offline)',
      };
    }
    if (scopeType === 'juz') {
      return {
        surahNumbers: getSurahsByJuz(selectedJuz).map((s) => s.number),
        label: `Juz ${selectedJuz}`,
      };
    }
    if (scopeType === 'ulang' && ulangSurahNumbers.length > 0) {
      return {
        surahNumbers: ulangSurahNumbers,
        label: 'Surat Perlu Ulang',
      };
    }
    const meta = getSurahMeta(selectedSurah);
    return {
      surahNumbers: [selectedSurah],
      label: meta ? `QS. ${meta.nameLatin}` : `Surat ${selectedSurah}`,
    };
  };

  const startGame = async () => {
    stopAutoAudio();
    setErrorMsg(null);
    setOfflineNote(null);
    setLoggedToMutabaah(false);

    let playersForRun: TurnPlayer[] = [
      {
        id: activeMember.id,
        name: activeMember.name,
        avatarColor: activeMember.avatarColor,
      },
    ];
    let targetTotalQuestions = questionCount;

    if (playStyle === 'family') {
      const picked = state.members
        .filter((m) => selectedPlayerIds.includes(m.id))
        .map((m) => ({
          id: m.id,
          name: m.name,
          avatarColor: m.avatarColor,
        }));
      if (picked.length < 2) {
        setErrorMsg(
          'Pilih minimal 2 anggota keluarga untuk mode bergiliran, atau tambahkan anggota keluarga baru di atas.'
        );
        return;
      }
      playersForRun = picked;
      targetTotalQuestions = picked.length * questionsPerPlayer;
    }

    setPhase('loading');

    const { surahNumbers, label } = resolveScope();
    let surahs = [] as Awaited<ReturnType<typeof fetchSurahsForScope>>['surahs'];

    if (mode !== 'tebak_tahsin') {
      const fetched = await fetchSurahsForScope(surahNumbers);
      surahs = fetched.surahs;

      if (surahs.length === 0) {
        setErrorMsg(
          `Tidak dapat memuat ayat untuk ${label} saat sedang offline. Coba pilih "Juz 30 (Siap Offline)" agar bisa langsung berlatih tanpa internet.`
        );
        setPhase('setup');
        return;
      }

      if (fetched.offlineFallbackUsed && fetched.failedNumbers.length > 0) {
        setOfflineNote(
          `Sebagian surat (${fetched.failedNumbers.length} surat) tidak terjangkau karena offline. Latihan tetap berjalan dengan surat yang tersedia.`
        );
      }
    }

    const generated = generateQuestions({
      mode,
      surahs,
      count: targetTotalQuestions,
      ageMode: activeMember.ageMode,
    });

    if (generated.length === 0) {
      setErrorMsg(
        'Belum cukup ayat pada surat pilihan untuk mode ini. Coba pilih surat atau Juz lain.'
      );
      setPhase('setup');
      return;
    }

    const schedule =
      playStyle === 'family'
        ? buildTurnSchedule(
            playersForRun,
            Math.ceil(generated.length / playersForRun.length)
          ).slice(0, generated.length)
        : generated.map(() => playersForRun[0]);

    setQuestions(generated);
    setTurnSchedule(schedule);
    setActiveFamilyPlayers(playersForRun);
    setCurrentIdx(0);
    setRecords([]);
    setSelectedOption(null);
    setAssembledIndices([]);
    setAnsweredCurrent(false);
    setPhase(playStyle === 'family' ? 'handover' : 'play');
  };

  const currentQuestion = questions[currentIdx];
  const currentTurnPlayer =
    turnSchedule[currentIdx] ?? {
      id: activeMember.id,
      name: activeMember.name,
      avatarColor: activeMember.avatarColor,
    };

  const maybeAutoPlayMurottal = (q: GameQuestion, isCorrect: boolean) => {
    if (!autoPlayAudio || !isCorrect || q.mode === 'tebak_tahsin') return;
    try {
      stopAutoAudio();
      const targetAyah = q.mode === 'sambung' ? q.ayahNumber + 1 : q.ayahNumber;
      const audio = new Audio(
        buildAyahAudioUrl(q.surahNumber, targetAyah, reciterId)
      );
      autoAudioRef.current = audio;
      void audio.play().catch(() => {});
    } catch {
      // ignore audio autoplay restriction
    }
  };

  const handleSelectOption = (optionLabel: string) => {
    if (!currentQuestion || answeredCurrent) return;
    const isCorrect = checkAnswer(currentQuestion, optionLabel);
    if (isCorrect) {
      playCorrectSound(soundEffectsMuted);
    } else {
      playWrongSound(soundEffectsMuted);
    }
    setSelectedOption(optionLabel);
    setAnsweredCurrent(true);
    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion,
        isCorrect,
        userAnswer: optionLabel,
        playerId: currentTurnPlayer.id,
        playerName: currentTurnPlayer.name,
      },
    ]);
    maybeAutoPlayMurottal(currentQuestion, isCorrect);
  };

  const handleSubmitSusun = () => {
    if (!currentQuestion || !currentQuestion.chunks || answeredCurrent) return;
    const answerChunks = assembledIndices.map((idx) => currentQuestion.chunks![idx]);
    const isCorrect = checkAnswer(currentQuestion, answerChunks);
    if (isCorrect) {
      playCorrectSound(soundEffectsMuted);
    } else {
      playWrongSound(soundEffectsMuted);
    }
    setAnsweredCurrent(true);
    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion,
        isCorrect,
        userAnswer: answerChunks.join(' '),
        playerId: currentTurnPlayer.id,
        playerName: currentTurnPlayer.name,
      },
    ]);
    maybeAutoPlayMurottal(currentQuestion, isCorrect);
  };

  const handleNext = () => {
    stopAutoAudio();
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setAssembledIndices([]);
      setAnsweredCurrent(false);
      if (playStyle === 'family') {
        setPhase('handover');
      }
      return;
    }

    const { label } = resolveScope();

    if (playStyle === 'family') {
      const summary = summarizeFamilyResults(
        activeFamilyPlayers,
        records.map((r) => ({
          playerId: r.playerId,
          isCorrect: r.isCorrect,
          surahNumber: r.question.surahNumber,
        }))
      );
      for (const p of summary.perPlayer) {
        if (p.total > 0) {
          recordGameSessionForMember(p.playerId, {
            mode,
            scopeLabel: `${label} (Keluarga)`,
            score: p.score,
            total: p.total,
            starsEarned: computeStarsEarned(p.score, p.total),
            ramadanDay: state.ramadanDay,
            missedSurahNumbers: p.missedSurahNumbers,
          });
        }
      }
    } else {
      const score = records.filter((r) => r.isCorrect).length;
      const missedSurahNumbers = Array.from(
        new Set(
          records.filter((r) => !r.isCorrect).map((r) => r.question.surahNumber)
        )
      );
      recordGameSession({
        mode,
        scopeLabel: label,
        score,
        total: questions.length,
        starsEarned: computeStarsEarned(score, questions.length),
        ramadanDay: state.ramadanDay,
        missedSurahNumbers,
      });
    }

    const totalCorrectEnd = records.filter((r) => r.isCorrect).length;
    if (computeStarsEarned(totalCorrectEnd, questions.length) >= 2) {
      playCelebrationSound(soundEffectsMuted);
    }
    setPhase('result');
  };

  const handleLogToMutabaah = () => {
    if (loggedToMutabaah || questions.length === 0) return;
    const { label } = resolveScope();

    if (playStyle === 'family') {
      const summary = summarizeFamilyResults(
        activeFamilyPlayers,
        records.map((r) => ({
          playerId: r.playerId,
          isCorrect: r.isCorrect,
          surahNumber: r.question.surahNumber,
        }))
      );
      for (const p of summary.perPlayer) {
        if (p.total === 0) continue;
        const quality =
          p.accuracyPercent >= 85
            ? 'mutqin'
            : p.accuracyPercent >= 60
              ? 'lancar'
              : 'ulang';
        const targetSurahNum =
          p.missedSurahNumbers[0] ?? questions[0].surahNumber;
        const targetMeta = getSurahMeta(targetSurahNum);
        addMurajaahLogForMember(p.playerId, {
          surahNumber: targetSurahNum,
          surahName: targetMeta?.nameLatin ?? questions[0].surahName,
          pages: 1,
          quality,
          note: `Main Keluarga ${label} (${p.score}/${p.total} benar)`,
          ramadanDay: state.ramadanDay,
        });
      }
      setLoggedToMutabaah(true);
      return;
    }

    const score = records.filter((r) => r.isCorrect).length;
    const pct = Math.round((score / questions.length) * 100);
    const quality = pct >= 85 ? 'mutqin' : pct >= 60 ? 'lancar' : 'ulang';
    const firstMissed = records.find((r) => !r.isCorrect)?.question;
    const targetQuestion = firstMissed ?? questions[0];
    const targetMeta = getSurahMeta(targetQuestion.surahNumber);

    addMurajaahLog({
      surahNumber: targetQuestion.surahNumber,
      surahName: targetMeta?.nameLatin ?? targetQuestion.surahName,
      pages: 1,
      quality,
      note: `Latihan ${label} (${score}/${questions.length} benar)`,
      ramadanDay: state.ramadanDay,
    });
    setLoggedToMutabaah(true);
  };

  if (phase === 'loading') {
    return (
      <div className="clay-card flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
        <Loader2 className="h-9 w-9 animate-spin text-[#2563EB]" />
        <p className="mt-3 font-display text-lg font-bold text-[#0F172A]">
          Menyiapkan ayat mushaf terverifikasi...
        </p>
        <p className="mt-1 text-xs font-semibold text-[#475569]">
          Surat yang sudah dibuka akan tersimpan otomatis agar bisa dimainkan offline.
        </p>
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="mt-5 rounded-full border-2 border-[#DAE6FC] px-5 py-2 text-xs font-bold text-[#475569] hover:bg-[#F0F6FF]"
        >
          Batal
        </button>
      </div>
    );
  }

  if (phase === 'handover' && currentQuestion) {
    return (
      <section className="clay-card-warm p-7 text-center">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-extrabold text-white shadow-md"
          style={{ backgroundColor: currentTurnPlayer.avatarColor }}
        >
          {currentTurnPlayer.name.slice(0, 2).toUpperCase()}
        </div>

        <p className="mt-4 text-xs font-extrabold text-[#B45309]">
          Soal {currentIdx + 1} dari {questions.length}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#0F172A]">
          Giliran {currentTurnPlayer.name}!
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm font-semibold text-[#475569]">
          Serahkan perangkat ke <strong>{currentTurnPlayer.name}</strong>, lalu
          ketuk tombol di bawah agar ayat tidak terlihat sebelum gilirannya.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setPhase('play')}
            className="clay-btn-cta px-7 py-3 text-base"
          >
            Siap, Buka Soal!
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="rounded-full border-2 border-[#DAE6FC] bg-white px-5 py-3 text-sm font-bold text-[#475569] hover:bg-[#F0F6FF]"
          >
            Keluar
          </button>
        </div>
      </section>
    );
  }

  if (phase === 'play' && currentQuestion) {
    const lastRecord = answeredCurrent ? records[records.length - 1] : null;
    const progressPct = Math.round(((currentIdx + 1) / questions.length) * 100);
    const hasAudio = currentQuestion.mode !== 'tebak_tahsin';

    return (
      <div className="space-y-4">
        {offlineNote && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] px-4 py-2.5 text-xs font-bold text-[#B45309]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{offlineNote}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => {
              stopAutoAudio();
              setPhase('setup');
            }}
            className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#475569] hover:text-[#0F172A]"
          >
            Kembali ke pengaturan
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTajweedEnabled((v) => !v)}
              aria-pressed={tajweedEnabled}
              className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-1 text-xs font-extrabold transition-colors ${
                tajweedEnabled
                  ? 'border-[#DB2777] bg-[#FCE7F3] text-[#B81F64]'
                  : 'border-[#DAE6FC] bg-white text-[#475569]'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tajwid</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundEffectsMuted(!soundEffectsMuted)}
              aria-label={soundEffectsMuted ? 'Nyalakan efek suara' : 'Matikan efek suara'}
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#DAE6FC] bg-white px-2.5 py-1 text-xs font-bold text-[#475569] hover:bg-[#F0F6FF]"
            >
              {soundEffectsMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-[#DC2626]" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#22C55E]" />
              )}
              <span className="hidden sm:inline">
                {soundEffectsMuted ? 'Bisukan' : 'Efek Suara'}
              </span>
            </button>
            {playStyle === 'family' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#DAE6FC] bg-white py-1 pl-1.5 pr-3 text-xs font-extrabold text-[#0F172A]">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: currentTurnPlayer.avatarColor }}
                >
                  {currentTurnPlayer.name.slice(0, 2).toUpperCase()}
                </span>
                Giliran {currentTurnPlayer.name}
              </span>
            )}
            <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-extrabold text-[#1842B4]">
              Soal {currentIdx + 1} / {questions.length}
            </span>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#FFA200] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <section
          className={`clay-card p-5 sm:p-6 ${
            answeredCurrent && lastRecord
              ? lastRecord.isCorrect
                ? 'animate-pop-correct'
                : 'animate-shake-wrong'
              : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#1842B4]">
              {currentQuestion.promptHint}
            </p>
            {hasAudio && (
              <AyahAudioButton
                surahNumber={currentQuestion.surahNumber}
                ayahNumber={currentQuestion.ayahNumber}
                reciterId={reciterId}
                label={
                  currentQuestion.mode === 'susun' ||
                  currentQuestion.mode === 'susun_ayat'
                    ? 'Dengar Murottal (Bantuan)'
                    : 'Putar Murottal Ayat'
                }
              />
            )}
          </div>

          {currentQuestion.mode !== 'susun' &&
            currentQuestion.mode !== 'susun_ayat' && (
            <div
              data-testid="game-prompt-arabic"
              className="mt-4 overflow-hidden rounded-3xl border-[3px] border-[#2563EB] bg-[#FBF8F1] shadow-sm"
            >
              {/* Distinct SOAL Banner */}
              <div
                dir="ltr"
                className="flex flex-wrap items-center justify-between gap-2 bg-[#2563EB] px-4 py-2 text-xs font-extrabold text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>📖</span>
                  {currentQuestion.mode === 'sambung'
                    ? 'SOAL — AYAT PANCINGAN'
                    : currentQuestion.mode === 'lengkapi_kata'
                      ? 'SOAL — LENGKAPI KATA YANG HILANG'
                      : currentQuestion.mode === 'tebak_surat'
                        ? 'SOAL — TEBAK NAMA SURAT'
                        : currentQuestion.mode === 'tebak_arti'
                          ? 'SOAL — TEBAK ARTI AYAT'
                          : 'SOAL — TAHSIN & TAJWID'}
                </span>
                {currentQuestion.mode !== 'tebak_surat' &&
                  currentQuestion.mode !== 'tebak_tahsin' && (
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px]">
                      QS. {currentQuestion.surahName} • Ayat{' '}
                      {currentQuestion.ayahNumber}
                    </span>
                  )}
              </div>

              <div
                dir="rtl"
                lang="ar"
                className={`arabic-text ${arabicSizeClass} px-5 py-5 text-right leading-[2.25] text-[#141413]`}
              >
                {currentQuestion.mode === 'tebak_tahsin' ? (
                  <TajweedArabicText
                    text={currentQuestion.promptArabic}
                    tajweed={tajweedEnabled}
                  />
                ) : (
                  <QcfAyahText
                    surahNumber={currentQuestion.surahNumber}
                    ayahNumber={currentQuestion.ayahNumber}
                    fallbackText={currentQuestion.promptArabic}
                    tajweed={tajweedEnabled}
                    blankWordIndex={currentQuestion.blankWordIndex}
                  />
                )}
              </div>
            </div>
          )}

          {/* Options for Sambung, Lengkapi Kata, Tebak Surat, Tebak Arti, Tebak Tahsin */}
          {currentQuestion.mode !== 'susun' &&
            currentQuestion.mode !== 'susun_ayat' &&
            currentQuestion.options && (
            <div className="mt-5">
              {/* Clear Visual Separator between SOAL and PILIHAN JAWABAN */}
              <div className="mb-3 flex items-center gap-2">
                <div className="h-0.5 flex-1 bg-[#DAE6FC]" />
                <span className="rounded-full border border-[#F6DFB0] bg-[#FEF4C7] px-3 py-1 text-[11px] font-extrabold text-[#92400E]">
                  {currentQuestion.mode === 'sambung'
                    ? '👇 PILIHAN JAWABAN — PILIH AYAT LANJUTANNYA'
                    : '👇 PILIHAN JAWABAN'}
                </span>
                <div className="h-0.5 flex-1 bg-[#DAE6FC]" />
              </div>

              <div
                className={
                  currentQuestion.mode === 'lengkapi_kata'
                    ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-3'
                    : 'space-y-2.5'
                }
              >
                {currentQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedOption === opt.label;
                  const isCorrectOpt = opt.label === currentQuestion.correctAnswer;
                  const optionLetter = String.fromCharCode(65 + optIdx);

                  let styleClass =
                    'border-[#CBD5E1] bg-white hover:border-[#FFA200] hover:bg-[#FFFBF2]';
                  let badgeClass =
                    'bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]';
                  if (answeredCurrent) {
                    if (isCorrectOpt) {
                      styleClass =
                        'border-[#22C55E] bg-[#DCFCE7] text-[#137336] ring-2 ring-[#22C55E]';
                      badgeClass = 'bg-[#22C55E] text-white border-[#22C55E]';
                    } else if (isSelected && !isCorrectOpt) {
                      styleClass =
                        'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]';
                      badgeClass = 'bg-[#DC2626] text-white border-[#DC2626]';
                    } else {
                      styleClass = 'border-[#E2E8F0] bg-white opacity-55';
                    }
                  } else if (currentQuestion.mode === 'sambung') {
                    badgeClass =
                      'bg-[#FEF4C7] text-[#B45309] border border-[#F6DFB0]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid="game-option-btn"
                      disabled={answeredCurrent}
                      onClick={() => handleSelectOption(opt.label)}
                      className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 transition-all ${styleClass} ${
                        currentQuestion.mode === 'lengkapi_kata'
                          ? 'flex-col justify-center gap-1.5 text-center'
                          : 'justify-between'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${badgeClass}`}
                      >
                        {optionLetter}
                      </span>

                      <span
                        dir={opt.isArabic ? 'rtl' : 'ltr'}
                        lang={opt.isArabic ? 'ar' : 'id'}
                        className={
                          opt.isArabic
                            ? currentQuestion.mode === 'lengkapi_kata'
                              ? `arabic-text ${arabicSizeClass} w-full text-center text-[#141413]`
                              : `arabic-text ${arabicSizeClass} flex-1 text-right leading-[2.15] text-[#141413]`
                            : 'flex-1 text-left text-sm font-bold leading-snug'
                        }
                      >
                        {opt.isArabic ? (
                          opt.surahNumber && opt.ayahNumber ? (
                            <QcfAyahText
                              surahNumber={opt.surahNumber}
                              ayahNumber={opt.ayahNumber}
                              fallbackText={opt.label}
                              tajweed={tajweedEnabled}
                              wordRange={opt.wordRange}
                              hideEndMarker={
                                currentQuestion.mode === 'sambung' &&
                                !answeredCurrent
                              }
                            />
                          ) : (
                            <TajweedArabicText
                              text={opt.label}
                              tajweed={tajweedEnabled}
                            />
                          )
                        ) : (
                          opt.label
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mode: Susun Potongan Kata & Susun Urutan Ayat */}
          {(currentQuestion.mode === 'susun' ||
            currentQuestion.mode === 'susun_ayat') &&
            currentQuestion.chunks && (
            <div className="mt-5 space-y-4">
              <div
                dir="rtl"
                lang="ar"
                data-testid="game-prompt-arabic"
                className="min-h-[88px] rounded-3xl border-[3px] border-dashed border-[#2563EB]/60 bg-[#FBF8F1] p-4"
              >
                {assembledIndices.length === 0 ? (
                  <p
                    dir="ltr"
                    className="py-3 text-center text-xs font-bold text-[#6B655B]"
                  >
                    {currentQuestion.mode === 'susun_ayat'
                      ? 'Ketuk kartu ayat di bawah sesuai urutan dari ayat pertama sampai terakhir'
                      : 'Ketuk potongan kata di bawah secara berurutan dari kanan ke kiri'}
                  </p>
                ) : (
                  <div
                    className={
                      currentQuestion.mode === 'susun_ayat'
                        ? 'space-y-2'
                        : 'flex flex-wrap gap-2'
                    }
                  >
                    {assembledIndices.map((chunkIdx, pos) => {
                      const verseRef =
                        currentQuestion.mode === 'susun_ayat'
                          ? currentQuestion.chunkVerseRefs?.[chunkIdx]
                          : undefined;
                      const wordRange =
                        currentQuestion.mode === 'susun'
                          ? currentQuestion.chunkWordRanges?.[chunkIdx]
                          : undefined;
                      return (
                        <button
                          key={`placed_${pos}_${chunkIdx}`}
                          type="button"
                          disabled={answeredCurrent}
                          onClick={() =>
                            setAssembledIndices((prev) =>
                              prev.filter((_, i) => i !== pos)
                            )
                          }
                          className={`arabic-text ${arabicSizeClass} rounded-2xl border-2 border-[#2563EB] bg-white px-3.5 py-2 text-[#141413] shadow-xs ${
                            currentQuestion.mode === 'susun_ayat'
                              ? 'block w-full text-right'
                              : ''
                          }`}
                        >
                          {currentQuestion.mode === 'susun_ayat' && (
                            <span
                              dir="ltr"
                              className="ml-2 inline-block rounded-full bg-[#DBEAFE] px-2 py-0.5 font-sans text-xs font-extrabold text-[#1842B4]"
                            >
                              #{pos + 1}
                            </span>
                          )}
                          {verseRef ? (
                            <QcfAyahText
                              surahNumber={verseRef.surahNumber}
                              ayahNumber={verseRef.ayahNumber}
                              fallbackText={currentQuestion.chunks![chunkIdx]}
                              tajweed={tajweedEnabled}
                              hideEndMarker={!answeredCurrent}
                            />
                          ) : wordRange ? (
                            <QcfAyahText
                              surahNumber={currentQuestion.surahNumber}
                              ayahNumber={currentQuestion.ayahNumber}
                              fallbackText={currentQuestion.chunks![chunkIdx]}
                              tajweed={tajweedEnabled}
                              wordRange={wordRange}
                            />
                          ) : (
                            <TajweedArabicText
                              text={currentQuestion.chunks![chunkIdx]}
                              tajweed={tajweedEnabled}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                dir="rtl"
                lang="ar"
                className={
                  currentQuestion.mode === 'susun_ayat'
                    ? 'space-y-2'
                    : 'flex flex-wrap gap-2'
                }
              >
                {currentQuestion.chunks.map((chunk, idx) => {
                  const used = assembledIndices.includes(idx);
                  const verseRef =
                    currentQuestion.mode === 'susun_ayat'
                      ? currentQuestion.chunkVerseRefs?.[idx]
                      : undefined;
                  const wordRange =
                    currentQuestion.mode === 'susun'
                      ? currentQuestion.chunkWordRanges?.[idx]
                      : undefined;
                  return (
                    <button
                      key={`pool_${idx}`}
                      type="button"
                      disabled={used || answeredCurrent}
                      onClick={() =>
                        setAssembledIndices((prev) => [...prev, idx])
                      }
                      className={`arabic-text ${arabicSizeClass} rounded-2xl border-2 px-3.5 py-2 transition-colors ${
                        currentQuestion.mode === 'susun_ayat'
                          ? 'block w-full text-right'
                          : ''
                      } ${
                        used
                          ? 'border-transparent bg-[#E8DFC8]/45 text-transparent'
                          : 'border-[#CBD5E1] bg-white text-[#141413] hover:border-[#FFA200]'
                      }`}
                    >
                      {used ? (
                        chunk
                      ) : verseRef ? (
                        <QcfAyahText
                          surahNumber={verseRef.surahNumber}
                          ayahNumber={verseRef.ayahNumber}
                          fallbackText={chunk}
                          tajweed={tajweedEnabled}
                          hideEndMarker={!answeredCurrent}
                        />
                      ) : wordRange ? (
                        <QcfAyahText
                          surahNumber={currentQuestion.surahNumber}
                          ayahNumber={currentQuestion.ayahNumber}
                          fallbackText={chunk}
                          tajweed={tajweedEnabled}
                          wordRange={wordRange}
                        />
                      ) : (
                        <TajweedArabicText
                          text={chunk}
                          tajweed={tajweedEnabled}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {!answeredCurrent && (
                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAssembledIndices([])}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#DAE6FC] px-4 py-2.5 text-xs font-bold text-[#475569] hover:bg-[#F0F6FF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Ulangi Susunan
                  </button>
                  <button
                    type="button"
                    disabled={
                      assembledIndices.length !== currentQuestion.chunks.length
                    }
                    onClick={handleSubmitSusun}
                    className="clay-btn-cta px-6 py-2.5 text-sm disabled:opacity-45"
                  >
                    Periksa Jawaban
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Feedback banner */}
          {answeredCurrent && lastRecord && (
            <div
              className={`mt-5 rounded-2xl border-2 p-4 ${
                lastRecord.isCorrect
                  ? 'animate-pop-correct border-[#22C55E] bg-[#DCFCE7] text-[#137336]'
                  : 'animate-shake-wrong border-[#F59E0B] bg-[#FFF7E6] text-[#92400E]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-base font-bold">
                  {lastRecord.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
                      <span>
                        ✨ Masya Allah, hebat
                        {playStyle === 'family'
                          ? `, ${currentTurnPlayer.name}!`
                          : '!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-[#F59E0B]" />
                      <span>Terus semangat — yuk murajaah jawaban benarnya:</span>
                    </>
                  )}
                </div>

                {currentQuestion.mode === 'sambung' && (
                  <AyahAudioButton
                    surahNumber={currentQuestion.surahNumber}
                    ayahNumber={currentQuestion.ayahNumber + 1}
                    reciterId={reciterId}
                    label="Dengar Ayat Lanjutan"
                    compact
                  />
                )}
              </div>

              {currentQuestion.explanation && (
                <p
                  dir={currentQuestion.mode === 'lengkapi_kata' ? 'rtl' : 'ltr'}
                  className={
                    currentQuestion.mode === 'lengkapi_kata'
                      ? `arabic-text ${arabicSizeClass} mt-2 rounded-2xl border border-[#E8DFC8] bg-[#FBF8F1] px-4 py-2.5 text-right text-[#141413]`
                      : 'mt-2 text-xs font-bold text-[#334155]'
                  }
                >
                  {currentQuestion.mode === 'lengkapi_kata' ? (
                    <QcfAyahText
                      surahNumber={currentQuestion.surahNumber}
                      ayahNumber={currentQuestion.ayahNumber}
                      fallbackText={currentQuestion.explanation}
                      tajweed={tajweedEnabled}
                    />
                  ) : (
                    currentQuestion.explanation
                  )}
                </p>
              )}

              {!lastRecord.isCorrect && !currentQuestion.explanation && (
                <p
                  dir={
                    currentQuestion.mode === 'tebak_surat' ||
                    currentQuestion.mode === 'tebak_arti'
                      ? 'ltr'
                      : 'rtl'
                  }
                  lang={
                    currentQuestion.mode === 'tebak_surat' ||
                    currentQuestion.mode === 'tebak_arti'
                      ? 'id'
                      : 'ar'
                  }
                  className={
                    currentQuestion.mode === 'tebak_surat' ||
                    currentQuestion.mode === 'tebak_arti'
                      ? 'mt-2 text-sm font-bold text-[#0F172A]'
                      : `arabic-text ${arabicSizeClass} mt-2 rounded-2xl border border-[#E8DFC8] bg-[#FBF8F1] px-4 py-2.5 text-right text-[#141413]`
                  }
                >
                  {currentQuestion.mode === 'tebak_surat' ? (
                    `QS. ${currentQuestion.surahName} ayat ${currentQuestion.ayahNumber}`
                  ) : currentQuestion.mode === 'tebak_arti' ? (
                    currentQuestion.correctAnswer
                  ) : currentQuestion.mode === 'sambung' ? (
                    <QcfAyahText
                      surahNumber={currentQuestion.surahNumber}
                      ayahNumber={currentQuestion.ayahNumber + 1}
                      fallbackText={currentQuestion.correctAnswer}
                      tajweed={tajweedEnabled}
                    />
                  ) : currentQuestion.mode === 'susun' ? (
                    <QcfAyahText
                      surahNumber={currentQuestion.surahNumber}
                      ayahNumber={currentQuestion.ayahNumber}
                      fallbackText={currentQuestion.correctAnswer}
                      tajweed={tajweedEnabled}
                    />
                  ) : (
                    <TajweedArabicText
                      text={currentQuestion.correctAnswer}
                      tajweed={tajweedEnabled}
                    />
                  )}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="clay-btn-primary px-6 py-2.5 text-sm"
                >
                  {currentIdx + 1 < questions.length
                    ? playStyle === 'family'
                      ? 'Giliran Berikutnya'
                      : 'Soal Berikutnya'
                    : playStyle === 'family'
                      ? 'Lihat Hasil Keluarga'
                      : 'Lihat Hasil'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (phase === 'result') {
    const score = records.filter((r) => r.isCorrect).length;
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    const starsEarned = computeStarsEarned(score, questions.length);
    const missed = records.filter((r) => !r.isCorrect);
    const familySummary =
      playStyle === 'family'
        ? summarizeFamilyResults(
            activeFamilyPlayers,
            records.map((r) => ({
              playerId: r.playerId,
              isCorrect: r.isCorrect,
              surahNumber: r.question.surahNumber,
            }))
          )
        : null;

    return (
      <div className="space-y-5">
        <section className="clay-card-warm p-6 text-center">
          {/* 3-Star Reward Bar */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-10 w-10 ${
                  s <= starsEarned
                    ? 'fill-[#F59E0B] text-[#F59E0B] drop-shadow-sm'
                    : 'text-[#E6CE9C]'
                }`}
              />
            ))}
          </div>

          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            {playStyle === 'family'
              ? 'Hasil Main Bersama Keluarga'
              : starsEarned >= 2
                ? 'Masya Allah, Hebat Sekali!'
                : 'Terus Semangat Murajaah!'}
          </h1>
          <p className="mt-1 text-sm font-bold text-[#475569]">
            {playStyle === 'family' && familySummary ? (
              <>
                Skor Kebersamaan Keluarga:{' '}
                <strong className="text-[#2563EB]">
                  {familySummary.totalCorrect} dari {familySummary.totalQuestions}{' '}
                  soal benar ({familySummary.accuracyPercent}%)
                </strong>
              </>
            ) : (
              <>
                Skor {activeMember.name}:{' '}
                <strong className="text-[#2563EB]">
                  {score} dari {questions.length} soal benar ({pct}%) • +{starsEarned}{' '}
                  Bintang!
                </strong>
              </>
            )}
          </p>

          {playStyle === 'family' && familySummary && (
            <div
              data-testid="family-result-board"
              className="mt-5 grid gap-3 text-left sm:grid-cols-2"
            >
              {familySummary.perPlayer.map((p) => {
                const pStars = computeStarsEarned(p.score, p.total);
                return (
                  <div
                    key={p.playerId}
                    className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-extrabold text-white"
                          style={{ backgroundColor: p.avatarColor }}
                        >
                          {p.playerName.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <div className="font-bold text-[#0F172A]">
                            {p.playerName}
                          </div>
                          <div className="text-xs font-semibold text-[#475569]">
                            {p.score} / {p.total} tepat • +{pStars} ⭐
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#DBEAFE] px-2.5 py-1 text-xs font-extrabold text-[#1842B4]">
                        {p.accuracyPercent}%
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F0F6FF]">
                      <div
                        className="h-full rounded-full bg-[#22C55E]"
                        style={{ width: `${p.accuracyPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {loggedToMutabaah ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-5 py-2.5 text-sm font-extrabold text-[#137336]">
                <CheckCircle2 className="h-4 w-4" />
                {playStyle === 'family'
                  ? "Tercatat ke Mutaba'ah semua pemain"
                  : "Tercatat ke Mutaba'ah hari ini"}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLogToMutabaah}
                className="clay-btn-cta px-5 py-2.5 text-sm"
              >
                {playStyle === 'family'
                  ? "Catat ke Mutaba'ah Semua Pemain"
                  : "Catat ke Mutaba'ah Hari Ini"}
              </button>
            )}

            <button
              type="button"
              onClick={startGame}
              className="clay-btn-primary px-5 py-2.5 text-sm"
            >
              Main Lagi
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-full border-2 border-[#DAE6FC] bg-white px-5 py-2.5 text-sm font-bold text-[#475569] hover:text-[#0F172A]"
            >
              Ubah Pengaturan
            </button>
          </div>
        </section>

        {missed.length > 0 && (
          <section className="clay-card p-5">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Ayat yang Perlu Diulang Bersama ({missed.length})
            </h2>
            <div className="mt-3 space-y-3">
              {missed.map((item, idx) => {
                const displayAyahNumber =
                  item.question.mode === 'sambung'
                    ? item.question.ayahNumber + 1
                    : item.question.ayahNumber;
                return (
                  <div
                    key={`miss_${idx}`}
                    className="rounded-2xl border-2 border-[#E8DFC8] bg-[#FBF8F1] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-[#8C583A]">
                        {item.question.mode === 'tebak_tahsin'
                          ? 'Tahsin & Tajwid'
                          : `QS. ${item.question.surahName}: ${displayAyahNumber}`}
                        {playStyle === 'family' && (
                          <span className="ml-2 font-semibold text-[#475569]">
                            (Giliran {item.playerName})
                          </span>
                        )}
                      </div>
                      {item.question.mode !== 'tebak_tahsin' && (
                        <AyahAudioButton
                          surahNumber={item.question.surahNumber}
                          ayahNumber={displayAyahNumber}
                          reciterId={reciterId}
                          label="Dengar Ayat"
                          compact
                        />
                      )}
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className={`arabic-text ${arabicSizeClass} mt-2 text-right text-[#141413]`}
                    >
                      {item.question.mode === 'tebak_tahsin' ? (
                        <TajweedArabicText
                          text={item.question.promptArabic}
                          tajweed={tajweedEnabled}
                        />
                      ) : (
                        <QcfAyahText
                          surahNumber={item.question.surahNumber}
                          ayahNumber={displayAyahNumber}
                          fallbackText={
                            item.question.mode === 'sambung'
                              ? item.question.correctAnswer
                              : item.question.explanation &&
                                  item.question.mode === 'lengkapi_kata'
                                ? item.question.explanation
                                : item.question.promptArabic
                          }
                          tajweed={tajweedEnabled}
                        />
                      )}
                    </p>
                    {item.question.mode === 'tebak_arti' && (
                      <p className="mt-1.5 text-xs font-bold text-[#1842B4]">
                        Arti: {item.question.correctAnswer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Setup phase
  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full bg-[#DCFCE7] px-3 py-0.5 text-xs font-extrabold text-[#137336]">
          7 GAME SERU • 4 MODE USIA • AUDIO & EFEK SUARA
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Game Murajaah Al-Qur'an
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-[#475569]">
          Kumpulkan bintang sendiri atau main bergiliran sekeluarga dengan 7 mode
          permainan interaktif bertampilan Mushaf Tajwid.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border-2 border-[#F5C2C2] bg-[#FEF2F2] px-4 py-3 text-sm font-bold text-[#DC2626]">
          {errorMsg}
        </div>
      )}

      {/* Play Style: Solo vs Bergiliran Sekeluarga */}
      <section className="clay-card p-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPlayStyle('solo')}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3.5 py-2.5 font-display text-sm font-bold transition-colors ${
              playStyle === 'solo'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'bg-[#F0F6FF] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <User className="h-4 w-4" />
            Main Sendiri ({activeMember.name})
          </button>
          <button
            type="button"
            onClick={() => setPlayStyle('family')}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3.5 py-2.5 font-display text-sm font-bold transition-colors ${
              playStyle === 'family'
                ? 'bg-[#EC4899] text-white shadow-xs'
                : 'bg-[#FCE7F3]/50 text-[#B81F64] hover:bg-[#FCE7F3]'
            }`}
          >
            <Users className="h-4 w-4" />
            Bergiliran Sekeluarga
          </button>
        </div>

        {playStyle === 'family' && (
          <div className="mt-4 space-y-3 border-t-2 border-[#DAE6FC] pt-4">
            <div>
              <span className="text-xs font-extrabold text-[#0F172A]">
                Pilih Pemain (minimal 2 anggota)
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {state.members.map((member) => {
                  const selected = selectedPlayerIds.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleFamilyPlayer(member.id)}
                      className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-colors ${
                        selected
                          ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1842B4]'
                          : 'border-[#DAE6FC] bg-white text-[#475569]'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {member.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span>{member.name}</span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={quickMemberName}
                onChange={(e) => setQuickMemberName(e.target.value)}
                placeholder="Nama anggota baru (mis. Ibu, Kakak)"
                className="min-w-[200px] flex-1 rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={handleQuickAddMember}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#2563EB] bg-white px-3 py-2 text-xs font-extrabold text-[#2563EB] hover:bg-[#DBEAFE]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Cepat
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4 Mode Usia (Hafizku Adaptive Age Tiers) */}
      <section className="clay-card p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-display text-sm font-bold text-[#0F172A]">
            Mode Usia ({activeMember.name})
          </span>
          <span className="text-[11px] font-bold text-[#475569]">
            Menyesuaikan jumlah pilihan & tingkat kesulitan
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AGE_MODES.map((am) => {
            const active = (activeMember.ageMode ?? 'penjelajah') === am.id;
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => setMemberAgeMode(am.id)}
                className={`rounded-2xl border-2 p-2.5 text-left transition-all ${
                  active
                    ? `${am.bg} ${am.border} ring-2 ring-[#0F172A]/20`
                    : 'border-[#DAE6FC] bg-[#F8FAFC] hover:bg-[#F0F6FF]'
                }`}
              >
                <div className={`font-display text-sm font-extrabold ${am.text}`}>
                  {am.label}
                </div>
                <div className="text-[11px] font-bold text-[#475569]">
                  {am.ageRange}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7 Game Modes Grid with Visual Illustrations */}
      <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {MODE_CARDS.map((card) => {
          const Icon = card.icon;
          const active = mode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setMode(card.id)}
              className={`flex flex-col overflow-hidden rounded-[24px] border-[3px] p-3.5 text-left transition-all ${
                active
                  ? 'border-[#2563EB] bg-[#DBEAFE]/55 shadow-[0_5px_0_#93C5FD]'
                  : 'border-[#DAE6FC] bg-white hover:border-[#93C5FD]'
              }`}
            >
              {/* Visual Game Preview Illustration */}
              <GameModeIllustration mode={card.id} />

              <div className="mt-3 flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-[#2563EB] text-white' : card.badgeColor
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="font-display text-base font-extrabold text-[#0F172A]">
                  {card.title}
                </div>
              </div>
              <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#475569]">
                {card.desc}
              </p>
            </button>
          );
        })}
      </section>

      {/* Scope, Qari & Question count */}
      <section className="clay-card space-y-4 p-5">
        {mode !== 'tebak_tahsin' && (
          <div>
            <span className="block font-display text-base font-bold text-[#0F172A]">
              Pilih Cakupan Hafalan
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { id: 'juz30' as const, label: 'Juz 30 (Siap Offline)' },
                { id: 'juz' as const, label: 'Pilih Juz (1–30)' },
                { id: 'surah' as const, label: 'Pilih Surat' },
                ...(ulangSurahNumbers.length > 0
                  ? [
                      {
                        id: 'ulang' as const,
                        label: `Surat Perlu Ulang (${ulangSurahNumbers.length})`,
                      },
                    ]
                  : []),
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScopeType(item.id)}
                  className={`rounded-full px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
                    scopeType === item.id
                      ? 'bg-[#2563EB] text-white'
                      : 'border-2 border-[#DAE6FC] bg-[#F0F6FF] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode !== 'tebak_tahsin' && scopeType === 'juz' && (
          <div>
            <label
              htmlFor="game-juz-select"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Pilih Juz (Juz hari ini: Juz {currentJuz})
            </label>
            <select
              id="game-juz-select"
              value={selectedJuz}
              onChange={(e) => setSelectedJuz(Number(e.target.value))}
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  Juz {j} {j === 30 ? '(Offline siap pakai)' : '(Online + cache)'}
                </option>
              ))}
            </select>
          </div>
        )}

        {mode !== 'tebak_tahsin' && scopeType === 'surah' && (
          <div>
            <label
              htmlFor="game-surah-select"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Pilih Surat (1–114)
            </label>
            <select
              id="game-surah-select"
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              {SURAH_META.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. {s.nameLatin} ({s.ayahCount} ayat)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="game-reciter-select"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]"
            >
              <Volume2 className="h-4 w-4 text-[#2563EB]" />
              Pilih Qari Murottal
            </label>
            <select
              id="game-reciter-select"
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value as ReciterId)}
              className="w-full rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.styleNote}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-sm font-extrabold text-[#0F172A]">
              {playStyle === 'family' ? 'Soal per Pemain' : 'Jumlah Soal'}
            </span>
            <div className="mt-1.5 flex gap-2">
              {(playStyle === 'family' ? [2, 3, 5] : [5, 10, 15]).map((n) => {
                const active =
                  playStyle === 'family'
                    ? questionsPerPlayer === n
                    : questionCount === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() =>
                      playStyle === 'family'
                        ? setQuestionsPerPlayer(n)
                        : setQuestionCount(n)
                    }
                    className={`flex-1 rounded-full px-3 py-2.5 text-xs font-extrabold sm:text-sm ${
                      active
                        ? 'bg-[#FFA200] text-[#2B1A00]'
                        : 'border-2 border-[#DAE6FC] bg-[#F0F6FF] text-[#475569]'
                    }`}
                  >
                    {n} {playStyle === 'family' ? '/orang' : 'Soal'}
                  </button>
                );
              })}
            </div>
            {playStyle === 'family' && (
              <p className="mt-1 text-xs font-semibold text-[#475569]">
                Total{' '}
                {Math.max(0, selectedPlayerIds.length) * questionsPerPlayer}{' '}
                soal bergiliran untuk {selectedPlayerIds.length} pemain.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="clay-btn-cta flex w-full items-center justify-center gap-2 px-5 py-3.5 text-base"
        >
          <Gamepad2 className="h-5 w-5" />
          Mulai Latihan
        </button>
      </section>

      {/* Recent history */}
      {activeMember.gameHistory.length > 0 && (
        <section className="clay-card p-5">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Riwayat Latihan Terakhir ({activeMember.name})
          </h2>
          <div className="mt-3 space-y-2">
            {activeMember.gameHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl bg-[#F0F6FF] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F172A]">
                    {item.scopeLabel}
                  </span>
                  <span className="ml-2 text-xs font-semibold text-[#475569]">
                    Hari ke-{item.ramadanDay}
                  </span>
                </div>
                <span className="font-extrabold text-[#2563EB]">
                  {item.score}/{item.total}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
