import React from 'react';
import { Download, RefreshCw, Share, Smartphone, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  isIos: boolean;
  canPromptNative: boolean;
  onTriggerNativeInstall: () => void;
}

export const InstallPwaModal: React.FC<Props> = ({
  open,
  onClose,
  isIos,
  canPromptNative,
  onTriggerNativeInstall,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-pwa-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border-[3px] border-[#DAE6FC] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#2563EB] to-[#1842B4] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FDE68A] text-[#5A3D00]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="install-pwa-title"
                className="font-display text-lg font-bold leading-tight"
              >
                Install Keluarga Qur'ani ke HP
              </h2>
              <p className="text-xs text-[#DBEAFE]">
                Ringan, layar penuh seperti aplikasi & update otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan install"
            className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 bg-[#F0F6FF] p-5 text-xs leading-relaxed text-[#334155]">
          {canPromptNative && (
            <div className="rounded-2xl border-2 border-[#86EFAC] bg-[#F0FDF4] p-4 text-center">
              <p className="font-bold text-[#14532D]">
                Perangkat Anda mendukung pemasangan langsung 1 klik!
              </p>
              <button
                type="button"
                onClick={onTriggerNativeInstall}
                className="clay-btn-cta mt-3 inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                <Download className="h-4 w-4" />
                Install Sekarang
              </button>
            </div>
          )}

          {isIos ? (
            <div className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                Cara Pasang di iPhone / iPad (Safari):
              </h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 font-semibold">
                <li>
                  Ketuk tombol{' '}
                  <span className="inline-flex items-center gap-1 rounded bg-[#DBEAFE] px-1.5 py-0.5 text-[#1842B4]">
                    <Share className="h-3 w-3" /> Bagikan (Share)
                  </span>{' '}
                  di bagian bawah layar Safari.
                </li>
                <li>
                  Geser ke bawah lalu pilih{' '}
                  <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong>.
                </li>
                <li>
                  Ketuk <strong>Tambah</strong> — ikon Keluarga Qur'ani langsung
                  muncul di layar utama HP Anda!
                </li>
              </ol>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                Cara Pasang di Android (Chrome / Edge):
              </h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 font-semibold">
                <li>
                  Ketuk menu <strong>titik tiga (⋮)</strong> di pojok kanan atas
                  browser Chrome.
                </li>
                <li>
                  Pilih <strong>"Instal aplikasi"</strong> atau{' '}
                  <strong>"Tambahkan ke layar utama"</strong>.
                </li>
                <li>
                  Ketuk <strong>Instal</strong> — aplikasi langsung tampil
                  layar penuh tanpa address bar!
                </li>
              </ol>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-3 text-[#78350F]">
            <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <p className="font-semibold">
              <strong>Auto-Update Otomatis:</strong> Setiap ada fitur atau
              perbaikan baru, aplikasi akan mengunduh pembaruan secara otomatis
              saat HP tersambung internet tanpa perlu install ulang — dan semua
              data hafalan/khatam keluarga tetap aman!
            </p>
          </div>
        </div>

        <div className="border-t border-[#DAE6FC] bg-white px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-primary px-5 py-2 text-xs"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
