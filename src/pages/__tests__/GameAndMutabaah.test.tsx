import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import { GamePage } from '../GamePage';
import { MutabaahPage } from '../MutabaahPage';

describe('GamePage and MutabaahPage integration', () => {
  it(
    'runs a 5-question offline Juz 30 Sambung Ayat game and logs result to Mutabaah',
    async () => {
      render(
        <AppProvider>
          <GamePage />
        </AppProvider>
      );

      // Start default Sambung Ayat (5 questions, Juz 30 offline)
      fireEvent.click(screen.getByRole('button', { name: /mulai latihan/i }));

      // Answer 5 questions
      for (let i = 0; i < 5; i++) {
        await waitFor(() => {
          expect(screen.getByTestId('game-prompt-arabic')).toBeInTheDocument();
        });
        const optionButtons = screen.getAllByTestId('game-option-btn');
        fireEvent.click(optionButtons[0]);
        const nextBtn = await screen.findByText(/soal berikutnya|lihat hasil/i);
        fireEvent.click(nextBtn);
      }

      // Result screen appears with one-tap Catat ke Mutaba'ah
      const logBtn = await screen.findByText(/catat ke mutaba'ah hari ini/i);
      fireEvent.click(logBtn);

      expect(screen.getByText(/tercatat ke mutaba'ah/i)).toBeInTheDocument();
    },
    15000
  );

  it('toggles Ramadan checklist items and shows Perlu Ulang surah in priority list', () => {
    render(
      <AppProvider>
        <MutabaahPage onLaunchGame={() => {}} />
      </AppProvider>
    );

    const puasaCheckbox = screen.getByRole('checkbox', { name: /puasa ramadan/i });
    expect(puasaCheckbox).not.toBeChecked();
    fireEvent.click(puasaCheckbox);
    expect(puasaCheckbox).toBeChecked();

    // Log a surah marked Perlu Ulang
    fireEvent.change(screen.getByLabelText(/pilih surat/i), {
      target: { value: '78' },
    });
    fireEvent.click(screen.getByRole('button', { name: /perlu ulang/i }));
    fireEvent.change(screen.getByLabelText(/catatan murajaah/i), {
      target: { value: 'Ayat 18-20 sering tertukar' },
    });
    fireEvent.click(screen.getByRole('button', { name: /simpan catatan murajaah/i }));

    expect(screen.getByTestId('priority-ulang-list')).toHaveTextContent("An-Naba'");
    expect(screen.getByTestId('priority-ulang-list')).toHaveTextContent('Ayat 18-20 sering tertukar');
  });
});
