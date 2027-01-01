import React from 'react';
import type { HijaiyahLetter } from '../data/hijaiyah';

interface MakhrajPoint {
  cx: number;
  cy: number;
  zoneLabel: string;
  arabicZone: string;
  color: string;
  nasal?: boolean;
}

// Anatomical vocal tract coordinates mapped to the SVG cross-section (viewBox 0 0 320 220)
// Facing left (lips at left x~55, tongue in center x~90..175, throat at right-bottom x~195..215, nasal cavity top-left x~95..150)
function getMakhrajCoordinates(letter: HijaiyahLetter): MakhrajPoint {
  switch (letter.id) {
    // Al-Jauf (Oral & throat cavity)
    case 'alif':
      return { cx: 145, cy: 112, zoneLabel: 'Al-Jauf (Rongga Mulut & Tenggorokan)', arabicZone: 'الجَوْف', color: '#22C55E' };

    // Al-Halq (3 throat zones: bottom, middle, top)
    case 'hamzah':
    case 'ha_besar':
      return { cx: 204, cy: 184, zoneLabel: 'Aqshal Halq (Pangkal Tenggorokan)', arabicZone: 'أَقْصَى الحَلْق', color: '#EC4899' };
    case 'ain':
    case 'ha_kecil':
      return { cx: 202, cy: 154, zoneLabel: 'Wasathul Halq (Tengah Tenggorokan)', arabicZone: 'وَسَط الحَلْق', color: '#EC4899' };
    case 'ghain':
    case 'kha':
      return { cx: 192, cy: 126, zoneLabel: 'Adnal Halq (Ujung Tenggorokan)', arabicZone: 'أَدْنَى الحَلْق', color: '#EC4899' };

    // Al-Lisan (Tongue: deep back, middle, side, tip-gums, tip-teeth)
    case 'qaf':
      return { cx: 170, cy: 112, zoneLabel: 'Aqshal Lisan (Pangkal Lidah Belakang)', arabicZone: 'أَقْصَى اللِّسَان', color: '#2563EB' };
    case 'kaf':
      return { cx: 154, cy: 106, zoneLabel: 'Aqshal Lisan (Pangkal Lidah Maju)', arabicZone: 'أَقْصَى اللِّسَان', color: '#2563EB' };
    case 'jim':
    case 'syin':
    case 'ya':
      return { cx: 132, cy: 104, zoneLabel: 'Wasathul Lisan (Tengah Lidah)', arabicZone: 'وَسَط اللِّسَان', color: '#2563EB' };
    case 'dhad':
      return { cx: 122, cy: 120, zoneLabel: 'Hafatul Lisan (Tepi Lidah & Geraham)', arabicZone: 'حَافَة اللِّسَان', color: '#2563EB' };
    case 'lam':
      return { cx: 100, cy: 106, zoneLabel: 'Ujung Sisi Lidah & Gusi Atas', arabicZone: 'أَدْنَى حَافَة اللِّسَان', color: '#2563EB' };
    case 'nun':
      return { cx: 92, cy: 106, zoneLabel: 'Ujung Lidah & Gusi + Dengung Hidung', arabicZone: 'طَرَف اللِّسَان + الخَيْشُوم', color: '#2563EB', nasal: true };
    case 'ra':
      return { cx: 96, cy: 110, zoneLabel: 'Punggung Ujung Lidah & Gusi Atas', arabicZone: 'ظَهْر طَرَف اللِّسَان', color: '#2563EB' };
    case 'ta':
    case 'dal':
    case 'tha':
      return { cx: 86, cy: 108, zoneLabel: 'Ujung Lidah & Pangkal Gigi Seri Atas', arabicZone: 'طَرَف اللِّسَان وَأُصُول الثَّنَايَا', color: '#2563EB' };
    case 'sin':
    case 'zai':
    case 'shad':
      return { cx: 82, cy: 122, zoneLabel: 'Ujung Lidah & Gigi Seri Bawah', arabicZone: 'طَرَف اللِّسَان وَصَفْحَة الثَّنَايَا', color: '#2563EB' };
    case 'tsa':
    case 'dzal':
    case 'zha':
      return { cx: 74, cy: 114, zoneLabel: 'Ujung Lidah & Ujung Gigi Seri Atas', arabicZone: 'طَرَف اللِّسَان وَأَطْرَاف الثَّنَايَا', color: '#2563EB' };

    // Asy-Syafatan (Lips)
    case 'fa':
      return { cx: 64, cy: 120, zoneLabel: 'Gigi Seri Atas & Perut Bibir Bawah', arabicZone: 'بَطْن الشَّفَة السُّفْلَى', color: '#F59E0B' };
    case 'mim':
      return { cx: 56, cy: 120, zoneLabel: 'Kedua Bibir + Dengung Hidung', arabicZone: 'الشَّفَتَان + الخَيْشُوم', color: '#F59E0B', nasal: true };
    case 'ba':
    case 'waw':
    default:
      return { cx: 56, cy: 120, zoneLabel: 'Asy-Syafatan (Kedua Bibir)', arabicZone: 'الشَّفَتَان', color: '#F59E0B' };
  }
}

