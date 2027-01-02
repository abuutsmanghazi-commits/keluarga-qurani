import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { HijaiyahLetter } from '../data/hijaiyah';
import { getAreaForLetter } from '../data/makhraj-guide';

interface MakhrajPoint {
  cx: number;
  cy: number;
  zoneLabel: string;
  arabicZone: string;
  color: string;
  nasal?: boolean;
  tonguePath: string;
}

const TONGUE_NEUTRAL =
  'M 82 128 C 102 117, 146 116, 174 130 C 182 138, 184 156, 174 166 C 146 160, 102 158, 82 142 Z';
const TONGUE_ISTILA =
  'M 84 128 C 106 118, 144 98, 176 106 C 186 118, 186 154, 174 166 C 146 160, 102 158, 84 142 Z';
const TONGUE_MID_HIGH =
  'M 82 130 C 108 102, 148 98, 174 128 C 182 138, 184 156, 174 166 C 146 160, 102 158, 82 142 Z';
const TONGUE_TIP_UP =
  'M 80 108 C 102 116, 146 116, 174 130 C 182 138, 184 156, 174 166 C 146 160, 102 156, 80 134 Z';
const TONGUE_INTERDENTAL =
  'M 68 116 C 96 116, 146 116, 174 130 C 182 138, 184 156, 174 166 C 146 160, 100 156, 74 134 Z';

