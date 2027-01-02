export interface MakhrajAreaInfo {
  id: 'rongga' | 'tenggorokan' | 'lidah' | 'bibir' | 'hidung';
  arabicName: string;
  title: string;
  subCount: number;
  summary: string;
  jazariyyahArabic: string;
  jazariyyahMeaning: string;
  letterIds: string[];
  color: string;
  bg: string;
}

export const FIVE_MAKHRAJ_AREAS: MakhrajAreaInfo[] = [
  {
    id: 'rongga',
    arabicName: 'الجَوْف',
    title: 'Al-Jauf (Rongga Mulut & Tenggorokan)',
    subCount: 1,
    summary:
      'Tempat keluar 3 huruf mad (Alif, Waw mad, Ya mad). Suara mengalir lepas dari rongga tenggorokan hingga rongga mulut tanpa hambatan.',
    jazariyyahArabic: 'فَأَلِفُ الجَوْفِ وَأُخْتَاهَا وَهِيْ ۞ حُرُوفُ مَدٍّ لِلْهَوَاءِ تَنْتَهِيْ',
    jazariyyahMeaning:
      '“Alif dan kedua saudarinya (Waw & Ya mad) keluar dari Al-Jauf; mereka adalah huruf mad yang berakhir seiring habisnya udara.”',
    letterIds: ['alif', 'waw', 'ya'],
    color: '#137336',
    bg: 'bg-[#DCFCE7]',
  },
  {
    id: 'tenggorokan',
    arabicName: 'الحَلْق',
    title: 'Al-Halq (Tenggorokan — 3 Bagian)',
    subCount: 3,
    summary:
      'Terbagi 3 tingkat: Pangkal tenggorokan (ء ه), Tengah tenggorokan (ع ح), dan Ujung/atas tenggorokan (غ خ).',
    jazariyyahArabic:
      'ثُمَّ لِأَقْصَى الحَلْقِ هَمْزٌ هَاءُ ۞ ثُمَّ لِوَسْطِهِ فَعَيْنٌ حَاءُ ۞ أَدْنَاهُ غَيْنٌ خَاؤُهَا',
    jazariyyahMeaning:
      '“Pangkal tenggorokan untuk Hamzah & Ha; tengahnya untuk Ain & Ha kecil; dan ujung atasnya untuk Ghain & Kha.”',
    letterIds: ['hamzah', 'ha_besar', 'ain', 'ha_kecil', 'ghain', 'kha'],
    color: '#B81F64',
    bg: 'bg-[#FCE7F3]',
  },
  {
    id: 'lidah',
    arabicName: 'اللِّسَان',
    title: 'Al-Lisan (Lidah — 10 Makhraj, 18 Huruf)',
    subCount: 10,
    summary:
      'Area terbesar dengan 10 titik makhraj: pangkal lidah (ق ك), tengah lidah (ج ش ي), tepi lidah (ض ل), dan ujung lidah (ن ر ط د ت ص ز س ظ ذ ث).',
    jazariyyahArabic:
      'وَالْقَافُ أَقْصَى اللِّسَانِ فَوْقُ ثُمَّ الْكَافُ أَسْفَلُ ۞ وَالْوَسْطُ فَجِيمُ الشِّينُ يَا',
    jazariyyahMeaning:
      '“Qaf dari pangkal lidah bagian atas, Kaf sedikit di bawahnya; tengah lidah untuk Jim, Syin, dan Ya...”',
    letterIds: [
      'qaf',
      'kaf',
      'jim',
      'syin',
      'ya',
      'dhad',
      'lam',
      'nun',
      'ra',
      'tha',
      'dal',
      'ta',
      'shad',
      'zai',
      'sin',
      'zha',
      'dzal',
      'tsa',
    ],
    color: '#1842B4',
    bg: 'bg-[#DBEAFE]',
  },
  {
    id: 'bibir',
    arabicName: 'الشَّفَتَان',
    title: 'Asy-Syafatan (Kedua Bibir — 2 Makhraj)',
    subCount: 2,
    summary:
      'Perut bibir bawah dengan ujung gigi seri atas (ف), serta pertemuan/pembulatan kedua bibir (ب م و).',
    jazariyyahArabic:
      'وَمِنْ بَطْنِ الشَّفَهْ ۞ فَالْفَا مَعَ اطْرَافِ الثَّنَايَا المُشْرِفَهْ ۞ لِلشَّفَتَيْنِ الْوَاوُ بَاءٌ مِيمُ',
    jazariyyahMeaning:
      '“Dari perut bibir bawah bersama ujung gigi seri atas keluar Fa; dan dari kedua bibir keluar Waw, Ba, dan Mim.”',
    letterIds: ['fa', 'ba', 'mim', 'waw'],
    color: '#B45309',
    bg: 'bg-[#FEF4C7]',
  },
  {
    id: 'hidung',
    arabicName: 'الخَيْشُوم',
    title: 'Al-Khaisyum (Rongga Hidung — Ghunnah)',
    subCount: 1,
    summary:
      'Tempat keluar suara dengung (Ghunnah) yang menyertai huruf Nun (ن) dan Mim (م) di setiap kondisinya.',
    jazariyyahArabic: 'وَغُنَّةٌ مَخْرَجُهَا الخَيْشُومُ',
    jazariyyahMeaning: '“Dan suara dengung (Ghunnah) tempat keluarnya adalah rongga hidung (Al-Khaisyum).”',
    letterIds: ['nun', 'mim'],
    color: '#7C3AED',
    bg: 'bg-[#EDE9FE]',
  },
];