interface MakhrajDiagramProps {
  letter: HijaiyahLetter;
}

export const MakhrajDiagram: React.FC<MakhrajDiagramProps> = ({ letter }) => {
  const pt = getMakhrajCoordinates(letter);

  return (
    <div
      data-testid="makhraj-diagram"
      className="rounded-3xl border-2 border-[#DAE6FC] bg-white p-3.5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold text-[#1842B4]">
            VISUAL MAKHARIJUL HURUF
          </span>
          <div className="text-xs font-bold text-[#0F172A]">{pt.zoneLabel}</div>
        </div>
        <span className="arabic-text rounded-xl bg-[#F0F6FF] px-2.5 py-0.5 text-sm font-bold text-[#1842B4]">
          {pt.arabicZone}
        </span>
      </div>

      {/* Anatomical Cross-Section Diagram (Head, Nasal Cavity, Palate, Teeth, Lips, Tongue, Throat) */}
      <svg
        viewBox="0 0 320 215"
        role="img"
        aria-label={`Diagram anatomi makhraj huruf ${letter.name} di ${pt.zoneLabel}`}
        className="h-48 w-full rounded-2xl bg-[#F8FAFC]"
      >
        {/* Outer head profile facing left */}
        <path
          d="M 86 24 C 145 14, 245 30, 266 104 C 275 138, 262 180, 242 208 L 164 208 C 168 186, 166 168, 152 162 C 122 158, 92 166, 74 152 C 62 144, 58 134, 62 126 C 52 124, 50 116, 58 112 C 50 108, 52 98, 66 94 C 54 88, 50 76, 62 66 C 72 56, 74 34, 86 24 Z"
          fill="#FEE2C5"
          stroke="#D9A37C"
          strokeWidth="2.5"
        />

        {/* Nasal cavity (Al-Khaisyum) */}
        <path
          d="M 74 78 C 98 62, 148 56, 184 76 C 194 82, 198 94, 196 108 L 178 106 C 174 88, 134 80, 86 90 Z"
          fill={pt.nasal ? '#FCE7F3' : '#FFE4E6'}
          stroke={pt.nasal ? '#EC4899' : '#FDA4AF'}
          strokeWidth={pt.nasal ? '2.5' : '1.5'}
        />

        {/* Oral cavity & Throat passage (Al-Jauf & Al-Halq) */}
        <path
          d="M 64 106 C 95 92, 155 90, 186 108 C 204 120, 214 148, 214 206 L 184 206 C 184 166, 180 144, 166 136 C 138 144, 92 142, 64 128 Z"
          fill={letter.makhrajGroup === 'rongga' ? '#DCFCE7' : '#FFF1F2'}
          stroke="#FDA4AF"
          strokeWidth="1.5"
        />

        {/* Hard & Soft Palate (Langit-langit) */}
        <path
          d="M 76 104 C 106 88, 152 88, 178 104"
          fill="none"
          stroke="#FB7185"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Upper & Lower Front Teeth (Gigi Seri) */}
        <rect x="68" y="102" width="8" height="11" rx="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="70" y="121" width="8" height="10" rx="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Tongue (Al-Lisan) */}
        <path
          d="M 80 124 C 98 112, 146 110, 172 126 C 180 134, 182 152, 174 162 C 146 156, 102 154, 80 138 Z"
          fill="#FCA5A5"
          stroke="#E11D48"
          strokeWidth="2"
        />

        {/* Lips highlight */}
        <ellipse cx="58" cy="110" rx="6" ry="4" fill="#F43F5E" opacity="0.6" />
        <ellipse cx="58" cy="126" rx="6" ry="4" fill="#F43F5E" opacity="0.6" />

        {/* Zone Labels (Indonesian & Tajwid terms) */}
        <text x="112" y="75" fontSize="8.5" fontWeight="700" fill="#9D174D">
          Khaisyum (Hidung)
        </text>
        <text x="110" y="144" fontSize="8.5" fontWeight="700" fill="#9F1239">
          Lidah (Lisan)
        </text>
        <text x="220" y="156" fontSize="8.5" fontWeight="700" fill="#9D174D">
          Tenggorokan
        </text>
        <text x="12" y="121" fontSize="8.5" fontWeight="700" fill="#B45309">
          Bibir
        </text>

        {/* Secondary nasal glow for Nun & Mim (Ghunnah) */}
        {pt.nasal && (
          <g>
            <circle
              cx="126"
              cy="76"
              r="11"
              fill="#EC4899"
              opacity="0.3"
              className="animate-makhraj-pulse"
            />
            <circle cx="126" cy="76" r="5" fill="#EC4899" />
          </g>
        )}

        {/* Active Makhraj Pulsing Marker */}
        <g>
          <circle
            cx={pt.cx}
            cy={pt.cy}
            r="16"
            fill={pt.color}
            opacity="0.28"
            className="animate-makhraj-pulse"
          />
          <circle
            cx={pt.cx}
            cy={pt.cy}
            r="9"
            fill={pt.color}
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <text
            x={pt.cx}
            y={pt.cy + 3.5}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#FFFFFF"
          >
            {letter.char}
          </text>
        </g>
      </svg>
    </div>
  );
};
