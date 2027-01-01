import React, { useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  ChevronDown,
  Gamepad2,
  Home,
  Moon,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ArabicFontSize, NavTab } from '../types/app';
import { BackupModal } from './BackupModal';
import { FamilySwitcherModal } from './FamilySwitcherModal';

interface LayoutProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'mutabaah', label: "Mutaba'ah", icon: CalendarCheck },
  { id: 'doa', label: 'Doa', icon: BookOpen },
];

const FONT_SIZES: Array<{ id: ArabicFontSize; label: string }> = [
  { id: 'sm', label: 'A-' },
  { id: 'md', label: 'A' },
  { id: 'lg', label: 'A+' },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  children,
}) => {
  const { state, activeMember, setArabicFontSize } = useApp();
  const [familyOpen, setFamilyOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F8F5] text-[#132520]">
      <header className="sticky top-0 z-30 border-b border-[#DCE4DC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#145346] text-[#FBF4E4]">
              <Moon className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="font-editorial text-base font-bold leading-tight text-[#145346]">
                Keluarga Qur'ani
              </div>
              <div className="hidden text-xs text-[#526860] sm:block">
                Ramadan Hangat, Murajaah & Ibadah Bersama Keluarga
              </div>
            </div>
          </div>

          <nav
            aria-label="Navigasi utama desktop"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#145346] text-white'
                      : 'text-[#526860] hover:bg-[#EDF3EE] hover:text-[#132520]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <div
              className="flex items-center rounded-lg border border-[#DCE4DC] bg-[#F6F8F5] p-0.5"
              role="group"
              aria-label="Ukuran huruf Arab"
            >
              {FONT_SIZES.map((fs) => (
                <button
                  key={fs.id}
                  type="button"
                  onClick={() => setArabicFontSize(fs.id)}
                  className={`rounded-md px-1.5 py-1 text-[11px] font-semibold sm:px-2 sm:text-xs ${
                    state.arabicFontSize === fs.id
                      ? 'bg-[#145346] text-white'
                      : 'text-[#526860] hover:text-[#132520]'
                  }`}
                >
                  {fs.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              aria-label="Cadangan data keluarga"
              title="Cadangan & Pulihkan Data"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE4DC] bg-white text-[#526860] hover:bg-[#EDF3EE] hover:text-[#145346]"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => setFamilyOpen(true)}
              aria-label="Ganti profil anggota keluarga"
              className="flex items-center gap-2 rounded-xl border border-[#DCE4DC] bg-white py-1 pl-1.5 pr-2.5 text-sm font-medium text-[#132520] hover:border-[#145346]"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: activeMember.avatarColor }}
              >
                {activeMember.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[82px] truncate">{activeMember.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#526860]" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-24 pt-5 md:pb-10">
        {children}
      </main>

      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE4DC] bg-white/95 backdrop-blur-sm md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-medium ${
                  active
                    ? 'bg-[#EDF3EE] text-[#145346] font-semibold'
                    : 'text-[#526860]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <FamilySwitcherModal open={familyOpen} onClose={() => setFamilyOpen(false)} />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  );
};
