import React from 'react';
import {
  BookOpen,
  CalendarCheck,
  Clock,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Lock,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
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
    title: 'Target Khatam Per 1 Halaman & Baca Mushaf Madinah 30 Juz',
    desc: 'Buka menu Khatam untuk mencentang bacaan per 1 halaman (604 halaman) atau per 5 waktu shalat. Di menu Mushaf, Anda bisa langsung membaca Al-Qur’an 30 Juz acuan Mushaf Madinah lengkap dengan terjemahan dan audio tiap ayat.',
    icon: Clock,
    bg: 'bg-[#FEF4C7]',
    text: 'text-[#B45309]',
  },
  {
    num: 3,
    title: 'Main 7 Game Murajaah + Efek Suara & Audio Murottal',
    desc: 'Pilih Sambung Ayat, Lengkapi Kata, Susun Kata, Susun Urutan Ayat, Tebak Surat, Tebak Arti, atau Tebak Tahsin! Lengkap dengan efek suara & animasi benar/salah, mode Bergiliran Sekeluarga, audio 3 qari, dan hadiah bintang + stiker.',
    icon: Gamepad2,
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#137336]',
  },
  {
    num: 4,
    title: 'Visual Makharijul Huruf (29 Hijaiyah), Adab & 24 Doa Per Kata',
    desc: 'Di tab Belajar, ketuk 29 huruf Hijaiyah untuk melihat diagram anatomi makharijul huruf & mendengar bacaan acuan Syaikh Dr. Aiman Suwaid. Di tab Doa, ketuk tiap kata Arab atau tekan Putar Per Kata untuk mendengar bacaan fasih orang dewasa.',
    icon: GraduationCap,
    bg: 'bg-[#FCE7F3]',
    text: 'text-[#B81F64]',
  },
  {
    num: 5,
    title: 'Mutaba’ah, Rapor WhatsApp & Area Orang Tua',
    desc: 'Pantau checklist Ramadan & Rapor Hafalan 3 tingkat (Belum Lancar · Lancar · Mutqin) yang bisa langsung dibagikan ke WhatsApp atau dicetak PDF. Di ikon gembok Area Orang Tua, Bunda/Ayah bisa mengatur batas durasi bermain anak dan mengunduh cadangan data.',
    icon: CalendarCheck,
    bg: 'bg-[#DBEAFE]',
    text: 'text-[#1842B4]',
  },
];

export const HowItWorksModal: React.FC<Props> = ({ open, onClose }) => {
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
              <Sparkles className="h-4 w-4 text-[#F59E0B]" />
              <span>
                <strong>Tips Bunda & Ayah:</strong> Juz 30, Hijaiyah, Adab, dan 24 Doa
                bisa dipakai offline. Audio murottal & Juz 1–29 butuh internet saat pertama dibuka.
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#1842B4]">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" /> 24 Doa
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3.5 w-3.5" /> Kontrol Durasi
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#DAE6FC] bg-white px-5 py-3.5 text-right">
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
