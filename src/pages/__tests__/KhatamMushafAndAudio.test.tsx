import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import juz30Raw from '../../data/juz30.json';
import { AppProvider } from '../../context/AppContext';
import { splitArabicWords } from '../../lib/dua-audio';
import { checkAnswer, generateQuestions } from '../../lib/game-engine';
import { buildAymanSuwaidLetterUrl } from '../../lib/hijaiyah-audio';
import { getJuzForPage, getPageRangeForJuz } from '../../lib/quran-service';
import {
  detectWordTajweedRule,
  doesTranscriptMatchAyah,
} from '../../lib/tajweed-highlighter';
import type { SurahData } from '../../types/app';
import { BelajarPage } from '../BelajarPage';
import { DoaPage } from '../DoaPage';
import { KhatamPage } from '../KhatamPage';
import { MushafPage } from '../MushafPage';

const juz30 = juz30Raw as Record<string, SurahData>;

describe('Khatam per-page, Mushaf Madinah 30 Juz, Makhraj diagram, Dua per-word & Susun Urutan Ayat', () => {
  it('tracks Khatam completion page-by-page and supports switching to 5-prayer checkboxes', () => {
    render(
      <AppProvider>
        <KhatamPage onLaunchGame={() => {}} onOpenMushafPage={() => {}} />
      </AppProvider>
    );

    expect(screen.getByText(/0 \/ 604 halaman selesai/i)).toBeInTheDocument();

    // Complete 1 page via quick CTA
    fireEvent.click(
      screen.getByRole('button', { name: /selesai baca 1 halaman/i })
    );
    expect(screen.getByText(/1 \/ 604 halaman selesai/i)).toBeInTheDocument();

    // Toggle page 2 directly in the page grid
    fireEvent.click(screen.getByRole('button', { name: /^centang halaman 2$/i }));
    expect(screen.getByText(/2 \/ 604 halaman selesai/i)).toBeInTheDocument();

    // Switch to 5-prayer mode
    fireEvent.click(
      screen.getByRole('button', { name: /centang 5 waktu shalat/i })
    );
    expect(screen.getByText('Subuh')).toBeInTheDocument();
    expect(screen.getByText('Maghrib')).toBeInTheDocument();
  });

  it('loads Mushaf Madinah page 1 offline fallback and lets user mark page read', async () => {
    render(
      <AppProvider>
        <MushafPage initialPage={1} />
      </AppProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('mushaf-sheet')).toHaveTextContent('Al-Fatihah');
    });

    // Official font switcher (Madinah Utsmani vs LPMQ Kemenag) & legal source badge
    const lpmqBtn = screen.getByRole('button', { name: /lpmq kemenag/i });
    fireEvent.click(lpmqBtn);
    expect(lpmqBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('mushaf-legal-attribution')).toHaveTextContent(
      /tanzil\.net/i
    );
    expect(screen.getByTestId('mushaf-legal-attribution')).toHaveTextContent(
      /kemenag ri/i
    );

    fireEvent.click(
      screen.getByRole('button', { name: /tandai selesai baca hal\. 1/i })
    );
    expect(
      screen.getByRole('button', { name: /halaman 1 selesai dibaca/i })
    ).toBeInTheDocument();

    // HafalanKu features: Tajwid Warna, Mode Hafalan, Catatan Halaman, Peta Hafalan & Kekuatan Halaman
    expect(detectWordTajweedRule('إِنَّ')).toBe('ghunnah');
    expect(detectWordTajweedRule('أَحَدْ')).toBe('qalqalah');
    expect(
      doesTranscriptMatchAyah(
        'الحمد لله رب العالمين',
        'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ'
      )
    ).toBe(true);

    // Tajwid Warna is active by default (QCF v4 COLRv1) & toggles cleanly
    expect(screen.getByTestId('tajweed-legend')).toBeInTheDocument();
    const tajwidBtn = screen.getByRole('button', { name: /tajwid warna/i });
    expect(tajwidBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(tajwidBtn);
    expect(tajwidBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(tajwidBtn);
    expect(screen.getByTestId('tajweed-legend')).toBeInTheDocument();

    // Mode Baca Penuh hides toolbar cleanly and restores it
    const focusBtn = screen.getByRole('button', { name: /mode baca penuh/i });
    fireEvent.click(focusBtn);
    expect(
      screen.getByRole('button', { name: /tampilkan pengaturan/i })
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /tampilkan pengaturan/i })
    );

    const hiddenBtn = screen.getByRole('button', {
      name: /sembunyikan ayat/i,
    });
    fireEvent.click(hiddenBtn);
    expect(hiddenBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: /peta hafalan/i }));
    expect(screen.getByTestId('mushaf-memorization-map')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /catatan hal\. 1/i }));
    const noteBox = screen.getByLabelText(/catatan khusus halaman 1/i);
    fireEvent.change(noteBox, { target: { value: 'Jaga mad akhir ayat 7' } });
    expect(noteBox).toHaveValue('Jaga mad akhir ayat 7');
  });

  it('renders interactive Makharijul Huruf SVG diagram and Ayman Suwaid audio paths', () => {
    expect(buildAymanSuwaidLetterUrl('qaf', 'fathah')).toMatch(
      /\/audio\/ayman-suwaid\/qaf-fathah\.mp3$/
    );
    expect(getJuzForPage(582)).toBe(30);
    expect(getPageRangeForJuz(30)).toEqual({ start: 582, end: 604 });

    render(
      <AppProvider>
        <BelajarPage />
      </AppProvider>
    );

    expect(screen.getByTestId('makhraj-diagram')).toHaveTextContent(/al-jauf/i);
  });

  it('splits Duas into tappable words and exposes Putar Per Kata control', () => {
    const words = splitArabicWords('ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ');
    expect(words).toHaveLength(4);

    render(
      <AppProvider>
        <DoaPage />
      </AppProvider>
    );

    expect(
      screen.getByRole('button', {
        name: /putar per kata doa berbuka puasa \(shahih\)/i,
      })
    ).toBeInTheDocument();
  });

  it('generates Susun Urutan Ayat questions and checks exact verse order', () => {
    const qs = generateQuestions({
      mode: 'susun_ayat',
      surahs: [juz30['112'], juz30['114']],
      count: 3,
    });
    expect(qs.length).toBeGreaterThanOrEqual(2);
    for (const q of qs) {
      expect(q.mode).toBe('susun_ayat');
      expect(q.chunks!.length).toBeGreaterThanOrEqual(3);
      expect(checkAnswer(q, q.correctChunks!)).toBe(true);
      expect(checkAnswer(q, [...q.correctChunks!].reverse())).toBe(false);
    }
  });
});
