export interface AdabLesson {
  id: string;
  step: number;
  title: string;
  summary: string;
  dalil: string;
  color: 'blue' | 'amber' | 'green' | 'pink';
}

export interface AdabQuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const ADAB_LESSONS: AdabLesson[] = [
  {
    id: 'niat-ikhlas',
    step: 1,
    title: 'Niat Ikhlas Karena Allah',
    summary:
      'Sebelum membuka mushaf, luruskan niat membaca dan menghafal Al-Qur’an hanya mengharap ridha Allah, bukan untuk pamer.',
    dalil: '“Sesungguhnya setiap amal tergantung pada niatnya.” (HR. Bukhari no. 1 & Muslim no. 1907)',
    color: 'blue',
  },
  {
    id: 'berwudhu-suci',
    step: 2,
    title: 'Berwudhu & Bersihkan Mulut',
    summary:
      'Usahakan dalam keadaan suci berwudhu, pakaian bersih, dan duduk rapi penuh hormat ketika menyentuh dan membaca mushaf.',
    dalil: '“Tidak menyentuhnya kecuali orang-orang yang disucikan.” (QS. Al-Waqi’ah: 79)',
    color: 'green',
  },
  {
    id: 'taawudz-basmalah',
    step: 3,
    title: 'Awali dengan Ta’awudz & Basmalah',
    summary:
      'Membaca “A’udzu billahi minasy-syaithanir-rajim” agar hati tenang dan terlindung dari gangguan saat tadarus.',
    dalil: '“Apabila kamu membaca Al-Qur’an, hendaklah kamu meminta perlindungan kepada Allah dari setan yang terkutuk.” (QS. An-Nahl: 98)',
    color: 'amber',
  },
  {
    id: 'tartil-tenang',
    step: 4,
    title: 'Membaca dengan Tartil & Tidak Tergesa',
    summary:
      'Baca perlahan, perhatikan makhraj dan panjang-pendek bacaan, serta renungi arti ayatnya bersama keluarga.',
    dalil: '“Dan bacalah Al-Qur’an itu dengan perlahan-lahan (tartil).” (QS. Al-Muzzammil: 4)',
    color: 'pink',
  },
  {
    id: 'diam-menyimak',
    step: 5,
    title: 'Diam & Menyimak Saat Orang Lain Membaca',
    summary:
      'Ketika Ayah, Ibu, atau adik-kakak sedang tilawah atau setoran hafalan, kita mendengarkan dengan tenang tanpa mengobrol.',
    dalil: '“Dan apabila dibacakan Al-Qur’an, maka dengarkanlah baik-baik dan perhatikanlah dengan tenang agar kamu mendapat rahmat.” (QS. Al-A’raf: 204)',
    color: 'blue',
  },
  {
    id: 'simpan-mulia',
    step: 6,
    title: 'Meletakkan Mushaf di Tempat Mulia',
    summary:
      'Setelah selesai, tutup mushaf dengan rapi dan letakkan di rak yang tinggi serta bersih—jangan diletakkan di lantai atau ditindih barang lain.',
    dalil: 'Memuliakan mushaf adalah bagian dari mengagungkan syiar Allah (QS. Al-Hajj: 32).',
    color: 'green',
  },
];

export const ADAB_QUIZ: AdabQuizItem[] = [
  {
    id: 'adab-q1',
    question: 'Apa bacaan yang dianjurkan sebelum mulai membaca Al-Qur’an?',
    options: [
      'Membaca Ta’awudz (A’udzu billahi minasy-syaithanir-rajim)',
      'Langsung membaca dengan sangat cepat',
      'Berbicara keras dahulu bersama teman',
      'Menutup mata sambil berbaring',
    ],
    correctIndex: 0,
    explanation: 'Sesuai QS. An-Nahl: 98, kita dianjurkan membaca ta’awudz sebelum tilawah.',
  },
  {
    id: 'adab-q2',
    question: 'Apa yang sebaiknya dilakukan saat adik atau orang tua sedang membaca Al-Qur’an?',
    options: [
      'Menonton video dengan suara keras',
      'Diam dan menyimak dengan tenang',
      'Memotong bacaan di tengah ayat',
      'Bercanda sambil menunjuk-nunjuk',
    ],
    correctIndex: 1,
    explanation: 'QS. Al-A’raf: 204 memerintahkan kita mendengarkan dengan tenang agar mendapat rahmat Allah.',
  },
  {
    id: 'adab-q3',
    question: 'Bagaimana cara membaca Al-Qur’an yang diperintahkan dalam QS. Al-Muzzammil ayat 4?',
    options: [
      'Terburu-buru agar cepat selesai',
      'Dengan tartil (perlahan, jelas, dan rapi)',
      'Tanpa memperhatikan harakat',
      'Hanya membaca judul suratnya',
    ],
    correctIndex: 1,
    explanation: 'Membaca dengan tartil membuat bacaan lebih tepat dan hati lebih tenang.',
  },
  {
    id: 'adab-q4',
    question: 'Di mana sebaiknya mushaf Al-Qur’an diletakkan setelah selesai dibaca?',
    options: [
      'Di lantai di bawah kaki',
      'Ditumpuk di bawah tas sekolah',
      'Di rak atau meja yang bersih dan terhormat',
      'Dibiarkan terbuka di tempat bermain',
    ],
    correctIndex: 2,
    explanation: 'Meletakkan mushaf di tempat bersih dan tinggi adalah bentuk hormat kepada kalamullah.',
  },
  {
    id: 'adab-q5',
    question: 'Mengapa kita dianjurkan berwudhu sebelum menyentuh mushaf?',
    options: [
      'Agar suci dan menghormati Al-Qur’an',
      'Supaya tangan basah saat membalik kertas',
      'Hanya saat hari Jumat saja',
      'Agar bisa membaca sambil berlari',
    ],
    correctIndex: 0,
    explanation: 'Menjaga kesucian diri dengan berwudhu membantu kita lebih khusyuk dan hormat kepada mushaf.',
  },
];
