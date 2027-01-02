import React, { useEffect, useState } from 'react';
import { loadQcfPageFont, type QcfVariant } from '../lib/qcf-font-loader';
import {
  fetchQcfVerse,
  getCachedQcfVerse,
  type QcfVerseData,
} from '../lib/qcf-verse-service';
import { TajweedArabicText } from './TajweedArabicText';

interface QcfAyahTextProps {
  surahNumber?: number;
  ayahNumber?: number;
  fallbackText: string;
  tajweed?: boolean;
  /** Hide the final octagonal floral ayah-end glyph (e.g. during unanswered Sambung / Susun Urutan Ayat so the number doesn't spoil the answer) */
  hideEndMarker?: boolean;
  /** Replace a specific 0-based word index with an amber blank puzzle slot (for Lengkapi Kata) */
  blankWordIndex?: number;
  /** Render only a sub-slice of words [start, end) from the verse (for Susun Kata chunks or Lengkapi Kata single-word options) */
  wordRange?: { start: number; end: number };
  className?: string;
}

export const QcfAyahText: React.FC<QcfAyahTextProps> = ({
  surahNumber,
  ayahNumber,
  fallbackText,
  tajweed = true,
  hideEndMarker = false,
  blankWordIndex,
  wordRange,
  className = '',
}) => {
  const variant: QcfVariant = tajweed ? 'v4_tajweed' : 'v2_plain';

  const [verseData, setVerseData] = useState<QcfVerseData | null>(() =>
    surahNumber && ayahNumber ? getCachedQcfVerse(surahNumber, ayahNumber) : null
  );
  const [fontFamily, setFontFamily] = useState<string | null>(null);

  useEffect(() => {
    if (!surahNumber || !ayahNumber) {
      setVerseData(null);
      setFontFamily(null);
      return;
    }

    let active = true;
    void (async () => {
      const data = await fetchQcfVerse(surahNumber, ayahNumber);
      if (!active || !data) return;
      setVerseData(data);
      const family = await loadQcfPageFont(data.pageNumber, variant);
      if (!active) return;
      setFontFamily(family);
    })();

    return () => {
      active = false;
    };
  }, [surahNumber, ayahNumber, variant]);

  // If QCF v4/v2 font & code_v2 glyphs are ready, render authentic KFGQPC QCF v4 COLRv1 Tajweed per-letter!
  if (verseData && fontFamily && verseData.codeV2Words.length > 0) {
    const allGlyphs = verseData.codeV2Words;
    // Last glyph is always the authentic octagonal floral ayah-end marker
    const wordGlyphsOnly =
      allGlyphs.length > 1 ? allGlyphs.slice(0, -1) : allGlyphs;
    const endGlyph = allGlyphs.length > 1 ? allGlyphs[allGlyphs.length - 1] : null;

    if (wordRange) {
      const slice = wordGlyphsOnly.slice(wordRange.start, wordRange.end);
      if (slice.length > 0) {
        return (
          <span
            dir="rtl"
            lang="ar"
            style={{
              fontFamily: `'${fontFamily}', 'KFGQPC Uthmanic Script HAFS', serif`,
            }}
            className={`mushaf-qcf-line ${className}`}
          >
            {slice.map((glyph, idx) => (
              <span key={`qcf_sl_${idx}`} className="inline-block px-0.5">
                {glyph}
              </span>
            ))}
          </span>
        );
      }
    }

    // Verify blankWordIndex stays safely in bounds
    const hasValidBlank =
      typeof blankWordIndex === 'number' &&
      blankWordIndex >= 0 &&
      blankWordIndex < wordGlyphsOnly.length;

    return (
      <span
        dir="rtl"
        lang="ar"
        style={{
          fontFamily: `'${fontFamily}', 'KFGQPC Uthmanic Script HAFS', serif`,
        }}
        className={`mushaf-qcf-line ${className}`}
      >
        {wordGlyphsOnly.map((glyph, idx) => {
          if (hasValidBlank && idx === blankWordIndex) {
            return (
              <span
                key={`qcf_blank_${idx}`}
                className="mx-1 inline-block rounded-xl border-2 border-dashed border-[#F59E0B] bg-[#FEF4C7] px-3 py-0.5 font-sans text-base font-extrabold text-[#B45309]"
              >
                ........
              </span>
            );
          }
          return (
            <span key={`qcf_w_${idx}`} className="inline-block px-0.5">
              {glyph}
            </span>
          );
        })}
        {!hideEndMarker && endGlyph && (
          <span className="inline-block px-0.5">{endGlyph}</span>
        )}
      </span>
    );
  }

  // Graceful instant fallback while QCF font loads or offline / test env
  return (
    <TajweedArabicText
      text={fallbackText}
      tajweed={tajweed}
      ayahNumber={
        !hideEndMarker && !wordRange && typeof ayahNumber === 'number'
          ? ayahNumber
          : undefined
      }
      className={className}
    />
  );
};
