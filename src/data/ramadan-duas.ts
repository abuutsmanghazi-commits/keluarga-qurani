export type DuaCategory = 'puasa' | 'lailatul_qadar' | 'quran' | 'dzikir' | 'harian';

export interface RamadanDua {
  id: string;
  category: DuaCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  targetCount: number;
  quranRef?: { surah: number; ayah: number };
}

export const DUA_CATEGORY_LABELS: Record<DuaCategory, string> = {
  puasa: 'Puasa & Berbuka',
  harian: 'Doa Harian Anak',
  lailatul_qadar: 'Lailatul Qadar',
  quran: "Al-Qur'an",
  dzikir: 'Dzikir Pagi & Petang',
};

export const RAMADAN_DUAS: RamadanDua[] = [
  // Puasa & Berbuka (3)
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
    arabic: 'اَللّٰهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    latin: 'Allāhumma laka shumtu wa ‘alā rizqika afthartu.',
    translation:
      'Ya Allah, hanya untuk-Mu aku berpuasa dan atas rezeki-Mu aku berbuka.',
    source: 'HR. Abu Dawud no. 2358',
    targetCount: 1,
  },

  // Doa Harian Anak & Keluarga (14 — total 24 doa!)
  {
    id: 'doa-sebelum-makan',
    category: 'harian',
    title: 'Doa Sebelum Makan',
    arabic: 'بِسْمِ اللّٰهِ',
    latin: 'Bismillāh (dan jika lupa di awal: Bismillāhi fī awwalihi wa ākhirihi).',
    translation: 'Dengan menyebut nama Allah.',
    source: 'HR. Bukhari no. 5376 & Abu Dawud no. 3767',
    targetCount: 1,
  },
  {
    id: 'doa-sesudah-makan',
    category: 'harian',
    title: 'Doa Sesudah Makan',
    arabic:
      'اَلْحَمْدُ لِلّٰهِ الَّذِي أَطْعَمَنِي هٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    latin:
      'Alhamdulillāhil-ladzī ath‘amanī hādzā wa razaqanīhi min ghairi haulin minnī wa lā quwwah.',
    translation:
      'Segala puji bagi Allah yang telah memberiku makanan ini dan merezekikannya kepadaku tanpa daya dan kekuatan dariku.',
    source: 'HR. Tirmidzi no. 3458 (Hasan)',
    targetCount: 1,
  },
  {
    id: 'doa-sebelum-tidur',
    category: 'harian',
    title: 'Doa Sebelum Tidur',
    arabic: 'بِاسْمِكَ اللّٰهُمَّ أَمُوتُ وَأَحْيَا',
    latin: 'Bismikallāhumma amūtu wa ahyā.',
    translation: 'Dengan nama-Mu ya Allah, aku mati dan aku hidup.',
    source: 'HR. Bukhari no. 6324',
    targetCount: 1,
  },
  {
    id: 'doa-bangun-tidur',
    category: 'harian',
    title: 'Doa Bangun Tidur',
    arabic:
      'اَلْحَمْدُ لِلّٰهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    latin:
      'Alhamdulillāhil-ladzī ahyānā ba‘da mā amātanā wa ilaihin-nusyūr.',
    translation:
      'Segala puji bagi Allah yang telah menghidupkan kami setelah mematikan kami, dan kepada-Nya kami kembali.',
    source: 'HR. Bukhari no. 6312',
    targetCount: 1,
  },
  {
    id: 'doa-kedua-orang-tua',
    category: 'harian',
    title: 'Doa untuk Kedua Orang Tua',
    arabic: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    latin: 'Rabbighfirlī wa liwālidayya warhamhumā kamā rabbayānī shaghīrā.',
    translation:
      'Ya Rabb-ku, ampunilah aku dan kedua orang tuaku, serta sayangilah keduanya sebagaimana mereka menyayangiku di waktu kecil.',
    source: 'QS. Al-Isra’: 24',
    targetCount: 3,
  },
  {
    id: 'doa-sebelum-belajar',
    category: 'harian',
    title: 'Doa Sebelum Belajar',
    arabic: 'رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا',
    latin: 'Rabbi zidnī ‘ilman warzuqnī fahmā.',
    translation: 'Ya Rabb-ku, tambahkanlah ilmu kepadaku dan berilah aku pemahaman yang baik.',
    source: 'QS. Taha: 114 & doa masyhur penuntut ilmu',
    targetCount: 1,
  },
  {
    id: 'doa-masuk-kamar-mandi',
    category: 'harian',
    title: 'Doa Masuk Kamar Mandi',
    arabic: 'اَللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    latin: 'Allāhumma innī a‘ūdzu bika minal-khubutsi wal-khabā’its.',
    translation: 'Ya Allah, sesungguhnya aku berlindung kepada-Mu dari gangguan setan laki-laki dan perempuan.',
    source: 'HR. Bukhari no. 142 & Muslim no. 375',
    targetCount: 1,
  },
  {
    id: 'doa-keluar-kamar-mandi',
    category: 'harian',
    title: 'Doa Keluar Kamar Mandi',
    arabic: 'غُفْرَانَكَ',
    latin: 'Ghufrānaka.',
    translation: 'Aku memohon ampunan-Mu (ya Allah).',
    source: 'HR. Abu Dawud no. 30 & Tirmidzi no. 7 (Shahih)',
    targetCount: 1,
  },
  {
    id: 'doa-keluar-rumah',
    category: 'harian',
    title: 'Doa Keluar Rumah',
    arabic: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',
    latin: 'Bismillāhi tawakkaltu ‘alallāhi wa lā haula wa lā quwwata illā billāh.',
    translation: 'Dengan nama Allah, aku bertawakal kepada Allah. Tiada daya dan kekuatan kecuali dengan pertolongan Allah.',
    source: 'HR. Abu Dawud no. 5095 & Tirmidzi no. 3426',
    targetCount: 1,
  },
  {
    id: 'doa-masuk-masjid',
    category: 'harian',
    title: 'Doa Masuk Masjid',
    arabic: 'اَللّٰهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allāhummaftah lī abwāba rahmatik.',
    translation: 'Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu.',
    source: 'HR. Muslim no. 713',
    targetCount: 1,
  },
  {
    id: 'doa-keluar-masjid',
    category: 'harian',
    title: 'Doa Keluar Masjid',
    arabic: 'اَللّٰهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    latin: 'Allāhumma innī as’aluka min fadhlik.',
    translation: 'Ya Allah, sesungguhnya aku memohon kepada-Mu sebagian dari karunia-Mu.',
    source: 'HR. Muslim no. 713',
    targetCount: 1,
  },
  {
    id: 'doa-naik-kendaraan',
    category: 'harian',
    title: 'Doa Naik Kendaraan',
    arabic:
      'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ',
    latin:
      'Subhānal-ladzī sakhkhara lanā hādzā wa mā kunnā lahū muqrinīn, wa innā ilā rabbinā lamunqalibūn.',
    translation:
      'Maha Suci Allah yang telah menundukkan kendaraan ini bagi kami, padahal kami sebelumnya tidak mampu menguasainya, dan sesungguhnya kami akan kembali kepada Rabb kami.',
    source: 'QS. Az-Zukhruf: 13–14',
    targetCount: 1,
  },
  {
    id: 'doa-turun-hujan',
    category: 'harian',
    title: 'Doa Ketika Turun Hujan',
    arabic: 'اَللّٰهُمَّ صَيِّبًا نَافِعًا',
    latin: 'Allāhumma shayyiban nāfi‘ā.',
    translation: 'Ya Allah, turunkanlah hujan yang bermanfaat.',
    source: 'HR. Bukhari no. 1032',
    targetCount: 1,
  },
  {
    id: 'doa-bercermin',
    category: 'harian',
    title: 'Doa Memohon Akhlak Mulia',
    arabic: 'اَللّٰهُمَّ كَمَا حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي',
    latin: 'Allāhumma kamā hassanta khalqī fa hassin khuluqī.',
    translation: 'Ya Allah, sebagaimana Engkau telah memperindah penciptaanku, maka perindahlah akhlakku.',
    source: 'HR. Ahmad no. 24392 (Shahih)',
    targetCount: 1,
  },

  // Lailatul Qadar (2)
  {
    id: 'doa-lailatul-qadar',
    category: 'lailatul_qadar',
    title: 'Doa Malam Lailatul Qadar',
    arabic: 'اَللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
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
    quranRef: { surah: 2, ayah: 201 },
  },

  // Al-Qur'an (2)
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
    quranRef: { surah: 25, ayah: 74 },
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

  // Dzikir Pagi & Petang (3)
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