export const SIFAT_EXPLANATIONS: Record<
  string,
  { arabic: string; meaning: string; howToFeel: string }
> = {
  Hams: {
    arabic: 'الهَمْس',
    meaning: 'Napas mengalir lembut saat huruf diucapkan.',
    howToFeel: 'Letakkan telapak tangan di depan mulut: terasa embusan napas ringan.',
  },
  Jahr: {
    arabic: 'الجَهْر',
    meaning: 'Napas tertahan dan pita suara bergetar jelas.',
    howToFeel: 'Sentuh leher/jakun: terasa getaran pita suara yang mantap.',
  },
  Syiddah: {
    arabic: 'الشِّدَّة',
    meaning: 'Aliran suara tertahan kuat di titik makhraj.',
    howToFeel: 'Suara berhenti tegas saat huruf disukunkan (misal: أَبْ, أَقْ).',
  },
  Rakhawah: {
    arabic: 'الرَّخَاوَة',
    meaning: 'Suara mengalir leluasa melewati makhraj.',
    howToFeel: 'Saat disukunkan suara bisa terus mengalir lembut (misal: أَسْ, أَفْ).',
  },
  Tawassuth: {
    arabic: 'التَّوَسُّط',
    meaning: 'Pertengahan antara suara tertahan dan mengalir (لِنْ عُمَر).',
    howToFeel: 'Suara tidak putus mendadak dan tidak juga mengalir panjang.',
  },
  'Isti’la': {
    arabic: 'الاسْتِعْلَاء',
    meaning: 'Pangkal lidah terangkat ke langit-langit (suara tebal/Tafkhim).',
    howToFeel: 'Mulut terasa penuh bergema ke atas, bukan memonyongkan bibir.',
  },
  Istifal: {
    arabic: 'الاسْتِفَال',
    meaning: 'Pangkal lidah turun/rileks (suara tipis/Tarqiq).',
    howToFeel: 'Suara terasa ringan dan jernih seperti tersenyum tipis.',
  },
  Ithbaq: {
    arabic: 'الإِطْبَاق',
    meaning: 'Sebagian besar permukaan lidah menempel/mendekat kuat ke langit-langit.',
    howToFeel: 'Hanya pada 4 huruf paling tebal: ص ض ط ظ.',
  },
  Infitah: {
    arabic: 'الانْفِتَاح',
    meaning: 'Rongga antara lidah dan langit-langit terbuka.',
    howToFeel: 'Udara terasa lebih lega di tengah rongga mulut.',
  },
  Qalqalah: {
    arabic: 'القَلْقَلَة',
    meaning: 'Pantulan suara ketika huruf berharakat sukun (قُطْبُ جَدّ).',
    howToFeel: 'Lepaskan makhraj dengan cepat sehingga memantul tanpa condong ke a/i/u.',
  },
  Shafir: {
    arabic: 'الصَّفِير',
    meaning: 'Bunyi desis tajam seperti siulan (ص ز س).',
    howToFeel: 'Suara keluar melewati celah sempit ujung lidah dan gigi seri.',
  },
  Tafasysyi: {
    arabic: 'التَّفَشِّي',
    meaning: 'Angin menyebar luas di dalam rongga mulut (khusus ش).',
    howToFeel: 'Terasa aliran angin menyebar ke seluruh langit-langit.',
  },
  Istithalah: {
    arabic: 'الاسْتِطَالَة',
    meaning: 'Makhraj memanjang dari pangkal hingga ujung tepi lidah (khusus ض).',
    howToFeel: 'Suara terdengar berat memanjang di sisi geraham atas.',
  },
  Takrir: {
    arabic: 'التَّكْرِير',
    meaning: 'Ujung lidah bergetar halus sekali saja (khusus ر).',
    howToFeel: 'Cukup satu getaran lembut, hindari bergetar berlebihan (rrrr).',
  },
  Inhiraf: {
    arabic: 'الانْحِرَاف',
    meaning: 'Suara sedikit berbelok ke tepi atau tengah lidah (ل dan ر).',
    howToFeel: 'Udara mengalir menyamping pada Lam dan memusat pada Ra.',
  },
  Ghunnah: {
    arabic: 'الغُنَّة',
    meaning: 'Dengung merdu yang keluar dari rongga hidung (ن dan م).',
    howToFeel: 'Jika hidung dipencet saat mengucap مْ atau نْ, suaranya langsung tertahan.',
  },
  Lin: {
    arabic: 'اللِّين',
    meaning: 'Huruf diucapkan lembut & mudah saat sukun setelah fathah (و dan ي).',
    howToFeel: 'Ringan dan lunak tanpa tekanan keras (contoh: خَوْف, بَيْت).',
  },
  Mad: {
    arabic: 'المَدّ',
    meaning: 'Suara dipanjangkan mengalir melalui rongga mulut.',
    howToFeel: 'Tarik suara stabil tanpa menekan tenggorokan atau hidung.',
  },
};

