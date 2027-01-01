import React, { useState } from 'react';
import { Check, Plus, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AVATAR_PALETTE } from '../lib/storage';
import type { MemberRole } from '../types/app';

const ROLE_LABELS: Record<MemberRole, string> = {
  ayah: 'Ayah',
  ibu: 'Ibu',
  anak: 'Anak',
  lainnya: 'Keluarga',
};

interface Props {
  open: boolean;
  onClose: () => void;
}

export const FamilySwitcherModal: React.FC<Props> = ({ open, onClose }) => {
  const { state, activeMember, selectMember, createMember, removeMember } = useApp();
  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('ibu');
  const [khatamTarget, setKhatamTarget] = useState(1);
  const [avatarColor, setAvatarColor] = useState(AVATAR_PALETTE[1]);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Tuliskan nama anggota keluarga terlebih dahulu.');
      return;
    }
    createMember({
      name: name.trim(),
      role,
      avatarColor,
      khatamTarget,
    });
    setName('');
    setError(null);
  };

  const handleDelete = (memberId: string) => {
    const err = removeMember(memberId);
    setError(err ?? null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132520]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DCE4DC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DCE4DC] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF3EE] text-[#145346]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="family-modal-title"
                className="font-editorial text-lg font-semibold text-[#132520]"
              >
                Profil Anggota Keluarga
              </h2>
              <p className="text-xs text-[#526860]">
                Setiap anggota punya target khatam, mutaba'ah & skor game sendiri
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal profil keluarga"
            className="rounded-lg p-1.5 text-[#526860] hover:bg-[#EDF3EE] hover:text-[#132520]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5">
          {error && (
            <div className="mb-4 rounded-xl border border-[#B84233]/30 bg-[#FDF2F0] px-3.5 py-2.5 text-sm text-[#B84233]">
              {error}
            </div>
          )}

          <div className="space-y-2.5">
            {state.members.map((member) => {
              const isActive = member.id === activeMember.id;
              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-3 transition-colors ${
                    isActive
                      ? 'border-[#145346] bg-[#EDF3EE]/70'
                      : 'border-[#DCE4DC] bg-white hover:bg-[#F6F8F5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      selectMember(member.id);
                      setError(null);
                      onClose();
                    }}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#132520]">
                          {member.name}
                        </span>
                        <span className="rounded-full bg-[#F6F8F5] px-2 py-0.5 text-xs text-[#526860]">
                          {ROLE_LABELS[member.role]}
                        </span>
                      </div>
                      <p className="text-xs text-[#526860]">
                        Target {member.khatamTarget}x khatam Ramadan
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#145346] text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(member.id)}
                      aria-label={`Hapus ${member.name}`}
                      className="rounded-lg p-1.5 text-[#526860] hover:bg-[#FDF2F0] hover:text-[#B84233]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleAdd}
            className="mt-5 rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] p-4"
          >
            <h3 className="mb-3 text-sm font-semibold text-[#132520]">
              Tambah Anggota Keluarga Baru
            </h3>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="member-name-input"
                  className="mb-1 block text-xs font-medium text-[#526860]"
                >
                  Nama Anggota
                </label>
                <input
                  id="member-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Ibu, Kakak Aisyah, Adik Umar"
                  className="w-full rounded-lg border border-[#DCE4DC] bg-white px-3 py-2 text-sm text-[#132520] outline-none focus:border-[#145346]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="member-role-select"
                    className="mb-1 block text-xs font-medium text-[#526860]"
                  >
                    Peran
                  </label>
                  <select
                    id="member-role-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                    className="w-full rounded-lg border border-[#DCE4DC] bg-white px-3 py-2 text-sm text-[#132520] outline-none focus:border-[#145346]"
                  >
                    <option value="ayah">Ayah</option>
                    <option value="ibu">Ibu</option>
                    <option value="anak">Anak</option>
                    <option value="lainnya">Keluarga</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="member-khatam-select"
                    className="mb-1 block text-xs font-medium text-[#526860]"
                  >
                    Target Khatam
                  </label>
                  <select
                    id="member-khatam-select"
                    value={khatamTarget}
                    onChange={(e) => setKhatamTarget(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#DCE4DC] bg-white px-3 py-2 text-sm text-[#132520] outline-none focus:border-[#145346]"
                  >
                    <option value={1}>1x Khatam (1 Juz/hari)</option>
                    <option value={2}>2x Khatam (2 Juz/hari)</option>
                    <option value={3}>3x Khatam (3 Juz/hari)</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[#526860]">
                  Warna Penanda
                </span>
                <div className="flex gap-2">
                  {AVATAR_PALETTE.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setAvatarColor(color)}
                      aria-label={`Pilih warna ${color}`}
                      className={`h-7 w-7 rounded-full border-2 transition-transform ${
                        avatarColor === color
                          ? 'scale-110 border-[#132520]'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#145346] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036]"
              >
                <Plus className="h-4 w-4" />
                Tambah Anggota
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
