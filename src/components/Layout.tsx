import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookHeart,
  BookOpen,
  ChevronDown,
  Clock,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Lock,
  Moon,
  Sparkles,
  Star,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ArabicFontSize, NavTab } from '../types/app';
import { BackupModal } from './BackupModal';
import { FamilySwitcherModal } from './FamilySwitcherModal';
import { HowItWorksModal } from './HowItWorksModal';
import { ParentControlModal } from './ParentControlModal';

export const TAB_LABELS: Record<NavTab, string> = {
  beranda: 'Beranda',
  khatam: "Target Khatam Al-Qur'an",
  mushaf: 'Baca Mushaf',
  hafalan: 'Hafalan Quran',
  game: 'Game Murojaah',
  belajar: 'Belajar Hijaiyah & Adab',
  doa: 'Doa & Dzikir',
  ramadhan: 'Ramadhan Q',
};

interface LayoutProps {
  activeTab: NavTab;
  previousTab?: NavTab | null;
  onSelectTab: (tab: NavTab) => void;
  onGoBack?: () => void;
  children: React.ReactNode;
}

const DESKTOP_NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'khatam', label: 'Khatam', icon: Target },
  { id: 'mushaf', label: 'Mushaf', icon: BookOpen },
  { id: 'hafalan', label: 'Hafalan', icon: Award },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'belajar', label: 'Belajar', icon: GraduationCap },
  { id: 'doa', label: 'Doa', icon: BookHeart },
  { id: 'ramadhan', label: 'Ramadhan Q', icon: Sparkles },
];

const MOBILE_NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'khatam', label: 'Khatam', icon: Target },
  { id: 'mushaf', label: 'Mushaf', icon: BookOpen },
  { id: 'hafalan', label: 'Hafalan', icon: Award },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'ramadhan', label: 'Ramadhan', icon: Sparkles },
];

