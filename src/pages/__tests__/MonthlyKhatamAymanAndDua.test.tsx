import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import {
  AYMAN_SUWAID_PLAYLIST_URL,
  HIJAIYAH_LETTERS,
} from '../../data/hijaiyah';
import {
  getDaysInMonth,
  HIJRI_MONTHS,
  MASEHI_MONTHS,
} from '../../lib/calendar-months';
import { pickEnergeticMaleArabicVoice } from '../../lib/dua-audio';
import { calculateKhatamPlan } from '../../lib/ramadan-math';
import { BelajarPage } from '../BelajarPage';
import { DoaPage } from '../DoaPage';
import { KhatamPage } from '../KhatamPage';

describe('Monthly Hijri/Masehi Khatam, Syaikh Ayman Suwaid Makhraj & Energetic Male Dua Voice', () => {
  it('supports all 12 Hijri & 12 Masehi months with isolated per-month Khatam progress', () => {
    expect(HIJRI_MONTHS).toHaveLength(12);
    expect(MASEHI_MONTHS).toHaveLength(12);
    expect(getDaysInMonth('masehi', 2, 2028)).toBe(29);
    expect(getDaysInMonth('masehi', 2, 2027)).toBe(28);
    expect(calculateKhatamPlan(1, undefined, 31).pagesPerDay).toBe(20);
    expect(calculateKhatamPlan(1, undefined, 28).pagesPerDay).toBe(22);

    render(
      <AppProvider>
        <KhatamPage onLaunchGame={() => {}} onOpenMushafPage={() => {}} />
      </AppProvider>
    );

    // Default month is Ramadan 1448 H
    expect(screen.getByText(/target khatam ramadan 1448 h/i)).toBeInTheDocument();

    // Mark page 1 complete in Ramadan
    fireEvent.click(
      screen.getByRole('button', { name: /selesai baca 1 halaman/i })
    );
    expect(screen.getByText(/1 \/ 604 halaman selesai/i)).toBeInTheDocument();

    // Switch to Syawal (Hijri month 10) -> starts fresh at 0/604
    const monthSelect = screen.getByLabelText(/^pilih bulan$/i);
    fireEvent.change(monthSelect, { target: { value: '10' } });
    expect(screen.getByText(/target khatam syawal 1448 h/i)).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 604 halaman selesai/i)).toBeInTheDocument();

    // Switch to Masehi calendar -> pick Januari (31 days)
    fireEvent.click(screen.getByRole('button', { name: /^masehi$/i }));
    fireEvent.change(screen.getByLabelText(/^pilih bulan$/i), {
      target: { value: '1' },
    });
    expect(screen.getByText(/januari/i, { selector: 'h1' })).toBeInTheDocument();
    expect(screen.getByText(/\(31 hari\)/i)).toBeInTheDocument();

    // Switch back to Hijriyah Ramadan -> page 1 checkmark is still preserved!
    fireEvent.click(screen.getByRole('button', { name: /^hijriyah$/i }));
    expect(screen.getByText(/1 \/ 604 halaman selesai/i)).toBeInTheDocument();
  });

  it('maps all 29 Hijaiyah letters to Syaikh Ayman Suwaid videos and toggles offline anatomy SVG', () => {
    expect(AYMAN_SUWAID_PLAYLIST_URL).toContain(
      'PLAlKX7OdTPPbUICvGO1w_xFGorWbtBWLu'
    );
    expect(HIJAIYAH_LETTERS).toHaveLength(29);
    for (const letter of HIJAIYAH_LETTERS) {
      expect(letter.youtubeVideoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
    }

    render(
      <AppProvider>
        <BelajarPage />
      </AppProvider>
    );

    // Default video mode shows embedded Syaikh Ayman Suwaid video for Alif
    const iframe = screen.getByTitle(
      /latihan pengucapan huruf alif — syaikh prof\. dr\. aiman rusydi suwaid/i
    );
    expect(iframe).toHaveAttribute(
      'src',
      expect.stringContaining('youtube-nocookie.com/embed/')
    );

    // Switch to Offline Anatomy SVG Diagram
    fireEvent.click(
      screen.getByRole('button', { name: /diagram anatomi offline/i })
    );
    expect(
      screen.getByRole('img', { name: /diagram anatomi makhraj huruf alif/i })
    ).toBeInTheDocument();
  });

  it('prefers energetic male Arabic voices and exposes Laki-laki Semangat toggle on DoaPage', () => {
    const fakeVoices = [
      { name: 'Microsoft Zariyah Online (Natural)', lang: 'ar-SA' },
      { name: 'Microsoft Hamed Online (Natural)', lang: 'ar-SA' },
    ] as SpeechSynthesisVoice[];

    const originalSpeech = window.speechSynthesis;
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: vi.fn(() => fakeVoices),
        cancel: vi.fn(),
        speak: vi.fn(),
      },
    });

    try {
      const chosen = pickEnergeticMaleArabicVoice();
      expect(chosen?.name).toContain('Hamed');
    } finally {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: originalSpeech,
      });
    }

    render(
      <AppProvider>
        <DoaPage />
      </AppProvider>
    );

    const semangatBtn = screen.getByRole('button', {
      name: /laki-laki semangat/i,
    });
    const pelanBtn = screen.getByRole('button', { name: /pelan anak/i });
    expect(semangatBtn).toHaveAttribute('aria-pressed', 'true');
    expect(pelanBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(pelanBtn);
    expect(pelanBtn).toHaveAttribute('aria-pressed', 'true');
    expect(semangatBtn).toHaveAttribute('aria-pressed', 'false');
  });
});
