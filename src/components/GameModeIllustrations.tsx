import React from 'react';
import type { GameMode } from '../types/app';

interface GameModeIllustrationProps {
  mode: GameMode;
}

export const GameModeIllustration: React.FC<GameModeIllustrationProps> = ({
  mode,
}) => {
  switch (mode) {
    case 'sambung':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Sambung Ayat"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE]"
        >
          {/* Verse 1 parchment card (right) */}
          <rect x="132" y="16" width="94" height="44" rx="12" fill="#FBF8F1" stroke="#C8A97E" strokeWidth="2" />
          <text x="179" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1842B4">Ayat 1</text>
          <text x="179" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#141413">قُلْ هُوَ اللّٰهُ</text>
          {/* Golden glowing link arrow */}
          <path d="M 128 38 L 108 38" stroke="#FFA200" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="104,38 112,32 112,44" fill="#FFA200" />
          {/* Verse 2 target card (left) */}
          <rect x="14" y="16" width="88" height="44" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.2" strokeDasharray="5 3" />
          <text x="58" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2563EB">Lanjutan?</text>
          <text x="58" y="50" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0E7C6B">اللّٰهُ الصَّمَدُ</text>
          {/* Bottom sparkle bar */}
          <rect x="46" y="70" width="148" height="16" rx="8" fill="#FFFFFF" opacity="0.9" />
          <text x="120" y="81" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1842B4">✨ Sambung ayat berikutnya</text>
        </svg>
      );

    case 'lengkapi_kata':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Lengkapi Kata"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]"
        >
          {/* Parchment verse strip with blank slot */}
          <rect x="16" y="14" width="208" height="36" rx="12" fill="#FBF8F1" stroke="#D9A35F" strokeWidth="2" />
          <text x="186" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#141413">إِنَّآ أَعْطَيْنَٰكَ</text>
          <rect x="74" y="21" width="54" height="22" rx="7" fill="#FEF4C7" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 2" />
          <text x="101" y="35" textAnchor="middle" fontSize="10" fontWeight="800" fill="#B45309">.....</text>
          {/* 3 word option pills */}
          <rect x="20" y="60" width="60" height="24" rx="10" fill="#22C55E" />
          <text x="50" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">ٱلْكَوْثَرَ ✓</text>
          <rect x="90" y="60" width="60" height="24" rx="10" fill="#FFFFFF" stroke="#F6DFB0" strokeWidth="1.8" />
          <text x="120" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">ٱلْفَلَقِ</text>
          <rect x="160" y="60" width="60" height="24" rx="10" fill="#FFFFFF" stroke="#F6DFB0" strokeWidth="1.8" />
          <text x="190" y="75" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">ٱلنَّاسِ</text>
        </svg>
      );

    case 'susun':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Susun Kata"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#F0FDF4] to-[#DCFCE7]"
        >
          {/* Target numbered answer row */}
          <rect x="16" y="14" width="60" height="28" rx="10" fill="#FFFFFF" stroke="#22C55E" strokeWidth="2" />
          <text x="46" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#137336">ٱلْعَٰلَمِينَ</text>
          <rect x="90" y="14" width="58" height="28" rx="10" fill="#FFFFFF" stroke="#22C55E" strokeWidth="2" />
          <text x="119" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#137336">لِلَّهِ رَبِّ</text>
          <rect x="162" y="14" width="62" height="28" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          <text x="193" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#137336">ٱلْحَمْدُ</text>
          {/* Sequence badges */}
          <circle cx="218" cy="16" r="8" fill="#16A34A" />
          <text x="218" y="19" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">1</text>
          <circle cx="144" cy="16" r="8" fill="#16A34A" />
          <text x="144" y="19" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">2</text>
          <circle cx="72" cy="16" r="8" fill="#16A34A" />
          <text x="72" y="19" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">3</text>
          {/* Pool row */}
          <rect x="34" y="58" width="172" height="24" rx="12" fill="#FFFFFF" opacity="0.9" />
          <text x="120" y="73" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#137336">🧩 Susun kata acak dari kanan ke kiri</text>
        </svg>
      );

    case 'susun_ayat':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Susun Urutan Ayat"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]"
        >
          {/* 3 ordered verse bars */}
          <rect x="22" y="12" width="196" height="20" rx="8" fill="#FBF8F1" stroke="#10B981" strokeWidth="1.8" />
          <circle cx="36" cy="22" r="7" fill="#10B981" />
          <text x="36" y="25" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">1</text>
          <text x="130" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ</text>

          <rect x="22" y="38" width="196" height="20" rx="8" fill="#FBF8F1" stroke="#10B981" strokeWidth="1.8" />
          <circle cx="36" cy="48" r="7" fill="#10B981" />
          <text x="36" y="51" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">2</text>
          <text x="130" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">مَلِكِ ٱلنَّاسِ</text>

          <rect x="22" y="64" width="196" height="20" rx="8" fill="#FBF8F1" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="36" cy="74" r="7" fill="#F59E0B" />
          <text x="36" y="77" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFF">3</text>
          <text x="130" y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B45309">إِلَٰهِ ٱلنَّاسِ</text>
        </svg>
      );

    case 'tebak_surat':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Tebak Surat"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#FDF2F8] to-[#FCE7F3]"
        >
          {/* Open mini mushaf */}
          <rect x="26" y="16" width="108" height="62" rx="10" fill="#FBF8F1" stroke="#EC4899" strokeWidth="2" />
          <line x1="80" y1="18" x2="80" y2="76" stroke="#FBCFE8" strokeWidth="2" />
          <text x="106" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">وَالضُّحَىٰ</text>
          <text x="53" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141413">وَالَّيْلِ</text>
          {/* Magnifying glass */}
          <circle cx="150" cy="40" r="15" fill="#FFFFFF" stroke="#EC4899" strokeWidth="3" />
          <text x="150" y="45" textAnchor="middle" fontSize="14" fontWeight="800" fill="#B81F64">?</text>
          <line x1="161" y1="51" x2="173" y2="63" stroke="#EC4899" strokeWidth="4" strokeLinecap="round" />
          {/* Surah tag */}
          <rect x="166" y="20" width="60" height="22" rx="10" fill="#EC4899" />
          <text x="196" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFF">Ad-Dhuha</text>
          <rect x="166" y="50" width="60" height="22" rx="10" fill="#FFFFFF" stroke="#F9A8D4" strokeWidth="1.5" />
          <text x="196" y="64" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">Asy-Syams</text>
        </svg>
      );

    case 'tebak_arti':
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Tebak Arti"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#E0E7FF]"
        >
          {/* Arabic card */}
          <rect x="122" y="14" width="104" height="36" rx="12" fill="#FBF8F1" stroke="#6366F1" strokeWidth="2" />
          <text x="174" y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill="#141413">بِسْمِ اللّٰهِ</text>
          {/* Translation card */}
          <rect x="14" y="44" width="136" height="38" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
          <text x="82" y="61" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1842B4">Arti Indonesia:</text>
          <text x="82" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">“Dengan nama Allah”</text>
          {/* Bridge badge */}
          <circle cx="174" cy="68" r="14" fill="#FFA200" />
          <text x="174" y="72" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2B1A00">ID</text>
        </svg>
      );

    case 'tebak_tahsin':
    default:
      return (
        <svg
          viewBox="0 0 240 96"
          role="img"
          aria-label="Ilustrasi game Tebak Tahsin"
          className="h-24 w-full rounded-2xl bg-gradient-to-br from-[#FFF7E6] to-[#FCE7F3]"
        >
          {/* Tajweed parchment preview */}
          <rect x="18" y="14" width="204" height="38" rx="12" fill="#FBF8F1" stroke="#C8A97E" strokeWidth="2" />
          <text x="186" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#DB2777">إِنَّ</text>
          <text x="136" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#2563EB">قَدْ</text>
          <text x="86" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#DC2626">مَآء</text>
          <text x="44" y="38" textAnchor="middle" fontSize="14" fontWeight="700" fill="#059669">مِنْ</text>
          {/* Color-coded Tajweed pills */}
          <rect x="16" y="62" width="48" height="20" rx="10" fill="#DB2777" />
          <text x="40" y="75" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFF">Ghunnah</text>
          <rect x="70" y="62" width="52" height="20" rx="10" fill="#2563EB" />
          <text x="96" y="75" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFF">Qalqalah</text>
          <rect x="128" y="62" width="42" height="20" rx="10" fill="#DC2626" />
          <text x="149" y="75" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFF">Mad</text>
          <rect x="176" y="62" width="48" height="20" rx="10" fill="#059669" />
          <text x="200" y="75" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFF">Ikhfa</text>
        </svg>
      );
  }
};
