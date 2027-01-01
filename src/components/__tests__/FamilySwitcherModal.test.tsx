import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AppProvider } from '../../context/AppContext';
import { FamilySwitcherModal } from '../FamilySwitcherModal';

describe('FamilySwitcherModal', () => {
  it('adds a new family member and blocks deleting the last remaining member', () => {
    render(
      <AppProvider>
        <FamilySwitcherModal open={true} onClose={() => {}} />
      </AppProvider>
    );

    // Initially only default Ayah exists; trying to delete must show guard error
    const deleteBtn = screen.getByRole('button', { name: /hapus ayah/i });
    fireEvent.click(deleteBtn);
    expect(screen.getByText(/minimal harus ada 1 profil/i)).toBeInTheDocument();

    // Add Ibu
    fireEvent.change(screen.getByLabelText(/nama anggota/i), {
      target: { value: 'Ibu' },
    });
    fireEvent.change(screen.getByLabelText(/peran/i), {
      target: { value: 'ibu' },
    });
    fireEvent.click(screen.getByRole('button', { name: /tambah anggota/i }));

    expect(screen.getByRole('button', { name: /hapus ibu/i })).toBeInTheDocument();
  });
});
