import React, { useState } from 'react';
import { Check, Plus, Star, Trash2, Users, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AGE_MODES, getAgeModeConfig } from '../lib/rewards';
import { AVATAR_PALETTE } from '../lib/storage';
import type { AgeMode, MemberRole } from '../types/app';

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
  const { state, activeMember, selectMember, createMember, removeMember } =
    useApp();
  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('anak');
  const [ageMode, setAgeMode] = useState<AgeMode>('penjelajah');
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
      ageMode,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border-[3px] border-[#DAE6FC] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DAE6FC] bg-[#F0F6FF] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#2563EB]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="family-modal-title"
                className="font-display text-lg font-bold text-[#0F172A]"
              >
                Profil Anggota Keluarga
              </h2>
              <p className="text-xs text-[#475569]">
                Masing-masing punya mode usia, bintang & mutaba'ah sendiri
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal profil keluarga"
            className="rounded-full p-1.5 text-[#475569] hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5">
          {error && (
            <div className="mb-4 rounded-2xl border-2 border-[#F5C2C2] bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-semibold text-[#DC2626]">
              {error}
            </div>
          )}

          <div className="space-y-2.5">
            {state.members.map((member) => {
              const isActive = member.id === activeMember.id;
              const ageCfg = getAgeModeConfig(member.ageMode);
              return (
                <div
                  key={member.id}
                  className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-3 transition-colors ${
                    isActive
                      ? 'border-[#2563EB] bg-[#DBEAFE]/60'
                      : 'border-[#DAE6FC] bg-white hover:bg-[#F0F6FF]'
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
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white shadow-sm"
                      style={{ backgroundColor: member.avatarColor }}
                    >
                      {member.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#0F172A]">
                          {member.name}
                        </span>
                        <span className="rounded-full bg-[#F0F6FF] px-2 py-0.5 text-[11px] font-bold text-[#475569]">
                          {ROLE_LABELS[member.role]}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${ageCfg.bg} ${ageCfg.text}`}
                        >
                          {ageCfg.label}
                        </span>
                      </div>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-[#475569]">
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#B45309]">
                          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                          {member.stars ?? 0} bintang
                        </span>
                        <span>• Target {member.khatamTarget}x khatam</span>
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(member.id)}
                      aria-label={`Hapus ${member.name}`}
                      className="rounded-xl p-1.5 text-[#475569] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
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
            className="mt-5 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-4"
          >
            <h3 className="mb-3 font-display text-base font-bold text-[#0F172A]">
              Tambah Anggota Keluarga Baru
            </h3>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="member-name-input"
                  className="mb-1 block text-xs font-bold text-[#475569]"
                >
                  Nama Anggota
                </label>
                <input
                  id="member-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Ibu, Kakak Aisyah, Adik Umar"
                  className="w-full rounded-xl border-2 border-[#F6DFB0] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="member-role-select"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Peran
                  </label>
                  <select
                    id="member-role-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value as MemberRole)}
                    className="w-full rounded-xl border-2 border-[#F6DFB0] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
                  >
                    <option value="ayah">Ayah</option>
                    <option value="ibu">Ibu</option>
                    <option value="anak">Anak</option>
                    <option value="lainnya">Keluarga</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="member-age-select"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Mode Usia
                  </label>
                  <select
                    id="member-age-select"
                    value={ageMode}
                    onChange={(e) => setAgeMode(e.target.value as AgeMode)}
                    className="w-full rounded-xl border-2 border-[#F6DFB0] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
                  >
                    {AGE_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label} ({m.ageRange})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="member-khatam-select"
                  className="mb-1 block text-xs font-bold text-[#475569]"
                >
                  Target Khatam Ramadan
                </label>
                <select
                  id="member-khatam-select"
                  value={khatamTarget}
                  onChange={(e) => setKhatamTarget(Number(e.target.value))}
                  className="w-full rounded-xl border-2 border-[#F6DFB0] bg-white px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#2563EB]"
                >
                  <option value={1}>1x Khatam (1 Juz/hari)</option>
                  <option value={2}>2x Khatam (2 Juz/hari)</option>
                  <option value={3}>3x Khatam (3 Juz/hari)</option>
                </select>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold text-[#475569]">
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
                          ? 'scale-110 border-[#0F172A]'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="clay-btn-cta flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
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