function getMakhrajVisual(letter: HijaiyahLetter): MakhrajPoint {
  const isIstila = letter.sifat.includes('Isti’la');
  switch (letter.id) {
    case 'alif':
      return {
        cx: 145,
        cy: 112,
        zoneLabel: 'Al-Jauf (Rongga Mulut & Tenggorokan)',
        arabicZone: 'الجَوْف',
        color: '#22C55E',
        tonguePath: TONGUE_NEUTRAL,
      };
    case 'hamzah':
    case 'ha_besar':
      return {
        cx: 204,
        cy: 184,
        zoneLabel: 'Aqshal Halq (Pangkal Tenggorokan)',
        arabicZone: 'أَقْصَى الحَلْق',
        color: '#EC4899',
        tonguePath: TONGUE_NEUTRAL,
      };
    case 'ain':
    case 'ha_kecil':
      return {
        cx: 202,
        cy: 154,
        zoneLabel: 'Wasathul Halq (Tengah Tenggorokan)',
        arabicZone: 'وَسَط الحَلْق',
        color: '#EC4899',
        tonguePath: TONGUE_NEUTRAL,
      };
    case 'ghain':
    case 'kha':
      return {
        cx: 190,
        cy: 124,
        zoneLabel: 'Adnal Halq (Ujung Tenggorokan)',
        arabicZone: 'أَدْنَى الحَلْق',
        color: '#EC4899',
        tonguePath: TONGUE_ISTILA,
      };
    case 'qaf':
      return {
        cx: 168,
        cy: 108,
        zoneLabel: 'Aqshal Lisan (Pangkal Lidah Belakang)',
        arabicZone: 'أَقْصَى اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_ISTILA,
      };
    case 'kaf':
      return {
        cx: 152,
        cy: 106,
        zoneLabel: 'Aqshal Lisan (Pangkal Lidah Maju)',
        arabicZone: 'أَقْصَى اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_MID_HIGH,
      };
    case 'jim':
    case 'syin':
    case 'ya':
      return {
        cx: 132,
        cy: 102,
        zoneLabel: 'Wasathul Lisan (Tengah Lidah)',
        arabicZone: 'وَسَط اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_MID_HIGH,
      };
    case 'dhad':
      return {
        cx: 124,
        cy: 118,
        zoneLabel: 'Hafatul Lisan (Tepi Lidah & Geraham Atas)',
        arabicZone: 'حَافَة اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_ISTILA,
      };
    case 'lam':
      return {
        cx: 96,
        cy: 106,
        zoneLabel: 'Ujung Sisi Lidah & Gusi Atas',
        arabicZone: 'أَدْنَى حَافَة اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_TIP_UP,
      };
    case 'nun':
      return {
        cx: 90,
        cy: 106,
        zoneLabel: 'Ujung Lidah & Gusi + Dengung Hidung',
        arabicZone: 'طَرَف اللِّسَان + الخَيْشُوم',
        color: '#2563EB',
        nasal: true,
        tonguePath: TONGUE_TIP_UP,
      };
    case 'ra':
      return {
        cx: 94,
        cy: 108,
        zoneLabel: 'Punggung Ujung Lidah & Gusi Atas',
        arabicZone: 'ظَهْر طَرَف اللِّسَان',
        color: '#2563EB',
        tonguePath: TONGUE_TIP_UP,
      };
    case 'ta':
    case 'dal':
    case 'tha':
      return {
        cx: 84,
        cy: 106,
        zoneLabel: 'Ujung Lidah & Pangkal Gigi Seri Atas',
        arabicZone: 'طَرَف اللِّسَان وَأُصُول الثَّنَايَا',
        color: '#2563EB',
        tonguePath: isIstila ? TONGUE_ISTILA : TONGUE_TIP_UP,
      };
    case 'sin':
    case 'zai':
    case 'shad':
      return {
        cx: 80,
        cy: 122,
        zoneLabel: 'Ujung Lidah & Gigi Seri Bawah',
        arabicZone: 'طَرَف اللِّسَان وَصَفْحَة الثَّنَايَا',
        color: '#2563EB',
        tonguePath: isIstila ? TONGUE_ISTILA : TONGUE_NEUTRAL,
      };
    case 'tsa':
    case 'dzal':
    case 'zha':
      return {
        cx: 72,
        cy: 114,
        zoneLabel: 'Ujung Lidah & Ujung Gigi Seri Atas',
        arabicZone: 'طَرَف اللِّسَان وَأَطْرَاف الثَّنَايَا',
        color: '#2563EB',
        tonguePath: isIstila ? TONGUE_ISTILA : TONGUE_INTERDENTAL,
      };
    case 'fa':
      return {
        cx: 64,
        cy: 120,
        zoneLabel: 'Gigi Seri Atas & Perut Bibir Bawah',
        arabicZone: 'بَطْن الشَّفَة السُّفْلَى',
        color: '#F59E0B',
        tonguePath: TONGUE_NEUTRAL,
      };
    case 'mim':
      return {
        cx: 56,
        cy: 120,
        zoneLabel: 'Kedua Bibir + Dengung Hidung',
        arabicZone: 'الشَّفَتَان + الخَيْشُوم',
        color: '#F59E0B',
        nasal: true,
        tonguePath: TONGUE_NEUTRAL,
      };
    case 'ba':
    case 'waw':
    default:
      return {
        cx: 56,
        cy: 120,
        zoneLabel: 'Asy-Syafatan (Kedua Bibir)',
        arabicZone: 'الشَّفَتَان',
        color: '#F59E0B',
        tonguePath: TONGUE_NEUTRAL,
      };
  }
}

export type AnimationSpeed = 0.5 | 0.75 | 1;

interface MakhrajDiagramProps {
  letter: HijaiyahLetter;
  speed?: AnimationSpeed;
  onSpeedChange?: (speed: AnimationSpeed) => void;
  onReplay?: () => void;
}

