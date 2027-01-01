import React, { useRef, useState } from 'react';
import { Download, ShieldCheck, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<Props> = ({ open, onClose }) => {
  const { getBackupString, restoreBackupString } = useApp();
  const [status, setStatus] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleDownload = () => {
    const json = getBackupString();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keluarga-qurani-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({
      type: 'ok',
      text: 'File cadangan berhasil diunduh. Simpan di Google Drive atau chat keluarga agar aman.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = restoreBackupString(text);
      if (res.ok) {
        setStatus({
          type: 'ok',
          text: 'Data keluarga berhasil dipulihkan dari file cadangan.',
        });
      } else {
        setStatus({ type: 'error', text: res.error });
      }
    } catch {
      setStatus({
        type: 'error',
        text: 'Tidak dapat membaca file tersebut. Pastikan memilih file .json hasil ekspor.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132520]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DCE4DC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DCE4DC] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF3EE] text-[#145346]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="backup-modal-title"
                className="font-editorial text-lg font-semibold text-[#132520]"
              >
                Cadangan Data Keluarga
              </h2>
              <p className="text-xs text-[#526860]">
                Data tersimpan privat di perangkat ini, tanpa server & tanpa login
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal cadangan data"
            className="rounded-lg p-1.5 text-[#526860] hover:bg-[#EDF3EE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {status && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                status.type === 'ok'
                  ? 'border-[#1B7A56]/30 bg-[#EDF7F2] text-[#145346]'
                  : 'border-[#B84233]/30 bg-[#FDF2F0] text-[#B84233]'
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="rounded-xl border border-[#DCE4DC] bg-[#F6F8F5] p-4">
            <p className="mb-3 text-sm text-[#526860]">
              Ekspor seluruh profil, mutaba'ah Ramadan, catatan murajaah, dan riwayat
              game ke satu file JSON agar mudah dipindahkan ke HP lain.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#145346] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F4036]"
            >
              <Download className="h-4 w-4" />
              Unduh Cadangan (.json)
            </button>
          </div>

          <div className="rounded-xl border border-[#DCE4DC] bg-white p-4">
            <p className="mb-3 text-sm text-[#526860]">
              Pulihkan data dari file cadangan sebelumnya. File yang rusak tidak akan
              menghapus data yang sudah ada.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
              id="backup-file-input"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#145346] bg-white px-4 py-2.5 text-sm font-semibold text-[#145346] hover:bg-[#EDF3EE]"
            >
              <Upload className="h-4 w-4" />
              Impor File Cadangan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