const FONT_SIZES: Array<{ id: ArabicFontSize; label: string }> = [
  { id: 'sm', label: 'A-' },
  { id: 'md', label: 'A' },
  { id: 'lg', label: 'A+' },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  previousTab,
  onSelectTab,
  onGoBack,
  children,
}) => {
  const { state, activeMember, setArabicFontSize, playtimeLimitMinutes } =
    useApp();
  const [familyOpen, setFamilyOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (playtimeLimitMinutes <= 0) {
      setElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playtimeLimitMinutes]);

  const limitSeconds = playtimeLimitMinutes * 60;
  const isTimeUp = playtimeLimitMinutes > 0 && elapsedSeconds >= limitSeconds;
  const remainingMinutes = Math.max(
    0,
    Math.ceil((limitSeconds - elapsedSeconds) / 60)
  );

  const canGoBack = activeTab !== 'beranda' && Boolean(onGoBack);
  const backTargetLabel = previousTab ? TAB_LABELS[previousTab] : 'Beranda';

  return (
    <div className="min-h-screen bg-[#F0F6FF] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b-2 border-[#DAE6FC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                aria-label={`Kembali ke ${backTargetLabel}`}
                title={`Kembali ke ${backTargetLabel}`}
                className="flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-[#DAE6FC] bg-[#F0F6FF] text-[#1842B4] transition-colors hover:bg-[#DBEAFE]"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectTab('beranda')}
              className="flex items-center gap-2 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1842B4] text-[#FDE68A] shadow-sm">
                <Moon className="h-4.5 w-4.5 fill-[#FDE68A]" />
              </div>
              <div>
                <div className="font-display text-base font-extrabold leading-none text-[#2563EB] sm:text-lg">
                  Keluarga Qur'ani
                </div>
                <div className="hidden text-[10px] font-semibold text-[#475569] sm:block">
                  Mewujudkan Keluarga Cinta, Dekat, dan Hidup Bersama Qur'an
                </div>
              </div>
            </button>
          </div>

          <nav
            aria-label="Navigasi utama desktop"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#475569] hover:bg-[#DBEAFE] hover:text-[#1842B4]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              aria-label="Cara kerja aplikasi"
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#F6DFB0] bg-[#FEF4C7] px-2.5 py-1.5 text-xs font-extrabold text-[#B45309] hover:bg-[#FDE68A]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cara Kerja</span>
            </button>

            <div
              className="hidden items-center rounded-full border-2 border-[#DAE6FC] bg-[#F0F6FF] p-0.5 sm:flex"
              role="group"
              aria-label="Ukuran huruf Arab"
            >
              {FONT_SIZES.map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => setArabicFontSize(fs.id)}
                  className={`rounded-full px-1.5 py-1 text-[11px] font-extrabold ${
                    state.arabicFontSize === fs.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setParentOpen(true)}
              aria-label="Area Orang Tua"
              title="Area Orang Tua (Durasi Bermain & Cadangan)"
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#DAE6FC] bg-white text-[#1842B4] hover:bg-[#DBEAFE]"
            >
              <Lock className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setFamilyOpen(true)}
              aria-label="Ganti profil anggota keluarga"
              className="flex items-center gap-1.5 rounded-full border-2 border-[#DAE6FC] bg-white py-1 pl-1.5 pr-2 text-xs font-bold text-[#0F172A] hover:border-[#2563EB]"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold text-white"
                style={{ backgroundColor: activeMember.avatarColor }}
              >
                {activeMember.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[64px] truncate">{activeMember.name}</span>
              <span className="hidden items-center gap-0.5 rounded-full bg-[#FEF4C7] px-1.5 py-0.5 text-[11px] font-extrabold text-[#B45309] xl:inline-flex">
                <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                {activeMember.stars ?? 0}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#475569]" />
            </button>
          </div>
        </div>

        {playtimeLimitMinutes > 0 && !isTimeUp && (
          <div className="border-t border-[#DAE6FC] bg-[#FFF7E6] px-4 py-1 text-center text-xs font-bold text-[#B45309]">
            <Clock className="mr-1 inline h-3.5 w-3.5" />
            Sisa waktu bermain hari ini: sekitar {remainingMinutes} menit lagi
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-4 lg:pb-12">
        {canGoBack && !isTimeUp && (
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onGoBack}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#DAE6FC] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1842B4] shadow-xs transition-colors hover:bg-[#DBEAFE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke {backTargetLabel}
            </button>
            <span className="text-xs font-bold text-[#64748B]">
              {TAB_LABELS[activeTab]}
            </span>
          </div>
        )}

        {isTimeUp ? (
          <section className="clay-card-warm mx-auto max-w-lg p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FDE68A] text-3xl">
              🌙
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#0F172A]">
              Waktunya Istirahat Dulu ya, {activeMember.name}!
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              Masya Allah, hari ini sudah hebat belajar dan murajaah Al-Qur’an!
              Istirahatkan mata dulu, yuk bantu Ayah/Bunda atau minum air putih.
            </p>
            <button
              type="button"
              onClick={() => setParentOpen(true)}
              className="clay-btn-primary mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            >
              <Lock className="h-4 w-4" />
              Buka Area Orang Tua untuk Tambah Waktu
            </button>
          </section>
        ) : (
          children
        )}
      </main>

      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#DAE6FC] bg-white/95 backdrop-blur-sm lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-6 px-1 py-1.5">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[10px] font-bold transition-colors ${
                  active ? 'bg-[#DBEAFE] text-[#2563EB]' : 'text-[#475569]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <FamilySwitcherModal
        open={familyOpen}
        onClose={() => setFamilyOpen(false)}
      />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
      <HowItWorksModal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
      />
      <ParentControlModal
        open={parentOpen}
        onClose={() => setParentOpen(false)}
        onOpenBackup={() => setBackupOpen(true)}
        onResetSessionTimer={() => setElapsedSeconds(0)}
      />
    </div>
  );
};
