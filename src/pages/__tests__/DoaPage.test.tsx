import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import { DoaPage } from '../DoaPage';

describe('DoaPage', () => {
  it('filters Ramadan duas by category and increments/resets tasbih counter', () => {
    render(
      <AppProvider>
        <DoaPage />
      </AppProvider>
    );

    expect(screen.getByText(/doa berbuka puasa \(shahih\)/i)).toBeInTheDocument();

    // Filter to Lailatul Qadar
    fireEvent.click(screen.getByRole('button', { name: /^lailatul qadar$/i }));
    expect(screen.getByText(/doa malam lailatul qadar/i)).toBeInTheDocument();

    // Increment tasbih counter on Lailatul Qadar dua (target 33)
    const countBtn = screen.getByRole('button', { name: /hitung dzikir doa malam lailatul qadar/i });
    fireEvent.click(countBtn);
    fireEvent.click(countBtn);
    expect(countBtn).toHaveTextContent('2 / 33');

    const resetBtn = screen.getByRole('button', { name: /reset hitungan doa malam lailatul qadar/i });
    fireEvent.click(resetBtn);
    expect(countBtn).toHaveTextContent('0 / 33');
  });
});
