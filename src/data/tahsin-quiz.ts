export interface TahsinQuestionSeed {
  id: string;
  promptArabic: string;
  promptHint: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const TAHSIN_QUESTION_BANK: TahsinQuestionSeed[] = [
  {
    id: 'tahsin-1',
    promptArabic: 'قُ طُ بُ جَ دِ',
    promptHint: 'Lima huruf di atas dikenal sebagai huruf apa dalam ilmu tajwid?',
    options: ['Qalqalah (memantul)', 'Izhar Halqi', 'Mad Thabi’i', 'Ghunnah Musyaddadah'],
    correctAnswer: 'Qalqalah (memantul)',
    explanation: 'Huruf Qaf, Tha, Ba, Jim, Dal (disingkat baju di toko / qutbujadin) dibaca memantul ketika sukun.',
  },
  {
    id: 'tahsin-2',
    promptArabic: 'ح — ع',
    promptHint: 'Di mana tempat keluar (makhraj) huruf Ha kecil (ح) dan ‘Ain (ع)?',
    options: ['Tengah tenggorokan', 'Dua bibir', 'Ujung lidah', 'Rongga hidung'],
    correctAnswer: 'Tengah tenggorokan',
    explanation: 'Huruf ح dan ع sama-sama keluar dari tengah tenggorokan (Wasathul Halq).',
  },
  {
    id: 'tahsin-3',
    promptArabic: 'ب — م — و',
    promptHint: 'Ketiga huruf di atas memiliki makhraj utama di bagian mana?',
    options: ['Kedua bibir (Asy-Syafatan)', 'Pangkal tenggorokan', 'Tengah lidah', 'Gigi geraham'],
    correctAnswer: 'Kedua bibir (Asy-Syafatan)',
    explanation: 'Ba, Mim, dan Waw keluar dari pertemuan/pembulatan kedua bibir.',
  },
  {
    id: 'tahsin-4',
    promptArabic: 'ص — ض — ط — ظ',
    promptHint: 'Bagaimana cara membaca sifat huruf-huruf di atas?',
    options: ['Tebal (Tafkhim / Isti’la)', 'Sangat tipis (Tarqiq)', 'Memantul semuanya', 'Dengung 4 harakat'],
    correctAnswer: 'Tebal (Tafkhim / Isti’la)',
    explanation: 'Pangkal lidah terangkat ke langit-langit sehingga bunyinya penuh dan tebal.',
  },
  {
    id: 'tahsin-5',
    promptArabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
    promptHint: 'Jika berhenti (waqaf) pada kata أَحَدٌ, huruf Dal (د) dibaca dengan hukum apa?',
    options: ['Qalqalah Kubra (pantulan besar)', 'Ikhfa Haqiqi', 'Idgham Bighunnah', 'Mad Wajib'],
    correctAnswer: 'Qalqalah Kubra (pantulan besar)',
    explanation: 'Huruf Qalqalah yang disukunkan karena waqaf di akhir ayat dibaca memantul lebih jelas (Qalqalah Kubra).',
  },
  {
    id: 'tahsin-6',
    promptArabic: 'مِنْ شَرِّ',
    promptHint: 'Nun sukun (نْ) bertemu huruf Syin (ش) dibaca dengan hukum tajwid apa?',
    options: ['Ikhfa Haqiqi (samar berdengung)', 'Izhar Halqi (jelas)', 'Iqlab', 'Qalqalah Sughra'],
    correctAnswer: 'Ikhfa Haqiqi (samar berdengung)',
    explanation: 'Syin termasuk 15 huruf Ikhfa, sehingga nun sukun dibaca samar disertai dengung 2 harakat.',
  },
  {
    id: 'tahsin-7',
    promptArabic: 'مِنْ خَوْفٍ',
    promptHint: 'Nun sukun (نْ) bertemu huruf Kha (خ) dibaca dengan hukum apa?',
    options: ['Izhar Halqi (dibaca jelas tanpa dengung)', 'Ikhfa Haqiqi', 'Idgham Bilaghunnah', 'Iqlab'],
    correctAnswer: 'Izhar Halqi (dibaca jelas tanpa dengung)',
    explanation: 'Kha adalah huruf tenggorokan (Halqi), maka nun sukun dibaca terang dan jelas.',
  },
  {
    id: 'tahsin-8',
    promptArabic: 'إِنَّا أَعْطَيْنَٰكَ',
    promptHint: 'Huruf Nun bertasydid (نّ) pada إِنَّا wajib dibaca seperti apa?',
    options: ['Ghunnah (dengung 2 harakat)', 'Cepat tanpa dengung', 'Memantul seperti Qalqalah', 'Berhenti sejenak (Saktah)'],
    correctAnswer: 'Ghunnah (dengung 2 harakat)',
    explanation: 'Setiap Nun bertasydid (نّ) dan Mim bertasydid (مّ) wajib dibaca berdengung 2 harakat.',
  },
  {
    id: 'tahsin-9',
    promptArabic: 'فَ',
    promptHint: 'Bagaimana posisi mulut yang tepat untuk mengucapkan huruf Fa (ف)?',
    options: [
      'Ujung gigi seri atas menyentuh perut bibir bawah',
      'Merapatkan kedua bibir kuat-kuat',
      'Ujung lidah menyentuh langit-langit',
      'Keluar dari pangkal tenggorokan',
    ],
    correctAnswer: 'Ujung gigi seri atas menyentuh perut bibir bawah',
    explanation: 'Makhraj Fa berasal dari ujung gigi seri atas yang menyentuh bagian dalam bibir bawah.',
  },
  {
    id: 'tahsin-10',
    promptArabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
    promptHint: 'Mim sukun (مْ) bertemu huruf Ya (ي) pada لَمْ يَلِدْ hukumnya adalah...',
    options: ['Izhar Syafawi (jelas di bibir)', 'Ikhfa Syafawi', 'Idgham Mimi', 'Iqlab'],
    correctAnswer: 'Izhar Syafawi (jelas di bibir)',
    explanation: 'Mim sukun bertemu selain Mim dan Ba dibaca jelas di bibir (Izhar Syafawi).',
  },
  {
    id: 'tahsin-11',
    promptArabic: 'قَ — كَ',
    promptHint: 'Apa perbedaan utama antara huruf Qaf (ق) dan Kaf (ك)?',
    options: [
      'Qaf lebih dalam & tebal, Kaf lebih maju & tipis',
      'Qaf dan Kaf bunyinya persis sama',
      'Kaf dibaca tebal, Qaf dibaca tipis',
      'Keduanya keluar dari bibir',
    ],
    correctAnswer: 'Qaf lebih dalam & tebal, Kaf lebih maju & tipis',
    explanation: 'Qaf keluar dari pangkal lidah paling belakang (tebal/isti’la), sedangkan Kaf sedikit lebih maju (tipis).',
  },
  {
    id: 'tahsin-12',
    promptArabic: 'مِنْ بَعْدِ',
    promptHint: 'Nun sukun (نْ) bertemu huruf Ba (ب) dibaca berubah menjadi bunyi Mim samar — disebut apa?',
    options: ['Iqlab', 'Izhar Halqi', 'Idgham Bilaghunnah', 'Qalqalah'],
    correctAnswer: 'Iqlab',
    explanation: 'Iqlab artinya membalik bunyi Nun sukun/tanwin menjadi Mim samar berdengung saat bertemu huruf Ba.',
  },
];
