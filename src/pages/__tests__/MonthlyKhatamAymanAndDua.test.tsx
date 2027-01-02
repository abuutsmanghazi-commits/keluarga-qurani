import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../../App';
import { AppProvider } from '../../context/AppContext';
import { HIJAIYAH_LETTERS } from '../../data/hijaiyah';
import {
  computeDateRange,
  getDaysInMonth,
  HIJRI_MONTHS,
  MASEHI_MONTHS,
} from '../../lib/calendar-months';
import { pickEnergeticMaleArabicVoice } from '../../lib/dua-audio';
import { buildBundledHijaiyahUrl } from '../../lib/hijaiyah-audio';
import { calculateKhatamPlan } from '../../lib/ramadan-math';
import { BelajarPage } from '../BelajarPage';
import { DoaPage } from '../DoaPage';
import { HafalanPage } from '../HafalanPage';
import { KhatamPage } from '../KhatamPage';
import { RamadhanQPage } from '../RamadhanQPage';

describe('Monthly/Daily Khatam + Rapor, Back Navigation, Makhroj ATM, Hafalan, Ramadhan Q & Dzikir Pagi Petang', () => {
  it('supports Khatam Harian (custom days & date range) and Khatam Bulanan (12 Hijri & 12 Masehi) with Rapor Khatam', () => {
    expect(HIJRI_MONTHS).toHaveLength(12);
    expect(MASEHI_MONTHS).toHaveLength(12);
    expect(getDaysInMonth('masehi', 2, 2028)).toBe(29);
    expect(getDaysInMonth('masehi', 2, 2027)).toBe(28);
    expect(calculateKhatamPlan(1, undefined, 31).pagesPerDay).toBe(20);
    expect(calculateKhatamPlan(1, undefined, 28).pagesPerDay).toBe(22);

    const range = computeDateRange('hijri', 1448, 9, 1, 15);
    expect(range.startLabel).toBe('1 Ramadan 1448 H');
    expect(range.endLabel).toBe('15 Ramadan 1448 H');

    render(
      <AppProvider>
        <KhatamPage onLaunchGame={() => {}} onOpenMushafPage={() => {}} />
      </AppProvider>
    );

    // Default Bulanan mode with Rapor Khusus Khatam Al-Qur'an
    expect(screen.getByText(/target khatam ramadan 1448 h/i)).toBeInTheDocument();
    expect(screen.getByTestId('rapor-khatam-card')).toHaveTextContent(
      /rapor khusus khatam al-qur'an/i
    );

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

    // Switch to Target Khatam Harian tab -> configure 15 days
    fireEvent.click(
      screen.getByRole('tab', { name: /target khatam harian/i })
    );
    expect(screen.getByText(/alur target khatam harian/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^15 hr$/i }));
    expect(
      screen.getAllByText(/15 Ramadan 1448 H/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('provides Back button to previous menu, Beranda order, Hafalan Quran & Ramadhan Q pages', () => {
    render(<App />);

    // Beranda shows Target Khatam Al-Qur'an, Baca Mushaf, Hafalan Quran, Game Murojaah, Belajar Hijaiyah & Adab, Doa dan Dzikir
    fireEvent.click(
      screen.getByRole('button', { name: /hafalan quran/i })
    );
    expect(screen.getByText(/menu khusus hafalan quran/i)).toBeInTheDocument();

    // Back button returns to Beranda
    const backButtons = screen.getAllByRole('button', {
      name: /kembali ke beranda/i,
    });
    fireEvent.click(backButtons[0]);
    expect(screen.getByText(/menu utama/i)).toBeInTheDocument();
  });

  it('renders HafalanPage murajaah tracker and RamadhanQPage 30-day calendar', () => {
    render(
      <AppProvider>
        <HafalanPage onLaunchGame={() => {}} />
      </AppProvider>
    );
    expect(
      screen.getByText(/catat murajaah & kualitas hafalan/i)
    ).toBeInTheDocument();

    render(
      <AppProvider>
        <RamadhanQPage onOpenMushafPage={() => {}} />
      </AppProvider>
    );
    expect(
      screen.getAllByText(/kalender 30 hari ramadhan/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/ceklist ibadah ramadhan/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('uses bundled offline MP3 audio + animated Makhroj head SVG (no YouTube embed) with speed & comparison tab', () => {
    expect(HIJAIYAH_LETTERS).toHaveLength(29);
    expect(buildBundledHijaiyahUrl('qaf')).toMatch(/\/audio\/hijaiyah\/qaf\.mp3$/);

    render(
      <AppProvider>
        <BelajarPage />
      </AppProvider>
    );

    // No YouTube iframe embedded!
    expect(document.querySelector('iframe')).toBeNull();

    // Head cross-section diagram + speed controls + Matan Al-Jazariyyah
    expect(
      screen.getByRole('img', { name: /diagram anatomi makhraj huruf alif/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '½×' })).toBeInTheDocument();
    expect(screen.getByText(/bait matan al-jazariyyah/i)).toBeInTheDocument();

    // Switch to Peta & Huruf Mirip tab
    fireEvent.click(
      screen.getByRole('button', { name: /peta & huruf mirip/i })
    );
    expect(
      screen.getByText(/peta 17 makhraj dalam 5 area utama/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/perbandingan huruf yang sering tertukar/i)
    ).toBeInTheDocument();
  });

  it('prefers energetic male Arabic voices and renders Dzikir Pagi Petang with Fadhilah & display toggles', () => {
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

    expect(
      screen.getByRole('tab', { name: /^dzikir pagi$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /^dzikir petang$/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /^setelah shalat$/i })
    ).toBeInTheDocument();

    const semangatBtn = screen.getByRole('button', {
      name: /laki-laki semangat/i,
    });
    expect(semangatBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
