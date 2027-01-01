import React, { useState } from 'react';
import { Clock, Lock, ShieldCheck, Unlock, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenBackup: () => void;
  onResetSessionTimer: () => void;
}

const PRESET_MINUTES = [0, 5, 10, 15, 20, 30, 45, 60];

export const ParentControlModal: React.FC<Props> = ({
  open,
  onClose,
  onOpenBackup,
  onResetSessionTimer,
}) => {
  const {
    playtimeLimitMinutes,
    setPlaytimeLimitMinutes,
    autoPlayAudio,
    setAutoPlayAudio,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [customMin, setCustomMin] = useState(
    playtimeLimitMinutes > 0 ? String(playtimeLimitMinutes) : ''
  );

  if (!open) return null;

  const handleClose = () => {
    setUnlocked(false);
    setGateInput('');
    setGateError(false);
    onClose();
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateInput.trim() === '12') {
      setUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const handleApplyCustom = () => {
    const n = Number(customMin);
    if (Number.isFinite(n) && n >= 1) {
      setPlaytimeLimitMinutes(n);
      onResetSessionTimer();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border-[3px] border-[#DAE6FC] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DAE6FC] bg-[#FFF7E6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF4C7] text-[#B45309]">
              {unlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <h2
                id="parent-modal-title"
                className="font-display text-lg font-bold text-[#0F172A]"
              >
                Area Orang Tua
              </h2>
              <p className="text-xs text-[#475569]">
                Atur durasi bermain anak, audio & cadangan data
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup area orang tua"
            className="rounded-full p-1.5 text-[#475569] hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="rounded-2xl border-2 border-[#DAE6FC] bg-[#F0F6FF] p-4 text-center">
                <p className="text-xs font-bold text-[#1842B4]">
                  Verifikasi Khusus Ayah / Bunda
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#0F172A]">
                  Berapakah 7 + 5 ?
                </p>
                <input
                  type="number"
                  value={gateInput}
                  onChange={(e) => setGateInput(e.target.value)}
                  placeholder="Masukkan jawaban..."
                  aria-label="Jawaban verifikasi orang tua"
                  className="mt-3 w-full rounded-xl border-2 border-[#C7DAFA] bg-white px-3 py-2.5 text-center text-base font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
                />
                {gateError && (
                  <p className="mt-2 text-xs font-semibold text-[#DC2626]">
                    Jawaban belum tepat. Coba hitung lagi ya, Ayah/Bunda.
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="clay-btn-primary w-full py-2.5 text-sm"
              >
                Buka Area Orang Tua
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Playtime limit */}
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#2563EB]" />
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Batas Durasi Bermain Anak
                  </h3>
                </div>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Saat waktu habis, aplikasi mengingatkan anak dengan lembut untuk
                  istirahat.
                </p>

                <div className="mt-3 grid grid-cols-4 gap-2">
                  {PRESET_MINUTES.map((min) => {
                    const active = playtimeLimitMinutes === min;
                    return (
                      <button
                        key={min}
                        type="button"
                        onClick={() => {
                          setPlaytimeLimitMinutes(min);
                          onResetSessionTimer();
                        }}
                        className={`rounded-xl border-2 py-2 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-[#DAE6FC] bg-[#F0F6FF] text-[#1842B4] hover:border-[#2563EB]'
                        }`}
                      >
                        {min === 0 ? 'Bebas' : `${min} mnt`}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={customMin}
                    onChange={(e) => setCustomMin(e.target.value)}
                    placeholder="Menit kustom"
                    className="flex-1 rounded-xl border-2 border-[#DAE6FC] bg-[#F0F6FF] px-3 py-2 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCustom}
                    className="rounded-xl bg-[#FFA200] px-4 py-2 text-xs font-bold text-[#2B1A00] hover:bg-[#FFAE1A]"
                  >
                    Atur
                  </button>
                </div>
              </div>

              {/* Auto-play audio toggle */}
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#DAE6FC] bg-[#F0F6FF] p-3.5">
                <div className="flex items-center gap-2.5">
                  <Volume2 className="h-5 w-5 text-[#2563EB]" />
                  <div>
                    <div className="text-sm font-bold text-[#0F172A]">
                      Putar Murottal Otomatis saat Benar
                    </div>
                    <div className="text-xs text-[#475569]">
                      Bacakan ayat otomatis setelah anak menjawab tepat
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoPlayAudio}
                  onChange={(e) => setAutoPlayAudio(e.target.checked)}
                  className="h-5 w-5 accent-[#2563EB]"
                />
              </label>

              {/* Backup shortcut */}
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenBackup();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#2563EB] bg-white px-4 py-2.5 text-sm font-bold text-[#2563EB] hover:bg-[#DBEAFE]"
              >
                <ShieldCheck className="h-4 w-4" />
                Cadangkan / Pulihkan Data Keluarga (.json)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
