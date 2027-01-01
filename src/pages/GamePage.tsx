import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Gamepad2,
  Loader2,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  User,
  Users,
  Volume2,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { AyahAudioButton } from '../components/AyahAudioButton';
import { useApp } from '../context/AppContext';
import { SURAH_META, getSurahMeta, getSurahsByJuz } from '../data/surah-meta';
import { RECITERS } from '../lib/audio-service';
import {
  buildTurnSchedule,
  summarizeFamilyResults,
  type TurnPlayer,
} from '../lib/family-turn';
import { checkAnswer, generateQuestions } from '../lib/game-engine';
import { fetchSurahsForScope } from '../lib/quran-service';
import { getCurrentJuzForMember } from '../lib/ramadan-math';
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
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'sambung',
    title: 'Sambung Ayat',
    desc: 'Lihat atau dengar ayat pancingan, lalu pilih ayat lanjutan yang tepat.',
    icon: Sparkles,
  },
  {
    id: 'susun',
    title: 'Susun Potongan Ayat',
    desc: 'Ketuk potongan kata acak untuk menyusun ayat dengan urutan benar.',
    icon: Puzzle,
  },
  {
    id: 'tebak_surat',
    title: 'Tebak Surat',
    desc: 'Baca atau dengar potongan ayat dan tebak nama surat asalnya.',
    icon: Search,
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

  // Keep selectedPlayerIds synced with existing/newly added family members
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
      avatarColor:
        AVATAR_PALETTE[state.members.length % AVATAR_PALETTE.length],
      khatamTarget: 1,
    });
    setQuickMemberName('');
    setErrorMsg(null);
  };

  const resolveScope = (): { surahNumbers: number[]; label: string } => {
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
    const { surahs, offlineFallbackUsed, failedNumbers } =
      await fetchSurahsForScope(surahNumbers);

    if (surahs.length === 0) {
      setErrorMsg(
        `Tidak dapat memuat ayat untuk ${label} saat sedang offline. Coba pilih "Juz 30 (Siap Offline)" agar bisa langsung berlatih tanpa internet.`
      );
      setPhase('setup');
      return;
    }

    if (offlineFallbackUsed && failedNumbers.length > 0) {
      setOfflineNote(
        `Sebagian surat (${failedNumbers.length} surat) tidak terjangkau karena offline. Latihan tetap berjalan dengan surat yang tersedia.`
      );
    }

    const generated = generateQuestions({
      mode,
      surahs,
      count: targetTotalQuestions,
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

  const handleSelectOption = (optionLabel: string) => {
    if (!currentQuestion || answeredCurrent) return;
    const isCorrect = checkAnswer(currentQuestion, optionLabel);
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
  };

  const handleSubmitSusun = () => {
    if (!currentQuestion || !currentQuestion.chunks || answeredCurrent) return;
    const answerChunks = assembledIndices.map((idx) => currentQuestion.chunks![idx]);
    const isCorrect = checkAnswer(currentQuestion, answerChunks);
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
  };

  const handleNext = () => {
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
        ramadanDay: state.ramadanDay,
        missedSurahNumbers,
      });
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
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[#DCE4DC] bg-white p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#145346]" />
        <p className="mt-3 font-medium text-[#132520]">
          Menyiapkan ayat mushaf terverifikasi...
        </p>
        <p className="mt-1 text-xs text-[#526860]">
          Surat yang sudah dibuka akan tersimpan otomatis agar bisa dimainkan offline.
        </p>
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="mt-5 rounded-xl border border-[#DCE4DC] px-4 py-2 text-xs font-semibold text-[#526860] hover:bg-[#F6F8F5] hover:text-[#132520]"
        >
          Batal
        </button>
      </div>
    );
  }

  // Handover screen for Family Pass-and-Play Mode
  if (phase === 'handover' && currentQuestion) {
    return (
      <section className="rounded-3xl border border-[#DCE4DC] bg-white p-7 text-center shadow-sm">
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white shadow-sm"
          style={{ backgroundColor: currentTurnPlayer.avatarColor }}
        >
          {currentTurnPlayer.name.slice(0, 2).toUpperCase()}
        </div>

        <p className="mt-4 text-xs font-semibold text-[#526860]">
          Soal {currentIdx + 1} dari {questions.length}
        </p>
        <h1 className="mt-1 font-editorial text-2xl font-bold text-[#132520]">
          Giliran {currentTurnPlayer.name}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[#526860]">
          Serahkan perangkat ke <strong>{currentTurnPlayer.name}</strong>, lalu
          ketuk tombol di bawah agar ayat tidak terlihat sebelum gilirannya.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setPhase('play')}
            className="rounded-xl bg-[#145346] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0F4036]"
          >
            Siap, Buka Soal!
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="rounded-xl border border-[#DCE4DC] px-4 py-3 text-sm font-medium text-[#526860] hover:bg-[#F6F8F5]"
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

    return (
      <div className="space-y-4">
        {offlineNote && (
          <div className="flex items-center gap-2 rounded-xl border border-[#B8862B]/30 bg-[#FBF4E4] px-3.5 py-2.5 text-xs text-[#8A6118]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>{offlineNote}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="text-xs font-medium text-[#526860] hover:text-[#132520]"
          >
            Kembali ke pengaturan
          </button>

          <div className="flex items-center gap-2.5">
            {playStyle === 'family' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4DC] bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[#132520]">
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: currentTurnPlayer.avatarColor }}
                >
                  {currentTurnPlayer.name.slice(0, 2).toUpperCase()}
                </span>
                Giliran {currentTurnPlayer.name}
              </span>
            )}
            <span className="font-semibold text-[#145346]">
              Soal {currentIdx + 1} / {questions.length}
            </span>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCE4DC]">
          <div
            className="h-full rounded-full bg-[#145346] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#526860]">
              {currentQuestion.promptHint}
            </p>
            <AyahAudioButton
              surahNumber={currentQuestion.surahNumber}
              ayahNumber={currentQuestion.ayahNumber}
              reciterId={reciterId}
              label={
                currentQuestion.mode === 'susun'
                  ? 'Dengar Murottal (Bantuan)'
                  : 'Putar Murottal Ayat'
              }
            />
          </div>

          {currentQuestion.mode !== 'susun' && (
            <div
              dir="rtl"
              lang="ar"
              data-testid="game-prompt-arabic"
              className={`arabic-text ${arabicSizeClass} mt-4 rounded-2xl border border-[#DCE4DC] bg-[#F6F8F5] px-5 py-6 text-right text-[#132520]`}
            >
              {currentQuestion.promptArabic}
            </div>
          )}

          {/* Mode: Sambung Ayat & Tebak Surat */}
          {currentQuestion.mode !== 'susun' && currentQuestion.options && (
            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt.label;
                const isCorrectOpt = opt.label === currentQuestion.correctAnswer;

                let styleClass =
                  'border-[#DCE4DC] bg-white hover:border-[#145346] hover:bg-[#F6F8F5]';
                if (answeredCurrent) {
                  if (isCorrectOpt) {
                    styleClass =
                      'border-[#1B7A56] bg-[#EDF7F2] text-[#145346] ring-1 ring-[#1B7A56]';
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass =
                      'border-[#B84233] bg-[#FDF2F0] text-[#B84233]';
                  } else {
                    styleClass = 'border-[#DCE4DC] bg-white opacity-60';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid="game-option-btn"
                    disabled={answeredCurrent}
                    onClick={() => handleSelectOption(opt.label)}
                    dir={opt.isArabic ? 'rtl' : 'ltr'}
                    lang={opt.isArabic ? 'ar' : 'id'}
                    className={`w-full rounded-xl border px-4 py-3.5 transition-colors ${styleClass} ${
                      opt.isArabic
                        ? `arabic-text ${arabicSizeClass} text-right`
                        : 'text-left text-sm font-semibold'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Mode: Susun Potongan Ayat */}
          {currentQuestion.mode === 'susun' && currentQuestion.chunks && (
            <div className="mt-5 space-y-4">
              <div
                dir="rtl"
                lang="ar"
                data-testid="game-prompt-arabic"
                className="min-h-[88px] rounded-2xl border-2 border-dashed border-[#145346]/35 bg-[#F6F8F5] p-4"
              >
                {assembledIndices.length === 0 ? (
                  <p
                    dir="ltr"
                    className="py-3 text-center text-xs text-[#526860]"
                  >
                    Ketuk potongan ayat di bawah secara berurutan dari kanan ke kiri
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {assembledIndices.map((chunkIdx, pos) => (
                      <button
                        key={`placed_${pos}_${chunkIdx}`}
                        type="button"
                        disabled={answeredCurrent}
                        onClick={() =>
                          setAssembledIndices((prev) =>
                            prev.filter((_, i) => i !== pos)
                          )
                        }
                        className={`arabic-text ${arabicSizeClass} rounded-xl border border-[#145346] bg-white px-3 py-1.5 text-[#132520]`}
                      >
                        {currentQuestion.chunks![chunkIdx]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div dir="rtl" lang="ar" className="flex flex-wrap gap-2">
                {currentQuestion.chunks.map((chunk, idx) => {
                  const used = assembledIndices.includes(idx);
                  return (
                    <button
                      key={`pool_${idx}`}
                      type="button"
                      disabled={used || answeredCurrent}
                      onClick={() =>
                        setAssembledIndices((prev) => [...prev, idx])
                      }
                      className={`arabic-text ${arabicSizeClass} rounded-xl border px-3.5 py-2 transition-colors ${
                        used
                          ? 'border-transparent bg-[#EDF3EE] text-transparent'
                          : 'border-[#DCE4DC] bg-white text-[#132520] hover:border-[#145346]'
                      }`}
                    >
                      {chunk}
                    </button>
                  );
                })}
              </div>

              {!answeredCurrent && (
                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAssembledIndices([])}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE4DC] px-3.5 py-2.5 text-xs font-semibold text-[#526860] hover:bg-[#F6F8F5]"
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
                    className="rounded-xl bg-[#145346] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036] disabled:opacity-45"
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
              className={`mt-5 rounded-xl border p-4 ${
                lastRecord.isCorrect
                  ? 'border-[#1B7A56]/30 bg-[#EDF7F2] text-[#145346]'
                  : 'border-[#B84233]/30 bg-[#FDF2F0] text-[#B84233]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {lastRecord.isCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      <span>
                        Masya Allah, tepat
                        {playStyle === 'family'
                          ? `, ${currentTurnPlayer.name}!`
                          : '!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5" />
                      <span>Belum tepat — mari murajaah ayat benarnya:</span>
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

              {!lastRecord.isCorrect && (
                <p
                  dir={currentQuestion.mode === 'tebak_surat' ? 'ltr' : 'rtl'}
                  lang={currentQuestion.mode === 'tebak_surat' ? 'id' : 'ar'}
                  className={
                    currentQuestion.mode === 'tebak_surat'
                      ? 'mt-2 text-sm font-semibold text-[#132520]'
                      : `arabic-text ${arabicSizeClass} mt-2 rounded-lg bg-white/80 px-3 py-2 text-right text-[#132520]`
                  }
                >
                  {currentQuestion.mode === 'tebak_surat'
                    ? `QS. ${currentQuestion.surahName} ayat ${currentQuestion.ayahNumber}`
                    : currentQuestion.correctAnswer}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl bg-[#145346] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036]"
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
        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF3EE] text-[#145346]">
            {playStyle === 'family' ? (
              <Users className="h-7 w-7" />
            ) : (
              <Gamepad2 className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-3 font-editorial text-2xl font-bold text-[#132520]">
            {playStyle === 'family'
              ? 'Hasil Main Bersama Keluarga'
              : 'Alhamdulillah, Latihan Selesai'}
          </h1>
          <p className="mt-1 text-sm text-[#526860]">
            {playStyle === 'family' && familySummary ? (
              <>
                Skor Kebersamaan Keluarga:{' '}
                <strong className="text-[#145346]">
                  {familySummary.totalCorrect} dari {familySummary.totalQuestions}{' '}
                  soal benar ({familySummary.accuracyPercent}%)
                </strong>
              </>
            ) : (
              <>
                Skor {activeMember.name}:{' '}
                <strong className="text-[#145346]">
                  {score} dari {questions.length} soal benar ({pct}%)
                </strong>
              </>
            )}
          </p>

          {playStyle === 'family' && familySummary && (
            <div
              data-testid="family-result-board"
              className="mt-5 grid gap-3 text-left sm:grid-cols-2"
            >
              {familySummary.perPlayer.map((p) => (
                <div
                  key={p.playerId}
                  className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: p.avatarColor }}
                      >
                        {p.playerName.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="font-semibold text-[#132520]">
                          {p.playerName}
                        </div>
                        <div className="text-xs text-[#526860]">
                          {p.score} / {p.total} soal tepat
                        </div>
                      </div>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#145346]">
                      {p.accuracyPercent}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#1B7A56]"
                      style={{ width: `${p.accuracyPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {loggedToMutabaah ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDF7F2] px-4 py-2.5 text-sm font-semibold text-[#145346]">
                <CheckCircle2 className="h-4 w-4" />
                {playStyle === 'family'
                  ? "Tercatat ke Mutaba'ah semua pemain"
                  : "Tercatat ke Mutaba'ah hari ini"}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleLogToMutabaah}
                className="rounded-xl bg-[#145346] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036]"
              >
                {playStyle === 'family'
                  ? "Catat ke Mutaba'ah Semua Pemain"
                  : "Catat ke Mutaba'ah Hari Ini"}
              </button>
            )}

            <button
              type="button"
              onClick={startGame}
              className="rounded-xl border border-[#145346] bg-white px-4 py-2.5 text-sm font-semibold text-[#145346] hover:bg-[#EDF3EE]"
            >
              Main Lagi
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-4 py-2.5 text-sm font-medium text-[#526860] hover:text-[#132520]"
            >
              Ubah Pengaturan
            </button>
          </div>
        </section>

        {missed.length > 0 && (
          <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
            <h2 className="font-editorial text-lg font-semibold text-[#132520]">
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
                    className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold text-[#B84233]">
                        QS. {item.question.surahName}: {displayAyahNumber}
                        {playStyle === 'family' && (
                          <span className="ml-2 font-normal text-[#526860]">
                            (Giliran {item.playerName})
                          </span>
                        )}
                      </div>
                      <AyahAudioButton
                        surahNumber={item.question.surahNumber}
                        ayahNumber={displayAyahNumber}
                        reciterId={reciterId}
                        label="Dengar Ayat"
                        compact
                      />
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className={`arabic-text ${arabicSizeClass} mt-2 text-right text-[#132520]`}
                    >
                      {item.question.mode === 'sambung'
                        ? item.question.correctAnswer
                        : item.question.promptArabic}
                    </p>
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
        <h1 className="font-editorial text-2xl font-bold text-[#132520]">
          Game Murajaah Al-Qur'an
        </h1>
        <p className="mt-1 text-sm text-[#526860]">
          Kuatkan hafalan sendiri atau main bergiliran sekeluarga, lengkap dengan
          audio murottal per ayat.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-[#B84233]/30 bg-[#FDF2F0] px-4 py-3 text-sm text-[#B84233]">
          {errorMsg}
        </div>
      )}

      {/* Play Style: Solo vs Bergiliran Sekeluarga */}
      <section className="rounded-2xl border border-[#DCE4DC] bg-white p-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPlayStyle('solo')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              playStyle === 'solo'
                ? 'bg-[#145346] text-white'
                : 'bg-[#F6F8F5] text-[#526860] hover:text-[#132520]'
            }`}
          >
            <User className="h-4 w-4" />
            Main Sendiri ({activeMember.name})
          </button>
          <button
            type="button"
            onClick={() => setPlayStyle('family')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              playStyle === 'family'
                ? 'bg-[#145346] text-white'
                : 'bg-[#F6F8F5] text-[#526860] hover:text-[#132520]'
            }`}
          >
            <Users className="h-4 w-4" />
            Bergiliran Sekeluarga
          </button>
        </div>

        {playStyle === 'family' && (
          <div className="mt-4 space-y-3 border-t border-[#DCE4DC] pt-4">
            <div>
              <span className="text-xs font-semibold text-[#132520]">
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
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-[#145346] bg-[#EDF3EE] text-[#145346]'
                          : 'border-[#DCE4DC] bg-white text-[#526860]'
                      }`}
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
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
                className="min-w-[200px] flex-1 rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2 text-xs text-[#132520] outline-none focus:border-[#145346]"
              />
              <button
                type="button"
                onClick={handleQuickAddMember}
                className="inline-flex items-center gap-1 rounded-xl border border-[#145346] bg-white px-3 py-2 text-xs font-semibold text-[#145346] hover:bg-[#EDF3EE]"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Cepat
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Mode Selection */}
      <section className="grid gap-3 sm:grid-cols-3">
        {MODE_CARDS.map((card) => {
          const Icon = card.icon;
          const active = mode === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setMode(card.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? 'border-[#145346] bg-[#EDF3EE] ring-1 ring-[#145346]'
                  : 'border-[#DCE4DC] bg-white hover:border-[#145346]/40'
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-[#145346] text-white'
                    : 'bg-[#F6F8F5] text-[#145346]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 font-semibold text-[#132520]">
                {card.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#526860]">
                {card.desc}
              </p>
            </button>
          );
        })}
      </section>

      {/* Scope, Qari & Question count */}
      <section className="space-y-4 rounded-2xl border border-[#DCE4DC] bg-white p-5">
        <div>
          <span className="block text-sm font-semibold text-[#132520]">
            Pilih Cakupan Hafalan
          </span>
          <div className="mt-2.5 flex flex-wrap gap-2">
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
                className={`rounded-xl px-3.5 py-2 text-sm font-medium ${
                  scopeType === item.id
                    ? 'bg-[#145346] text-white'
                    : 'border border-[#DCE4DC] bg-[#F6F8F5] text-[#526860] hover:text-[#132520]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {scopeType === 'juz' && (
          <div>
            <label
              htmlFor="game-juz-select"
              className="mb-1 block text-xs font-medium text-[#526860]"
            >
              Pilih Juz (Juz hari ini: Juz {currentJuz})
            </label>
            <select
              id="game-juz-select"
              value={selectedJuz}
              onChange={(e) => setSelectedJuz(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
                <option key={j} value={j}>
                  Juz {j} {j === 30 ? '(Offline siap pakai)' : '(Online + cache)'}
                </option>
              ))}
            </select>
          </div>
        )}

        {scopeType === 'surah' && (
          <div>
            <label
              htmlFor="game-surah-select"
              className="mb-1 block text-xs font-medium text-[#526860]"
            >
              Pilih Surat (1–114)
            </label>
            <select
              id="game-surah-select"
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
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
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#132520]"
            >
              <Volume2 className="h-4 w-4 text-[#145346]" />
              Pilih Qari Murottal
            </label>
            <select
              id="game-reciter-select"
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value as ReciterId)}
              className="w-full rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] px-3 py-2.5 text-sm text-[#132520] outline-none focus:border-[#145346]"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.styleNote}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#132520]">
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
                    className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      active
                        ? 'bg-[#B8862B] text-white'
                        : 'border border-[#DCE4DC] bg-[#F6F8F5] text-[#526860]'
                    }`}
                  >
                    {n} {playStyle === 'family' ? '/orang' : 'Soal'}
                  </button>
                );
              })}
            </div>
            {playStyle === 'family' && (
              <p className="mt-1 text-xs text-[#526860]">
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
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#145346] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0F4036]"
        >
          <Gamepad2 className="h-4.5 w-4.5" />
          Mulai Latihan
        </button>
      </section>

      {/* Recent history */}
      {activeMember.gameHistory.length > 0 && (
        <section className="rounded-2xl border border-[#DCE4DC] bg-white p-5">
          <h2 className="font-editorial text-base font-semibold text-[#132520]">
            Riwayat Latihan Terakhir ({activeMember.name})
          </h2>
          <div className="mt-3 space-y-2">
            {activeMember.gameHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-[#F6F8F5] px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#132520]">
                    {item.scopeLabel}
                  </span>
                  <span className="ml-2 text-xs text-[#526860]">
                    Hari ke-{item.ramadanDay}
                  </span>
                </div>
                <span className="font-semibold text-[#145346]">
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
