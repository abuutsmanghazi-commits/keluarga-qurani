import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DUA_CATEGORY_LABELS,
  RAMADAN_DUAS,
  type DuaCategory,
} from '../data/ramadan-duas';

const CATEGORIES: Array<{ id: 'semua' | DuaCategory; label: string }> = [
  { id: 'semua', label: `Semua (${RAMADAN_DUAS.length})` },
  { id: 'harian', label: DUA_CATEGORY_LABELS.harian },
  { id: 'puasa', label: DUA_CATEGORY_LABELS.puasa },
  { id: 'lailatul_qadar', label: DUA_CATEGORY_LABELS.lailatul_qadar },
  { id: 'quran', label: DUA_CATEGORY_LABELS.quran },
  { id: 'dzikir', label: DUA_CATEGORY_LABELS.dzikir },
];

export const DoaPage: React.FC = () => {
  const { arabicSizeClass } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'semua' | DuaCategory>(
    'semua'
  );
  const [counts, setCounts] = useState<Record<string, number>>({});

  const visibleDuas =
    selectedCategory === 'semua'
      ? RAMADAN_DUAS
      : RAMADAN_DUAS.filter((d) => d.category === selectedCategory);

  const incrementCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const resetCount = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full bg-[#FCE7F3] px-3 py-0.5 text-xs font-extrabold text-[#B81F64]">
          24 DOA POPULER ANAK & RAMADAN
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          Doa Harian & Dzikir Ramadan
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-[#475569]">
          Lengkap dengan tulisan Arab jelas, latin, arti, rujukan hadits, dan
          penghitung tasbih interaktif.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori doa">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'border-2 border-[#DAE6FC] bg-white text-[#475569] hover:bg-[#DBEAFE] hover:text-[#1842B4]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visibleDuas.map((dua, idx) => {
          const count = counts[dua.id] ?? 0;
          const reachedTarget = count >= dua.targetCount;

          return (
            <article key={dua.id} className="clay-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1842B4]">
                      {DUA_CATEGORY_LABELS[dua.category]}
                    </span>
                    <span className="text-[11px] font-bold text-[#64748B]">
                      Doa {idx + 1} dari {visibleDuas.length}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-[#0F172A]">
                    {dua.title}
                  </h2>
                </div>

                {dua.targetCount > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => incrementCount(dua.id)}
                      aria-label={`Hitung dzikir ${dua.title}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold tabular-nums transition-colors ${
                        reachedTarget
                          ? 'bg-[#22C55E] text-white'
                          : 'bg-[#FEF4C7] text-[#B45309] hover:bg-[#FDE68A]'
                      }`}
                    >
                      {reachedTarget && <CheckCircle2 className="h-4 w-4" />}
                      {count} / {dua.targetCount}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetCount(dua.id)}
                      aria-label={`Reset hitungan ${dua.title}`}
                      className="rounded-full border-2 border-[#DAE6FC] p-2 text-[#475569] hover:bg-[#F0F6FF]"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <p
                dir="rtl"
                lang="ar"
                className={`arabic-text ${arabicSizeClass} mt-4 rounded-3xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-5 py-4 text-right text-[#0F172A]`}
              >
                {dua.arabic}
              </p>

              <p className="mt-3 text-sm font-bold italic text-[#137336]">
                {dua.latin}
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-[#0F172A]">
                {dua.translation}
              </p>
              <p className="mt-2.5 text-xs font-semibold text-[#64748B]">
                Rujukan: {dua.source}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
