import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import { GamePage } from '../GamePage';

describe('Murottal audio and Family Pass-and-Play Turn Mode', () => {
  it(
    'plays per-ayah murottal audio and completes a 2-player pass-and-play family game',
    async () => {
      const playMock = vi.fn().mockResolvedValue(undefined);
      const pauseMock = vi.fn();
      const audioUrls: string[] = [];

      class MockAudio {
        src: string;
        currentTime = 0;
        onplaying: (() => void) | null = null;
        onended: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(url: string) {
          this.src = url;
          audioUrls.push(url);
        }
        play = playMock;
        pause = pauseMock;
      }

      vi.stubGlobal('Audio', MockAudio);

      render(
        <AppProvider>
          <GamePage />
        </AppProvider>
      );

      // Switch to Family Turn Mode
      fireEvent.click(
        screen.getByRole('button', { name: /bergiliran sekeluarga/i })
      );

      // Add Ibu quickly inline since default only has Ayah
      fireEvent.change(screen.getByPlaceholderText(/nama anggota/i), {
        target: { value: 'Ibu' },
      });
      fireEvent.click(screen.getByRole('button', { name: /tambah cepat/i }));

      // Pick Qari Al-Husary
      fireEvent.change(screen.getByLabelText(/pilih qari murottal/i), {
        target: { value: 'husary' },
      });

      // Pick 1 soal per pemain? Let's select 2 soal per pemain (default 2 -> 4 total turns)
      fireEvent.click(screen.getByRole('button', { name: /mulai latihan/i }));

      // Play through 4 turns (Ayah, Ibu, Ayah, Ibu)
      for (let turn = 0; turn < 4; turn++) {
        // Handover screen appears before each turn so phone can be passed
        const readyBtn = await screen.findByRole('button', {
          name: /siap, buka soal/i,
        });
        fireEvent.click(readyBtn);

        await waitFor(() => {
          expect(screen.getByTestId('game-prompt-arabic')).toBeInTheDocument();
        });

        // Test per-ayah audio playback on first turn
        if (turn === 0) {
          const audioBtn = screen.getByRole('button', {
            name: /putar murottal surat/i,
          });
          fireEvent.click(audioBtn);
          expect(playMock).toHaveBeenCalledTimes(1);
          expect(audioUrls[0]).toContain('Husary_128kbps');
        }

        const optionBtns = screen.getAllByTestId('game-option-btn');
        fireEvent.click(optionBtns[0]);
        const nextBtn = await screen.findByText(/giliran berikutnya|lihat hasil keluarga/i);
        fireEvent.click(nextBtn);
      }

      // Family result screen
      expect(await screen.findByText(/hasil main bersama keluarga/i)).toBeInTheDocument();
      expect(screen.getByTestId('family-result-board')).toHaveTextContent('Ayah');
      expect(screen.getByTestId('family-result-board')).toHaveTextContent('Ibu');

      // Log to all players' Mutaba'ah
      const logAllBtn = screen.getByRole('button', {
        name: /catat ke mutaba'ah semua pemain/i,
      });
      fireEvent.click(logAllBtn);
      expect(screen.getByText(/tercatat ke mutaba'ah semua pemain/i)).toBeInTheDocument();

      vi.unstubAllGlobals();
    },
    15000
  );
});
