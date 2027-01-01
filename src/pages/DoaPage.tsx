import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DUA_CATEGORY_LABELS,
  RAMADAN_DUAS,
  type DuaCategory,
} from '../data/ramadan-duas';

const CATEGORIES: Array<{ id: 'semua' | DuaCategory; label: string }> = [
  { id: 'semua', label: 'Semua' },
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
        <h1 className="font-editorial text-2xl font-bold text-[#132520]">
          Doa & Dzikir Ramadan
        </h1>
        <p className="mt-1 text-sm text-[#526860]">
          Bacaan inti dari sahur, berbuka, tadarus keluarga, hingga 10 malam terakhir.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kategori doa">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#145346] text-white'
                  : 'border border-[#DCE4DC] bg-white text-[#526860] hover:bg-[#EDF3EE] hover:text-[#132520]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visibleDuas.map((dua) => {
          const count = counts[dua.id] ?? 0;
          const reachedTarget = count >= dua.targetCount;

          return (
            <article
              key={dua.id}
              className="rounded-2xl border border-[#DCE4DC] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-lg bg-[#EDF3EE] px-2.5 py-0.5 text-xs font-medium text-[#145346]">
                    {DUA_CATEGORY_LABELS[dua.category]}
                  </span>
                  <h2 className="mt-1.5 font-editorial text-lg font-semibold text-[#132520]">
                    {dua.title}
                  </h2>
                </div>

                {dua.targetCount > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => incrementCount(dua.id)}
                      aria-label={`Hitung dzikir ${dua.title}`}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors ${
                        reachedTarget
                          ? 'bg-[#1B7A56] text-white'
                          : 'bg-[#FBF4E4] text-[#8A6118] hover:bg-[#f4e6c4]'
                      }`}
                    >
                      {reachedTarget && <CheckCircle2 className="h-4 w-4" />}
                      {count} / {dua.targetCount}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetCount(dua.id)}
                      aria-label={`Reset hitungan ${dua.title}`}
                      className="rounded-xl border border-[#DCE4DC] p-2 text-[#526860] hover:bg-[#F6F8F5]"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <p
                dir="rtl"
                lang="ar"
                className={`arabic-text ${arabicSizeClass} mt-4 rounded-xl bg-[#F6F8F5] px-4 py-4 text-right text-[#132520]`}
              >
                {dua.arabic}
              </p>

              <p className="mt-3 text-sm italic text-[#145346]">{dua.latin}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#132520]">
                {dua.translation}
              </p>
              <p className="mt-2.5 text-xs text-[#526860]">Rujukan: {dua.source}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
