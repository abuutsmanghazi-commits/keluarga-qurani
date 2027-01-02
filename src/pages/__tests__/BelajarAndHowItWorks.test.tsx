import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../../App';

describe('Belajar page and Cara Kerja modal', () => {
  it('opens Cara Kerja modal from header and navigates to Belajar Hijaiyah & Adab', () => {
    render(<App />);

    // Click Cara Kerja button in header
    fireEvent.click(screen.getByRole('button', { name: /cara kerja aplikasi/i }));
    expect(screen.getByText(/cara kerja keluarga qur'ani/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /siap mulai belajar/i }));

    // Navigate to Belajar tab
    const belajarBtns = screen.getAllByRole('button', { name: /belajar/i });
    fireEvent.click(belajarBtns[0]);
    expect(screen.getByText(/kenal 29 huruf hijaiyah/i)).toBeInTheDocument();

    // Mark Alif learned -> updates counter 1/29
    fireEvent.click(screen.getByRole('button', { name: /tandai sudah dipelajari/i }));
    expect(screen.getByText(/1 dari 29 huruf sudah dipelajari/i)).toBeInTheDocument();

    // Switch to Adab tab
    fireEvent.click(screen.getByRole('button', { name: /adab al-qur’an & kuis/i }));
    expect(screen.getByText(/6 adab mulia bersama al-qur’an/i)).toBeInTheDocument();
  }, 15000);
});
