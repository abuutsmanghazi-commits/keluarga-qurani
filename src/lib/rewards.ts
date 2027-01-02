import type { AgeMode, FamilyMember } from '../types/app';
import { calculateMemberStreak, getTotalPagesRead } from './ramadan-math';

export interface AgeModeConfig {
  id: AgeMode;
  label: string;
  ageRange: string;
  description: string;
  optionCount: number;
  blankOptionCount: number;
  bg: string;
  border: string;
  text: string;
  badgeBg: string;
}

export const AGE_MODES: AgeModeConfig[] = [
  {
    id: 'bintang_kecil',
    label: 'Bintang Kecil',
    ageRange: '2–5 thn',
    description: 'Pilihan lebih sedikit & santai bersama Ayah/Bunda',
    optionCount: 3,
    blankOptionCount: 4,
    bg: 'bg-[#FEF4C7]',
    border: 'border-[#F59E0B]',
    text: 'text-[#B45309]',
    badgeBg: 'bg-[#F59E0B] text-white',
  },
  {
    id: 'penjelajah',
    label: 'Penjelajah',
    ageRange: '6–8 thn',
    description: 'Tantangan seru 4 pilihan untuk mulai mandiri',
    optionCount: 4,
    blankOptionCount: 6,
    bg: 'bg-[#DBEAFE]',
    border: 'border-[#2563EB]',
    text: 'text-[#1842B4]',
    badgeBg: 'bg-[#2563EB] text-white',
  },
  {
    id: 'hafiz_muda',
    label: 'Hafiz Muda',
    ageRange: '9–12 thn',
    description: 'Fokus menguatkan murajaah surat & arti ayat',
    optionCount: 4,
    blankOptionCount: 6,
    bg: 'bg-[#DCFCE7]',
    border: 'border-[#22C55E]',
    text: 'text-[#137336]',
    badgeBg: 'bg-[#22C55E] text-white',
  },
  {
    id: 'mutqin',
    label: 'Mutqin',
    ageRange: '12+ thn / Dewasa',
    description: 'Tantangan penuh untuk hafalan kokoh & tajwid',
    optionCount: 4,
    blankOptionCount: 8,
    bg: 'bg-[#FCE7F3]',
    border: 'border-[#EC4899]',
    text: 'text-[#B81F64]',
    badgeBg: 'bg-[#EC4899] text-white',
  },
];

export function getAgeModeConfig(mode: AgeMode | undefined): AgeModeConfig {
  return AGE_MODES.find((m) => m.id === mode) ?? AGE_MODES[1];
}

export function computeStarsEarned(score: number, total: number): number {
  if (total <= 0) return 0;
  const pct = (score / total) * 100;
  if (pct >= 85) return 3;
  if (pct >= 60) return 2;
  if (score > 0) return 1;
  return 0;
}

export interface StickerBadge {
  id: string;
  title: string;
  emoji: string;
  description: string;
  unlocked: boolean;
}

export function getUnlockedStickers(member: FamilyMember): StickerBadge[] {
  const stars = member.stars ?? 0;
  const gamesPlayed = member.gameHistory.length;
  const learnedLetters = (member.learnedHijaiyah ?? []).length;
  const pages = getTotalPagesRead(member);

  return [
    {
      id: 'bintang-pertama',
      title: 'Bintang Pertama',
      emoji: '⭐',
      description: 'Selesaikan minimal 1 sesi game murajaah',
      unlocked: gamesPlayed >= 1 || stars >= 1,
    },
    {
      id: 'sahabat-hijaiyah',
      title: 'Sahabat Hijaiyah',
      emoji: '🔤',
      description: 'Pelajari minimal 5 huruf Hijaiyah',
      unlocked: learnedLetters >= 5,
    },
    {
      id: 'anak-beradab',
      title: 'Penjaga Adab',
      emoji: '📖',
      description: 'Tuntaskan Kuis Adab terhadap Al-Qur’an',
      unlocked: Boolean(member.adabCompleted),
    },
    {
      id: 'rajin-tilawah',
      title: 'Rajin Tilawah',
      emoji: '🌙',
      description: 'Catat minimal 10 halaman tilawah Ramadan',
      unlocked: pages >= 10,
    },
    {
      id: 'juara-bintang',
      title: 'Kolektor Bintang',
      emoji: '🏆',
      description: 'Kumpulkan minimal 10 bintang murajaah',
      unlocked: stars >= 10,
    },
  ];
}

