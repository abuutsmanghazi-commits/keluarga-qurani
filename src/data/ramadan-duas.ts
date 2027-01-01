export type DuaCategory = 'puasa' | 'lailatul_qadar' | 'quran' | 'dzikir';

export interface RamadanDua {
  id: string;
  category: DuaCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  targetCount: number;
}

export const DUA_CATEGORY_LABELS: Record<DuaCategory, string> = {
  puasa: 'Puasa & Berbuka',
  lailatul_qadar: 'Lailatul Qadar',
  quran: "Al-Qur'an",
  dzikir: 'Dzikir Pagi & Petang',
};

export const RAMADAN_DUAS: RamadanDua[] = [
  {
    id: 'niat-puasa',
    category: 'puasa',
    title: 'Niat Puasa Ramadan',
    arabic:
      'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالَى',
    latin:
      'Nawaitu shauma ghadin ‘an adā’i fardhi syahri Ramadhāna hādzihis-sanati lillāhi ta‘ālā.',
    translation:
      'Aku berniat puasa esok hari untuk menunaikan kewajiban bulan Ramadan tahun ini karena Allah Ta‘ala.',
    source: 'Niat puasa harian Ramadan (tempat niat di dalam hati)',
    targetCount: 1,
  },
  {
    id: 'doa-berbuka-shahih',
    category: 'puasa',
    title: 'Doa Berbuka Puasa (Shahih)',
    arabic:
      'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللّٰهُ',
    latin:
      'Dzahabazh-zhama’u wabtallatil-‘urūqu wa tsabatal-ajru in syā’Allāh.',
    translation:
      'Telah hilang rasa haus, urat-urat telah basah, dan pahala telah ditetapkan, insya Allah.',
    source: 'HR. Abu Dawud no. 2357 (Hasan)',
    targetCount: 1,
  },
  {
    id: 'doa-berbuka-umum',
    category: 'puasa',
    title: 'Doa Berbuka Puasa (Masyhur)',
    arabic:
      'اَللّٰهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    latin: 'Allāhumma laka shumtu wa ‘alā rizqika afthartu.',
    translation:
      'Ya Allah, hanya untuk-Mu aku berpuasa dan atas rezeki-Mu aku berbuka.',
    source: 'HR. Abu Dawud no. 2358',
    targetCount: 1,
  },
  {
    id: 'doa-lailatul-qadar',
    category: 'lailatul_qadar',
    title: 'Doa Malam Lailatul Qadar',
    arabic:
      'اَللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘annī.',
    translation:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.',
    source: 'HR. Tirmidzi no. 3513 & Ibnu Majah no. 3850 (Shahih)',
    targetCount: 33,
  },
  {
    id: 'doa-kebaikan-dunia-akhirat',
    category: 'lailatul_qadar',
    title: 'Doa Sapu Jagat (Kebaikan Keluarga & Akhirat)',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin:
      'Rabbanā ātinā fid-dunyā hasanatan wa fil-ākhirati hasanatan wa qinā ‘adzāban-nār.',
    translation:
      'Ya Rabb kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta lindungilah kami dari azab neraka.',
    source: 'QS. Al-Baqarah: 201',
    targetCount: 3,
  },
  {
    id: 'doa-keluarga-qurani',
    category: 'quran',
    title: 'Doa Keluarga Penyejuk Hati',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    latin:
      'Rabbanā hab lanā min azwājinā wa dzurriyyātinā qurrata a‘yunin waj‘alnā lil-muttaqīna imāmā.',
    translation:
      'Ya Rabb kami, anugerahkanlah kepada kami pasangan dan keturunan sebagai penyejuk hati kami, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
    source: 'QS. Al-Furqan: 74',
    targetCount: 3,
  },
  {
    id: 'doa-kemudahan-quran',
    category: 'quran',
    title: "Doa Agar Al-Qur'an Menjadi Cahaya Hati",
    arabic:
      'اَللّٰهُمَّ اجْعَلِ الْقُرْآنَ رَبِيعَ قَلْبِي وَنُورَ صَدْرِي وَجَلَاءَ حُزْنِي وَذَهَابَ هَمِّي',
    latin:
      'Allāhummaj‘alil-Qur’āna rabī‘a qalbī wa nūra shadrī wa jalā’a huznī wa dzahāba hammī.',
    translation:
      'Ya Allah, jadikanlah Al-Qur’an penyejuk hatiku, cahaya dadaku, penghapus kesedihanku, dan penghilang kegelisahanku.',
    source: 'HR. Ahmad no. 3712 (Shahih)',
    targetCount: 1,
  },
  {
    id: 'sayyidul-istighfar',
    category: 'dzikir',
    title: 'Sayyidul Istighfar (Pagi & Petang)',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta khalaqtanī wa anā ‘abduka wa anā ‘alā ‘ahdika wa wa‘dika mastatha‘tu, a‘ūdzu bika min syarri mā shana‘tu, abū’u laka bini‘matika ‘alayya wa abū’u bidzanbī faghfirlī fa innahu lā yaghfirudz-dzunūba illā anta.',
    translation:
      'Ya Allah, Engkau adalah Rabb-ku, tiada sesembahan yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku berada di atas perjanjian dan janji-Mu semampuku. Aku berlindung kepada-Mu dari keburukan perbuatanku. Aku mengakui nikmat-Mu kepadaku dan mengakui dosaku, maka ampunilah aku karena tiada yang mengampuni dosa selain Engkau.',
    source: 'HR. Bukhari no. 6306',
    targetCount: 1,
  },
  {
    id: 'dzikir-tasbih-tahmid',
    category: 'dzikir',
    title: 'Tasbih & Tahmid Pagi Petang',
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ',
    latin: 'Subhānallāhi wa bihamdih.',
    translation: 'Maha Suci Allah dan segala puji bagi-Nya.',
    source: 'HR. Muslim no. 2692 (dibaca 100x pagi & petang)',
    targetCount: 100,
  },
  {
    id: 'dzikir-istighfar-ringkas',
    category: 'dzikir',
    title: 'Istighfar Harian Ramadan',
    arabic: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    latin: 'Astaghfirullāhal-‘azhīma wa atūbu ilaih.',
    translation: 'Aku memohon ampun kepada Allah Yang Maha Agung dan bertaubat kepada-Nya.',
    source: 'HR. Bukhari & Muslim',
    targetCount: 33,
  },
];
