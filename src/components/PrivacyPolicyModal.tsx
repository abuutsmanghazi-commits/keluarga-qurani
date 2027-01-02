import React from 'react';
import {
  Database,
  Globe,
  Mic,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-[28px] border-[3px] border-[#DAE6FC] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#137336] to-[#15803D] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#DCFCE7] text-[#137336]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="privacy-policy-title"
                className="font-display text-xl font-bold leading-tight"
              >
                Kebijakan Privasi Keluarga Qur'ani
              </h2>
              <p className="text-xs text-[#DCFCE7]">
                100% lokal di perangkat • Tanpa akun • Tanpa iklan & pelacak
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kebijakan privasi"
            className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-3 overflow-y-auto bg-[#F0F6FF] p-5 text-xs leading-relaxed text-[#334155] sm:text-sm">
          <section className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
              <Database className="h-4 w-4 text-[#2563EB]" />
              1. Penyimpanan 100% Lokal di Perangkat Anda
            </h3>
            <p className="mt-1.5">
              Aplikasi <strong>Keluarga Qur'ani</strong> tidak memiliki server
              backend dan tidak meminta pendaftaran akun, email, maupun nomor HP.
              Seluruh data profil anggota keluarga, progres Target Khatam,
              catatan Hafalan Quran, skor Game Murojaah, stiker, dan pengaturan
              pengingat disimpan secara lokal di perangkat Anda (
              <code>localStorage</code> & cache browser). Data tidak pernah
              dikirim atau dijual ke pihak mana pun.
            </p>
          </section>

          <section className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
              <Users className="h-4 w-4 text-[#EC4899]" />
              2. Ramah Anak & Keluarga (Tanpa Iklan & Analitik)
            </h3>
            <p className="mt-1.5">
              Aplikasi ini dirancang aman untuk anak-anak dan keluarga: tidak
              menampilkan iklan pihak ketiga, tidak menanamkan skrip pelacak
              perilaku pengguna, dan tidak mengumpulkan data pribadi anak.
            </p>
          </section>

          <section className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
              <Mic className="h-4 w-4 text-[#FFA200]" />
              3. Izin Mikrofon & Notifikasi (Opsional)
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                <strong>Mikrofon:</strong> Hanya diminta jika Anda menekan
                tombol <em>Rekam Suara</em> di Belajar Hijaiyah atau{' '}
                <em>Simak Mikrofon</em> di Baca Mushaf. Rekaman latihan
                Hijaiyah diproses langsung di memori perangkat Anda dan tidak
                diunggah ke server kami.
              </li>
              <li>
                <strong>Notifikasi:</strong> Hanya diaktifkan jika Anda
                menyalakan <em>Pengingat Target Khatam Harian</em> agar
                perangkat dapat menampilkan pengingat tilawah harian.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border-2 border-[#DAE6FC] bg-white p-4">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#0F172A]">
              <Globe className="h-4 w-4 text-[#0D9488]" />
              4. Layanan API Publik Resmi yang Digunakan
            </h3>
            <p className="mt-1.5">
              Saat tersambung ke internet, aplikasi mengambil konten keislaman
              publik yang bersifat baca-saja dari sumber resmi berikut:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                <strong>Quran.com / Quran Foundation API v4</strong> — teks &
                font Mushaf Madinah 15 baris serta terjemahan Kemenag RI.
              </li>
              <li>
                <strong>AlQuran.cloud</strong> — teks cadangan ayat Al-Qur'an.
              </li>
              <li>
                <strong>EveryAyah.com</strong> — audio murottal qari per ayat.
              </li>
              <li>
                <strong>Aladhan API</strong> — jadwal waktu sholat standar
                KEMENAG RI berdasarkan kota yang Anda pilih.
              </li>
            </ul>
          </section>

          <p className="px-1 text-[11px] font-semibold text-[#64748B]">
            Anda dapat menghapus seluruh data lokal kapan saja melalui pengaturan
            browser/aplikasi, atau membuat cadangan JSON melalui menu{' '}
            <strong>Area Orang Tua (ikon gembok)</strong>.
          </p>
        </div>

        <div className="border-t border-[#DAE6FC] bg-white px-5 py-3.5 text-right">
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-primary px-6 py-2.5 text-sm"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
