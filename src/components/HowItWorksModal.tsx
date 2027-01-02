import React from 'react';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenPrivacy?: () => void;
}

const STEPS = [
  {
    num: 1,
    title: 'Buat Profil Keluarga & Pilih Mode Usia',
    desc: 'Ketuk tombol profil di pojok kanan atas untuk menambahkan Ayah, Ibu, Kakak, dan Adik. Pilih tingkat kesulitan sesuai usia (Bintang Kecil 2–5 thn, Penjelajah 6–8 thn, Hafiz Muda 9–12 thn, atau Mutqin 12+ thn).',
    icon: Users,
    bg: 'bg-[#DBEAFE]',
    text: 'text-[#1842B4]',
  },
  {
    num: 2,
    title: 'Target Khatam Harian/Bulanan & Baca Mushaf 30 Juz',
    desc: 'Atur Target Khatam Harian (tentukan jumlah hari & rentang tanggal) atau Bulanan (1x/2x/3x per bulan Hijriyah/Masehi) lengkap dengan Rapor Khatam. Di menu Baca Mushaf tersedia Mushaf 15 baris QCF v4 Tajwid per-huruf, Mode Hafalan, Simak Mikrofon, Audio Tikrar, dan Mode Baca Penuh.',
    icon: Clock,
    bg: 'bg-[#FEF4C7]',
    text: 'text-[#B45309]',
  },
  {
    num: 3,
    title: 'Main 7 Game Murajaah QCF v4 & Catat Hafalan Quran',
    desc: 'Pilih Sambung Ayat, Lengkapi Kata, Susun Kata, Susun Urutan Ayat, Tebak Surat, Tebak Arti, atau Tebak Tahsin — tampil dalam kaligrafi Mushaf Tajwid per-huruf, mode Bergiliran Sekeluarga, audio 3 qari, serta menu khusus Hafalan Quran & Rapor 3 tingkat.',
    icon: Gamepad2,
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#137336]',
  },
  {
    num: 4,
    title: 'Belajar Makhroj 29 Hijaiyah, Adab & Doa Dzikir Pagi Petang',
    desc: 'Di Belajar Hijaiyah tersedia animasi penampang kepala (½×/¾×/1×), 29 audio MP3 offline, Peta 17 Makhraj, Perbandingan Huruf Mirip, Rekam Suara, & Kuis Adab. Di Doa & Dzikir tersedia 37 bacaan Dzikir Pagi Petang, Setelah Shalat, & Doa Harian lengkap dengan Fadhilah dan audio suara laki-laki semangat.',
    icon: GraduationCap,
    bg: 'bg-[#FCE7F3]',
    text: 'text-[#B81F64]',
  },
  {
    num: 5,
    title: 'Ramadhan Q, Rapor WhatsApp & Area Orang Tua',
    desc: 'Pantau ibadah bulan suci lewat menu khusus Ramadhan Q (Target Khatam Ramadhan, Ceklist Ibadah & Kalender 30 Hari). Di ikon gembok Area Orang Tua, Bunda/Ayah dapat mengatur batas durasi bermain anak dan mengunduh cadangan data.',
    icon: CalendarCheck,
    bg: 'bg-[#DBEAFE]',
    text: 'text-[#1842B4]',
  },
];

const OFFICIAL_CREDITS = [
  'Teks & Font Mushaf 15 Baris (QCF v4 COLRv1 Tajwid / QCF v2): Quran.com / Quran Foundation API v4 & KFGQPC Madinah (tanpa modifikasi ayat).',
  'Teks Cadangan & Bundel Juz 30 Offline: AlQuran.cloud berbasis Tanzil.net (CC BY 3.0).',
  'Terjemahan Bahasa Indonesia: Kementerian Agama RI (Kemenag RI).',
  'Audio Murottal Per Ayat (Alafasy, Al-Husary, As-Sudais): EveryAyah.com (untuk penggunaan edukasi & ibadah gratis).',
  'Audio 29 Huruf Hijaiyah Offline: razunatmohammed88-cyber/arabic-alphabet-audio (MIT License).',
  'Jadwal Waktu Sholat (Standar KEMENAG RI): Aladhan API (method=20).',
  'Materi Doa, Dzikir & Matan Al-Jazariyyah: Al-Qur’an, Hadits Shahih/Hasan, dan turats klasik (Public Domain); ilustrasi SVG 100% original.',
];

export const HowItWorksModal: React.FC<Props> = ({
  open,
  onClose,
  onOpenPrivacy,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-[28px] border-[3px] border-[#DAE6FC] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#2563EB] to-[#1842B4] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FDE68A] text-[#5A3D00]">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="how-it-works-title"
                className="font-display text-xl font-bold leading-tight"
              >
                Cara Kerja Keluarga Qur'ani
              </h2>
              <p className="text-xs text-[#DBEAFE]">
                100% gratis, tanpa login, aman untuk anak & keluarga
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan cara kerja"
            className="rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-3 overflow-y-auto bg-[#F0F6FF] p-5">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="flex items-start gap-3.5 rounded-2xl border-2 border-[#DAE6FC] bg-white p-4"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${step.bg} ${step.text}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#FDE68A] px-2 py-0.5 text-[11px] font-extrabold text-[#5A3D00]">
                      Langkah {step.num}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#0F172A]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#F6DFB0] bg-[#FFF7E6] p-3.5 text-xs text-[#78350F]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span>
                <strong>Tips Bunda & Ayah:</strong> Juz 30, 29 Audio Hijaiyah, Adab,
                dan 37 Doa/Dzikir siap dipakai offline. Audio murottal & Juz 1–29 butuh
                internet saat pertama dibuka lalu tersimpan otomatis.
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#1842B4]">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" /> 37 Doa & Dzikir
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" /> Kontrol Durasi
              </span>
            </div>
          </div>

          {/* Official Legal Sources & Open-Source Attribution */}
          <div
            data-testid="official-sources-credits"
            className="rounded-2xl border-2 border-[#86EFAC] bg-[#F0FDF4] p-4 text-xs text-[#14532D]"
          >
            <div className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#137336]">
              <ShieldCheck className="h-4 w-4" />
              Sumber Resmi, Legalitas & Lisensi
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] font-semibold leading-relaxed text-[#166534]">
              {OFFICIAL_CREDITS.map((credit) => (
                <li key={credit}>{credit}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#DAE6FC] bg-white px-5 py-3.5">
          {onOpenPrivacy ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1842B4] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Kebijakan Privasi
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="clay-btn-cta px-6 py-2.5 text-sm"
          >
            Siap Mulai Belajar!
          </button>
        </div>
      </div>
    </div>
  );
};