export type FluencyLevel = 'belum_lancar' | 'lancar' | 'mutqin';

export interface RaporHafalan {
  memberName: string;
  level: FluencyLevel;
  levelLabel: string;
  averageAccuracy: number;
  totalSessions: number;
  totalStars: number;
  totalPages: number;
  streakDays: number;
  learnedHijaiyahCount: number;
  guidance: string;
  ulangSurahs: string[];
}

export function buildRaporHafalan(
  member: FamilyMember,
  ramadanDay: number
): RaporHafalan {
  const totalSessions = member.gameHistory.length;
  const totalQuestions = member.gameHistory.reduce((s, g) => s + g.total, 0);
  const totalCorrect = member.gameHistory.reduce((s, g) => s + g.score, 0);
  const averageAccuracy =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  let level: FluencyLevel = 'belum_lancar';
  if (averageAccuracy >= 85 && totalSessions > 0) {
    level = 'mutqin';
  } else if (averageAccuracy >= 60 && totalSessions > 0) {
    level = 'lancar';
  }

  const levelLabel =
    level === 'mutqin'
      ? 'Mutqin'
      : level === 'lancar'
        ? 'Lancar'
        : 'Belum Lancar';

  const ulangSurahs = Array.from(
    new Set(
      member.murajaahLogs
        .filter((l) => l.quality === 'ulang')
        .map((l) => l.surahName)
    )
  );

  const guidance =
    level === 'mutqin'
      ? `Masya Allah! Hafalan ${member.name} sudah sangat kuat. Pertahankan murajaah rutin dan coba naikkan tantangan ke mode Usia lebih tinggi atau Tebak Arti.`
      : level === 'lancar'
        ? `Alhamdulillah, ${member.name} sudah lancar! Ulangi surat yang masih ragu dengan fitur audio murottal 5–10 menit setiap selesai shalat.`
        : `Terus semangat mendampingi ${member.name}! Mulai dari surat pendek Juz 30 bersama audio murottal dan berikan pujian untuk setiap bintang yang diraih.`;

  return {
    memberName: member.name,
    level,
    levelLabel,
    averageAccuracy,
    totalSessions,
    totalStars: member.stars ?? 0,
    totalPages: getTotalPagesRead(member),
    streakDays: calculateMemberStreak(member.mutabaahByDay, ramadanDay),
    learnedHijaiyahCount: (member.learnedHijaiyah ?? []).length,
    guidance,
    ulangSurahs,
  };
}