export interface SimilarLetterComparison {
  id: string;
  title: string;
  letterIds: string[];
  commonMistakeId: string;
  keyDifference: string;
}

export const SIMILAR_LETTER_COMPARISONS: SimilarLetterComparison[] = [
  {
    id: 'tsa-sin-shad',
    title: 'ث (Tsa) vs س (Sin) vs ص (Shad)',
    letterIds: ['tsa', 'sin', 'shad'],
    commonMistakeId:
      'Penutur Indonesia sering menyamakan ketiganya menjadi bunyi "S" biasa.',
    keyDifference:
      'ث keluar dari ujung lidah & ujung gigi seri atas (tanpa desis tajam). س tipis dengan desis tajam di gigi bawah. ص sama posisinya dengan س namun pangkal lidah terangkat tebal (Isti’la & Ithbaq).',
  },
  {
    id: 'dzal-zai-zha',
    title: 'ذ (Dzal) vs ز (Zai) vs ظ (Zha)',
    letterIds: ['dzal', 'zai', 'zha'],
    commonMistakeId:
      'Ketiganya sering dibaca "Z" sama rata atau "J" pada kata tertentu.',
    keyDifference:
      'ذ lembut dengan ujung lidah di ujung gigi seri atas (tipis). ز berdesis tajam di belakang gigi seri bawah. ظ di posisi yang sama dengan ذ tetapi pangkal lidah terangkat tebal (Isti’la & Ithbaq).',
  },
  {
    id: 'ha-kecil-ha-besar',
    title: 'ح (Ha Kecil) vs ه (Ha Besar)',
    letterIds: ['ha_kecil', 'ha_besar'],
    commonMistakeId:
      'Sering tertukar antara ح yang bersih pedas dari tengah tenggorokan dengan ه yang lega dari dada/pangkal tenggorokan.',
    keyDifference:
      'ح ditekan halus di tengah tenggorokan (suara bersih seperti mengembus kaca dingin). ه keluar santai dari pangkal tenggorokan paling bawah seperti huruf "H" lega.',
  },
  {
    id: 'ain-hamzah',
    title: 'ع (Ain) vs ء (Hamzah)',
    letterIds: ['ain', 'hamzah'],
    commonMistakeId:
      'Huruf ع sering terbaca seperti Hamzah ("A") atau malah sengau masuk ke hidung.',
    keyDifference:
      'ء keluar tegas dari pangkal tenggorokan (Syiddah). ع dari tengah tenggorokan dengan aliran suara mengalir setengah (Tawassuth) dan tidak boleh masuk hidung.',
  },
  {
    id: 'ta-tha',
    title: 'ت (Ta) vs ط (Tha)',
    letterIds: ['ta', 'tha'],
    commonMistakeId:
      'ط sering dibaca tipis seperti ت atau dengan memonyongkan bibir.',
    keyDifference:
      'ت tipis & berhembus napas (Hams). ط adalah huruf terkuat: tebal penuh (Isti’la + Ithbaq), tanpa hembusan napas (Jahr), dan memantul saat sukun (Qalqalah).',
  },
  {
    id: 'dhad-dal',
    title: 'ض (Dhad) vs د (Dal)',
    letterIds: ['dhad', 'dal'],
    commonMistakeId:
      'ض sering dibaca tipis seperti د atau memantul seperti Qalqalah.',
    keyDifference:
      'د dari ujung lidah & pangkal gigi seri atas (Qalqalah saat sukun). ض dari tepi lidah menempel geraham atas, tebal, memanjang (Istithalah), dan TIDAK memantul (bukan Qalqalah).',
  },
  {
    id: 'qaf-kaf',
    title: 'ق (Qaf) vs ك (Kaf)',
    letterIds: ['qaf', 'kaf'],
    commonMistakeId:
      'ق sering dibaca tipis seperti "K" biasa tanpa ketebalan pangkal lidah.',
    keyDifference:
      'ق keluar lebih dalam di pangkal lidah belakang, tebal (Isti’la), dan Qalqalah saat sukun. ك sedikit lebih maju ke depan, tipis (Istifal), dan berhembus napas lembut (Hams) saat sukun.',
  },
];

export function getAreaForLetter(letterId: string): MakhrajAreaInfo {
  if (letterId === 'nun' || letterId === 'mim') {
    return FIVE_MAKHRAJ_AREAS[letterId === 'nun' ? 2 : 3];
  }
  return (
    FIVE_MAKHRAJ_AREAS.find((a) => a.letterIds.includes(letterId)) ??
    FIVE_MAKHRAJ_AREAS[2]
  );
}