export const MakhrajDiagram: React.FC<MakhrajDiagramProps> = ({
  letter,
  speed = 1,
  onSpeedChange,
  onReplay,
}) => {
  const [replaySeed, setReplaySeed] = useState(0);
  const pt = getMakhrajVisual(letter);
  const area = getAreaForLetter(letter.id);
  const isJahr = letter.sifat.includes('Jahr');
  const isHams = letter.sifat.includes('Hams');
  const isIstila = letter.sifat.includes('Isti’la');
  const isQalqalah = letter.sifat.includes('Qalqalah');

  // Duration inversely scales with animation speed (0.5x = slower for careful observation)
  const pulseDurationSec = (1.6 / speed).toFixed(2);

  const handleReplay = () => {
    setReplaySeed((n) => n + 1);
    onReplay?.();
  };

  return (
    <div
      data-testid="makhraj-diagram"
      className="rounded-3xl border-2 border-[#DAE6FC] bg-white p-3.5"
    >
      {/* Header: Makhraj Zone + Arabic Title */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-extrabold text-[#1842B4]">
            ANIMASI PENAMPANG KEPALA • MAKHRAJ HURUF
          </span>
          <div className="text-xs font-bold text-[#0F172A]">{pt.zoneLabel}</div>
        </div>
        <span className="arabic-text rounded-xl bg-[#F0F6FF] px-2.5 py-0.5 text-sm font-bold text-[#1842B4]">
          {pt.arabicZone}
        </span>
      </div>

      {/* Speed controls (0.5x, 0.75x, 1x) + Replay button (ATM Makhroj app) */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F0F6FF] px-2.5 py-1.5">
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label="Kecepatan animasi makhraj"
        >
          <span className="mr-1 text-[10px] font-extrabold text-[#475569]">
            Kecepatan:
          </span>
          {([0.5, 0.75, 1] as AnimationSpeed[]).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => onSpeedChange?.(sp)}
              aria-pressed={speed === sp}
              className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold transition-colors ${
                speed === sp
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white text-[#475569] hover:bg-[#DBEAFE]'
              }`}
            >
              {sp === 0.5 ? '½×' : sp === 0.75 ? '¾×' : '1×'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1 rounded-full bg-[#FEF4C7] px-2.5 py-1 text-[11px] font-extrabold text-[#B45309] hover:bg-[#FDE68A]"
        >
          <RotateCcw className="h-3 w-3" />
          Ulangi + Suara
        </button>
      </div>

      {/* Tajwid Bergambar Head Cross-Section Animated SVG */}
      <svg
        key={`${letter.id}-${replaySeed}`}
        viewBox="0 0 320 220"
        role="img"
        aria-label={`Diagram anatomi makhraj huruf ${letter.name} di ${pt.zoneLabel}`}
        className="h-56 w-full rounded-2xl bg-[#F8FAFC]"
      >
        {/* Head profile */}
        <path
          d="M 86 24 C 145 14, 245 30, 266 104 C 275 138, 262 180, 242 210 L 164 210 C 168 188, 166 170, 152 164 C 122 160, 92 168, 74 154 C 62 146, 58 136, 62 128 C 52 126, 50 118, 58 114 C 50 110, 52 100, 66 96 C 54 90, 50 78, 62 68 C 72 58, 74 34, 86 24 Z"
          fill="#FDE4CF"
          stroke="#D9A37C"
          strokeWidth="2.2"
        />

        {/* Nasal cavity (Al-Khaisyum) */}
        <path
          d="M 74 78 C 98 62, 148 56, 184 76 C 194 82, 198 94, 196 108 L 178 106 C 174 88, 134 80, 86 90 Z"
          fill={pt.nasal ? '#FCE7F3' : '#FFE4E6'}
          stroke={pt.nasal ? '#EC4899' : '#FDA4AF'}
          strokeWidth={pt.nasal ? '2.5' : '1.4'}
        />

        {/* Oral & Throat cavity (Al-Jauf & Al-Halq) */}
        <path
          d="M 64 106 C 95 92, 155 90, 186 108 C 204 120, 214 148, 214 208 L 184 208 C 184 166, 180 144, 166 136 C 138 144, 92 142, 64 128 Z"
          fill={letter.makhrajGroup === 'rongga' ? '#DCFCE7' : '#FFF1F2'}
          stroke="#FDA4AF"
          strokeWidth="1.4"
        />

        {/* Hard palate (bone) + Soft palate / Uvula */}
        <path
          d="M 76 102 C 106 86, 150 86, 178 102"
          fill="none"
          stroke="#E11D48"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 176 101 Q 186 108 182 117"
          fill="none"
          stroke="#FB7185"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Upper & Lower Incisors (Tsanaya) */}
        <rect
          x="68"
          y="102"
          width="8"
          height="11"
          rx="2.5"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <rect
          x="70"
          y="122"
          width="8"
          height="10"
          rx="2.5"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="1.5"
        />

        {/* Dynamic Letter-Specific Tongue Posture */}
        <path
          d={pt.tonguePath}
          fill={isIstila ? '#FB7185' : '#FCA5A5'}
          stroke="#BE123C"
          strokeWidth="2"
        />

        {/* Airflow path (dashed blue for Hams / continuous gold for Jahr) */}
        <path
          d="M 199 200 C 199 162, 195 124, 168 112 C 140 100, 102 104, 62 116"
          fill="none"
          stroke={isHams ? '#0284C7' : '#F59E0B'}
          strokeWidth="2.4"
          strokeDasharray={isHams ? '6 4' : 'none'}
          opacity="0.8"
        />

        {/* Vocal cord vibration marker at larynx for Jahr */}
        {isJahr && (
          <g>
            <ellipse
              cx="199"
              cy="192"
              rx="11"
              ry="4"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.2"
              style={{ animationDuration: `${pulseDurationSec}s` }}
              className="animate-makhraj-pulse"
            />
            <text x="218" y="196" fontSize="7.5" fontWeight="700" fill="#B45309">
              Pita Suara Bergetar
            </text>
          </g>
        )}

        {/* Nasal resonance airflow for Nun & Mim */}
        {pt.nasal && (
          <path
            d="M 184 102 C 176 80, 136 72, 82 82"
            fill="none"
            stroke="#EC4899"
            strokeWidth="2.5"
            strokeDasharray="4 3"
          />
        )}

        {/* Anatomical labels */}
        <text x="108" y="72" fontSize="8" fontWeight="700" fill="#9D174D">
          Khaisyum (Hidung)
        </text>
        <text x="100" y="146" fontSize="8" fontWeight="700" fill="#881337">
          {isIstila ? 'Lidah Terangkat (Tebal)' : 'Lidah (Al-Lisan)'}
        </text>
        <text x="218" y="156" fontSize="8" fontWeight="700" fill="#9D174D">
          Tenggorokan
        </text>
        <text x="10" y="122" fontSize="8" fontWeight="700" fill="#B45309">
          Bibir
        </text>

        {/* Active Makhraj Pulsing Point */}
        <g>
          <circle
            cx={pt.cx}
            cy={pt.cy}
            r="17"
            fill={pt.color}
            opacity="0.28"
            style={{ animationDuration: `${pulseDurationSec}s` }}
            className="animate-makhraj-pulse"
          />
          <circle
            cx={pt.cx}
            cy={pt.cy}
            r="10"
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

      {/* Live Airflow / Vibration / Sifat Indicators */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
        <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[#1842B4]">
          {isHams ? '💨 Aliran Napas (Hams)' : '🔊 Pita Suara Bergetar (Jahr)'}
        </span>
        <span className="rounded-full bg-[#FEF4C7] px-2.5 py-0.5 text-[#B45309]">
          {isIstila ? '⬆️ Pangkal Lidah Naik (Tebal)' : '➡️ Pangkal Lidah Rileks (Tipis)'}
        </span>
        {isQalqalah && (
          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[#137336]">
            ⚡ Pantulan (Qalqalah)
          </span>
        )}
        {pt.nasal && (
          <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[#B81F64]">
            👃 Dengung Hidung (Ghunnah)
          </span>
        )}
      </div>

      {/* Bait Matan Al-Jazariyyah for this Makhraj */}
      <div className="mt-2.5 rounded-2xl border border-[#DAE6FC] bg-[#F8FAFC] p-2.5">
        <div className="text-[10px] font-extrabold text-[#1842B4]">
          BAIT MATAN AL-JAZARIYYAH ({area.arabicName})
        </div>
        <p
          dir="rtl"
          lang="ar"
          className="arabic-text mt-1 text-right text-sm font-bold text-[#0F172A]"
        >
          {area.jazariyyahArabic}
        </p>
        <p className="mt-1 text-[11px] font-semibold italic text-[#475569]">
          {area.jazariyyahMeaning}
        </p>
      </div>
    </div>
  );
};
