import React from 'react';
import {
  detectWordTajweedRule,
  getTajweedClassForRule,
} from '../lib/tajweed-highlighter';

function toArabicIndic(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('');
}

interface TajweedArabicTextProps {
  text: string;
  tajweed?: boolean;
  ayahNumber?: number;
  className?: string;
}

// Renders verified Arabic Qur'an text in KFGQPC Uthmanic HAFS calligraphy with optional Tajweed colors
export const TajweedArabicText: React.FC<TajweedArabicTextProps> = ({
  text,
  tajweed = true,
  ayahNumber,
  className = '',
}) => {
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <span dir="rtl" lang="ar" className={`mushaf-font-madinah ${className}`}>
      {words.map((word, idx) => {
        const isBlankSlot = /^\.{3,}$/.test(word);
        if (isBlankSlot) {
          return (
            <React.Fragment key={`w_${idx}`}>
              <span className="mx-1 inline-block rounded-xl border-2 border-dashed border-[#F59E0B] bg-[#FEF4C7] px-3 py-0.5 text-[#B45309]">
                {word}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        }

        const ruleClass = tajweed
          ? getTajweedClassForRule(detectWordTajweedRule(word))
          : '';

        return (
          <React.Fragment key={`w_${idx}`}>
            <span className={ruleClass}>{word}</span>
            {idx < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
      {typeof ayahNumber === 'number' && ayahNumber > 0 && (
        <>
          {' '}
          <span className="ayah-end-badge mx-1">
            {toArabicIndic(ayahNumber)}
          </span>
        </>
      )}
    </span>
  );
};
