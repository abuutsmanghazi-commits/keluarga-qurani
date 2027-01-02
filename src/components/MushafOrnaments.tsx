import React from 'react';

interface SurahOrnamentBannerProps {
  surahNameArabic: string;
  surahNameLatin: string;
  isNight?: boolean;
}

// Authentic Madinah Mushaf brown-and-gold Islamic floral arabesque Surah header cartouche
export const SurahOrnamentBanner: React.FC<SurahOrnamentBannerProps> = ({
  surahNameArabic,
  surahNameLatin,
  isNight = false,
}) => {
  const displayArabic = surahNameArabic.startsWith('سورة') || surahNameArabic.startsWith('سُورَة')
    ? surahNameArabic
    : `سُورَةُ ${surahNameArabic}`;

  return (
    <div
      className="relative mx-auto my-2.5 w-full overflow-hidden rounded-[6px]"
      aria-label={`Surat ${surahNameLatin}`}
    >
      <svg
        viewBox="0 0 600 68"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-[50px] w-full sm:h-[58px]"
      >
        <defs>
          <linearGradient id="mushafBannerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isNight ? '#5C3A21' : '#8C583A'} />
            <stop offset="22%" stopColor={isNight ? '#7A4E2D' : '#A96F4B'} />
            <stop offset="50%" stopColor={isNight ? '#633D22' : '#8E5A3C'} />
            <stop offset="78%" stopColor={isNight ? '#7A4E2D' : '#A96F4B'} />
            <stop offset="100%" stopColor={isNight ? '#5C3A21' : '#8C583A'} />
          </linearGradient>
        </defs>

        {/* Outer border frame */}
        <rect
          x="1"
          y="2"
          width="598"
          height="64"
          rx="4"
          fill={isNight ? '#2C2621' : '#F8F2E4'}
          stroke={isNight ? '#A47551' : '#8C583A'}
          strokeWidth="2"
        />
        {/* Inner ornamental brown band */}
        <rect
          x="5"
          y="6"
          width="590"
          height="56"
          rx="2"
          fill="url(#mushafBannerGrad)"
        />

        {/* Left arabesque floral medallions */}
        {[46, 108, 166].map((cx) => (
          <g key={`l-${cx}`} transform={`translate(${cx}, 34)`}>
            <polygon
              points="0,-20 14,-14 20,0 14,14 0,20 -14,14 -20,0 -14,-14"
              fill={isNight ? '#3A2E25' : '#F5EAD6'}
              stroke={isNight ? '#C89B73' : '#734227'}
              strokeWidth="1.4"
            />
            <polygon
              points="0,-13 9,-9 13,0 9,9 0,13 -9,9 -13,0 -9,-9"
              fill={isNight ? '#8C583A' : '#B57B52'}
            />
            <circle cx="0" cy="0" r="4.5" fill={isNight ? '#F3DFC1' : '#FFF8EC'} />
          </g>
        ))}

        {/* Right arabesque floral medallions */}
        {[434, 492, 554].map((cx) => (
          <g key={`r-${cx}`} transform={`translate(${cx}, 34)`}>
            <polygon
              points="0,-20 14,-14 20,0 14,14 0,20 -14,14 -20,0 -14,-14"
              fill={isNight ? '#3A2E25' : '#F5EAD6'}
              stroke={isNight ? '#C89B73' : '#734227'}
              strokeWidth="1.4"
            />
            <polygon
              points="0,-13 9,-9 13,0 9,9 0,13 -9,9 -13,0 -9,-9"
              fill={isNight ? '#8C583A' : '#B57B52'}
            />
            <circle cx="0" cy="0" r="4.5" fill={isNight ? '#F3DFC1' : '#FFF8EC'} />
          </g>
        ))}

        {/* Central scalloped cream cartouche for Surah name */}
        <path
          d="M 198 11 C 210 11, 215 6, 228 6 L 372 6 C 385 6, 390 11, 402 11 C 412 19, 412 49, 402 57 C 390 57, 385 62, 372 62 L 228 62 C 215 62, 210 57, 198 57 C 188 49, 188 19, 198 11 Z"
          fill={isNight ? '#1F2125' : '#FBF7EE'}
          stroke={isNight ? '#C89B73' : '#734227'}
          strokeWidth="2"
        />
        <path
          d="M 204 15 C 214 15, 218 11, 229 11 L 371 11 C 382 11, 386 15, 396 15 C 404 22, 404 46, 396 53 C 386 53, 382 57, 371 57 L 229 57 C 218 57, 214 53, 204 53 C 196 46, 196 22, 204 15 Z"
          fill="none"
          stroke={isNight ? '#8C583A' : '#C9A47C'}
          strokeWidth="1"
        />
      </svg>

      {/* Crisp centered Arabic Surah Title overlaid on the cartouche */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          dir="rtl"
          lang="ar"
          className={`mushaf-font-madinah text-xl font-bold leading-none sm:text-2xl ${
            isNight ? 'text-[#F5E6CE]' : 'text-[#231810]'
          }`}
        >
          {displayArabic}
        </span>
      </div>
    </div>
  );
};

interface BookmarkRibbonProps {
  bookmarked: boolean;
  onClick: () => void;
  pageNumber: number;
}

// Copper-brown satin bookmark ribbon hanging at top-right of the Mushaf page
export const BookmarkRibbon: React.FC<BookmarkRibbonProps> = ({
  bookmarked,
  onClick,
  pageNumber,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={bookmarked}
    aria-label={
      bookmarked
        ? `Halaman ${pageNumber} ditandai selesai`
        : `Tandai halaman ${pageNumber}`
    }
    title={
      bookmarked
        ? `Halaman ${pageNumber} selesai dibaca (klik untuk batal)`
        : `Tandai halaman ${pageNumber} selesai dibaca`
    }
    className="group absolute right-3 top-0 z-10 cursor-pointer transition-transform hover:translate-y-0.5 sm:right-5"
  >
    <svg
      viewBox="0 0 32 54"
      className="h-12 w-7 drop-shadow-sm sm:h-14 sm:w-8"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ribbonCopper" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={bookmarked ? '#7B3F22' : '#B58D76'} />
          <stop offset="50%" stopColor={bookmarked ? '#B46945' : '#D2B09B'} />
          <stop offset="100%" stopColor={bookmarked ? '#7B3F22' : '#B58D76'} />
        </linearGradient>
      </defs>
      <path
        d="M 2 0 L 30 0 L 30 52 L 16 40 L 2 52 Z"
        fill="url(#ribbonCopper)"
        opacity={bookmarked ? '1' : '0.68'}
      />
      <line
        x1="6"
        y1="0"
        x2="6"
        y2="46"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1"
      />
      <line
        x1="26"
        y1="0"
        x2="26"
        y2="46"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1"
      />
    </svg>
  </button>
);