export function buildWhatsAppRaporUrl(rapor: RaporHafalan, ramadanDay: number): string {
  const lines = [
    `🌙 *Rapor Hafalan — Keluarga Qur'ani*`,
    `Nama: *${rapor.memberName}*`,
    `Ramadan Hari ke-${ramadanDay}`,
    `Status Kelancaran: *${rapor.levelLabel}* (${rapor.averageAccuracy}%)`,
    `⭐ Bintang: ${rapor.totalStars} | 📖 Tilawah: ${rapor.totalPages} hal | 🔥 Streak: ${rapor.streakDays} hari`,
    `🔤 Hijaiyah dipelajari: ${rapor.learnedHijaiyahCount}/29 huruf`,
    rapor.ulangSurahs.length > 0
      ? `📌 Fokus murajaah: ${rapor.ulangSurahs.slice(0, 5).join(', ')}`
      : `✅ Tidak ada surat tertunda di daftar ulang`,
    ``,
    `💡 Saran: ${rapor.guidance}`,
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface RaporKhatam {
  memberName: string;
  modeLabel: string;
  periodLabel: string;
  targetTimes: number;
  totalTargetPages: number;
  completedPagesCount: number;
  remainingPages: number;
  completedJuz: number;
  percentComplete: number;
  pagesPerDayRequired: number;
  pagesPerPrayerRequired: number;
  streakDays: number;
  statusLabel: 'Tuntas Khatam' | 'On Track' | 'Ayo Kejar Target';
  guidance: string;
}

export function buildRaporKhatam(params: {
  memberName: string;
  modeLabel: string;
  periodLabel: string;
  targetTimes: number;
  totalDays: number;
  currentDayInPeriod: number;
  completedPagesCount: number;
  streakDays: number;
}): RaporKhatam {
  const safeTargetTimes = Math.max(1, params.targetTimes);
  const totalTargetPages = 604 * safeTargetTimes;
  const completed = Math.max(0, params.completedPagesCount);
  const remainingPages = Math.max(0, totalTargetPages - completed);
  const completedJuz = Math.floor(completed / 20);
  const percentComplete = Math.min(
    100,
    Math.round((completed / totalTargetPages) * 100)
  );
  const safeDays = Math.max(1, params.totalDays);
  const pagesPerDayRequired = Math.ceil(totalTargetPages / safeDays);
  const pagesPerPrayerRequired = Math.max(
    1,
    Math.ceil(pagesPerDayRequired / 5)
  );

  const expectedByToday = Math.min(
    totalTargetPages,
    Math.max(1, params.currentDayInPeriod) * pagesPerDayRequired
  );

  let statusLabel: RaporKhatam['statusLabel'] = 'Ayo Kejar Target';
  if (completed >= totalTargetPages) {
    statusLabel = 'Tuntas Khatam';
  } else if (completed >= Math.floor(expectedByToday * 0.75)) {
    statusLabel = 'On Track';
  }

  const guidance =
    statusLabel === 'Tuntas Khatam'
      ? `Alhamdulillah! ${params.memberName} telah menuntaskan target khatam ${params.periodLabel}. Semoga berkah dan istiqamah!`
      : statusLabel === 'On Track'
        ? `Masya Allah, tilawah ${params.memberName} berjalan sesuai jadwal! Pertahankan ${pagesPerPrayerRequired} halaman setiap selesai shalat fardhu.`
        : `Masih ada ${remainingPages} halaman menuju khatam. Yuk sempatkan ${pagesPerPrayerRequired}–${pagesPerPrayerRequired + 1} halaman setiap selesai shalat agar target ${params.periodLabel} tercapai!`;

  return {
    memberName: params.memberName,
    modeLabel: params.modeLabel,
    periodLabel: params.periodLabel,
    targetTimes: safeTargetTimes,
    totalTargetPages,
    completedPagesCount: completed,
    remainingPages,
    completedJuz,
    percentComplete,
    pagesPerDayRequired,
    pagesPerPrayerRequired,
    streakDays: params.streakDays,
    statusLabel,
    guidance,
  };
}

export function buildWhatsAppKhatamRaporUrl(rapor: RaporKhatam): string {
  const lines = [
    `📖 *Rapor Khatam Al-Qur'an — Keluarga Qur'ani*`,
    `Nama: *${rapor.memberName}*`,
    `Mode: ${rapor.modeLabel}`,
    `Periode: *${rapor.periodLabel}*`,
    `Target: ${rapor.targetTimes}x Khatam (${rapor.pagesPerDayRequired} hal/hari • ${rapor.pagesPerPrayerRequired} hal/shalat)`,
    `Progres: *${rapor.completedPagesCount} / ${rapor.totalTargetPages} halaman* (${rapor.percentComplete}% • ${rapor.completedJuz} Juz)`,
    `Sisa: ${rapor.remainingPages} halaman | 🔥 Streak: ${rapor.streakDays} hari`,
    `Status: *${rapor.statusLabel}*`,
    ``,
    `💡 ${rapor.guidance}`,
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}
