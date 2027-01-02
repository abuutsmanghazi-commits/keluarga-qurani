export type DuaCategory =
  | 'dzikir_pagi'
  | 'dzikir_petang'
  | 'setelah_shalat'
  | 'harian'
  | 'puasa'
  | 'lailatul_qadar'
  | 'quran';

export interface RamadanDua {
  id: string;
  category: DuaCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  fadhilah: string;
  source: string;
  targetCount: number;
  quranRef?: { surah: number; ayah: number };
}

export const DUA_CATEGORY_LABELS: Record<DuaCategory, string> = {
  dzikir_pagi: 'Dzikir Pagi',
  dzikir_petang: 'Dzikir Petang',
  setelah_shalat: 'Setelah Shalat',
  harian: 'Doa Harian',
  puasa: 'Puasa & Berbuka',
  lailatul_qadar: 'Lailatul Qadar',
  quran: "Al-Qur'an",
};

export const RAMADAN_DUAS: RamadanDua[] = [
  // ================= DZIKIR PAGI (Sunnah) =================
  {
    id: 'pagi-ayat-kursi',
    category: 'dzikir_pagi',
    title: 'Ayat Kursi (Dzikir Pagi)',
    arabic:
      'اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    latin:
      'Allāhu lā ilāha illā huwal-hayyul-qayyūm, lā ta’khudzuhu sinatuw-wa lā naum, lahu mā fis-samāwāti wa mā fil-ardh...',
    translation:
      'Allah, tidak ada tuhan yang berhak disembah selain Dia Yang Maha Hidup lagi terus-menerus mengurus makhluk-Nya. Tidak mengantuk dan tidak tidur. Milik-Nya apa yang di langit dan di bumi...',
    fadhilah:
      'Barang siapa membacanya di waktu pagi, ia akan dilindungi dari gangguan jin hingga petang hari.',
    source: 'QS. Al-Baqarah: 255 • HR. Al-Hakim (Shahih)',
    targetCount: 1,
    quranRef: { surah: 2, ayah: 255 },
  },
  {
    id: 'pagi-muawwidzat',
    category: 'dzikir_pagi',
    title: 'Al-Ikhlas, Al-Falaq & An-Nas (Pagi)',
    arabic:
      'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    latin:
      'Qul huwallāhu ahad, Allāhush-shamad, lam yalid wa lam yūlad, wa lam yakul-lahū kufuwan ahad. (Dilanjutkan QS. Al-Falaq & An-Nas masing-masing 3x).',
    translation:
      'Katakanlah (Muhammad): Dialah Allah Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia.',
    fadhilah:
      'Membaca 3 surat ini masing-masing 3 kali pada pagi dan petang cukup untuk melindungi diri dari segala keburukan.',
    source: 'HR. Abu Dawud no. 5082 & Tirmidzi no. 3575 (Shahih)',
    targetCount: 3,
    quranRef: { surah: 112, ayah: 1 },
  },
  {
    id: 'pagi-ashbahna',
    category: 'dzikir_pagi',
    title: 'Dzikir Memasuki Waktu Pagi',
    arabic:
      'اَللّٰهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
    latin:
      'Allāhumma bika ashbahnā wa bika amsainā wa bika nahyā wa bika namūtu wa ilaikan-nusyūr.',
    translation:
      'Ya Allah, dengan rahmat dan pertolongan-Mu kami memasuki waktu pagi, dengan-Mu kami memasuki waktu petang, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami dibangkitkan.',
    fadhilah:
      'Menyerahkan awal hari sepenuhnya kepada penjagaan dan taufik Allah Ta’ala.',
    source: 'HR. Tirmidzi no. 3391 (Shahih)',
    targetCount: 1,
  },
  {
    id: 'pagi-sayyidul-istighfar',
    category: 'dzikir_pagi',
    title: 'Sayyidul Istighfar (Pagi)',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta khalaqtanī wa anā ‘abduka wa anā ‘alā ‘ahdika wa wa‘dika mastatha‘tu, a‘ūdzu bika min syarri mā shana‘tu, abū’u laka bini‘matika ‘alayya wa abū’u bidzanbī faghfirlī fa innahu lā yaghfirudz-dzunūba illā anta.',
    translation:
      'Ya Allah, Engkau adalah Rabb-ku, tiada sesembahan yang berhak disembah selain Engkau. Engkau menciptakanku dan aku hamba-Mu... maka ampunilah aku karena tiada yang mengampuni dosa selain Engkau.',
    fadhilah:
      'Penghulu segala istighfar; barang siapa membacanya di pagi hari dengan penuh keyakinan lalu wafat sebelum petang, maka ia termasuk penghuni surga.',
    source: 'HR. Bukhari no. 6306',
    targetCount: 1,
  },
  {
    id: 'pagi-radhitu',
    category: 'dzikir_pagi',
    title: 'Ridha Allah sebagai Rabb (Pagi)',
    arabic:
      'رَضِيتُ بِاللّٰهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    latin:
      'Radhītu billāhi rabbā, wa bil-islāmi dīnā, wa bi Muhammadin shallallāhu ‘alaihi wa sallama nabiyyā.',
    translation:
      'Aku ridha Allah sebagai Rabb-ku, Islam sebagai agamaku, dan Muhammad shallallahu ‘alaihi wa sallam sebagai nabiku.',
    fadhilah:
      'Barang siapa membacanya 3 kali pada pagi dan petang, Allah pasti menjadikannya ridha pada hari kiamat.',
    source: 'HR. Ahmad no. 18967 & Abu Dawud no. 5072',
    targetCount: 3,
  },
  {
    id: 'pagi-bismillah-la-yadhurru',
    category: 'dzikir_pagi',
    title: 'Perlindungan dari Segala Bahaya (Pagi)',
    arabic:
      'بِسْمِ اللّٰهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    latin:
      'Bismillāhil-ladzī lā yadhurru ma‘asmihi syai’un fil-ardhi wa lā fis-samā’i wa huwas-samī‘ul-‘alīm.',
    translation:
      'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan, dan Dialah Yang Maha Mendengar lagi Maha Mengetahui.',
    fadhilah:
      'Barang siapa membacanya 3 kali di waktu pagi, tidak ada bahaya mendadak yang akan menimpanya hingga petang.',
    source: 'HR. Abu Dawud no. 5088 & Tirmidzi no. 3388 (Shahih)',
    targetCount: 3,
  },
  {
    id: 'pagi-ya-hayyu',
    category: 'dzikir_pagi',
    title: 'Istighatsah Memohon Perbaikan Urusan',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    latin:
      'Yā hayyu yā qayyūmu birahmatika astaghīts, ashlih lī sya’nī kullahu wa lā takilnī ilā nafsī tharfata ‘ain.',
    translation:
      'Wahai Yang Maha Hidup lagi Maha Berdiri Sendiri, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.',
    fadhilah:
      'Wasiat langsung Nabi ﷺ kepada Fatimah radhiyallahu ‘anha agar dibaca setiap pagi dan petang.',
    source: 'HR. Al-Hakim & An-Nasa’i (Hasan)',
    targetCount: 1,
  },
  {
    id: 'pagi-tasbih-100',
    category: 'dzikir_pagi',
    title: 'Tasbih & Tahmid 100x (Pagi)',
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ',
    latin: 'Subhānallāhi wa bihamdih.',
    translation: 'Maha Suci Allah dan segala puji bagi-Nya.',
    fadhilah:
      'Barang siapa membacanya 100 kali pada pagi dan petang, dihapuskan dosa-dosanya walau sebanyak buih di lautan.',
    source: 'HR. Muslim no. 2692',
    targetCount: 100,
  },

  // ================= DZIKIR PETANG (Sunnah) =================
  {
    id: 'petang-amsayna',
    category: 'dzikir_petang',
    title: 'Dzikir Memasuki Waktu Petang',
    arabic:
      'اَللّٰهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
    latin:
      'Allāhumma bika amsainā wa bika ashbahnā wa bika nahyā wa bika namūtu wa ilaikal-mashīr.',
    translation:
      'Ya Allah, dengan rahmat-Mu kami memasuki waktu petang, dengan-Mu kami memasuki waktu pagi, dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali.',
    fadhilah:
      'Menutup sore hari dengan tawakal dan syukur kepada Allah Ta’ala.',
    source: 'HR. Tirmidzi no. 3391 (Shahih)',
    targetCount: 1,
  },
  {
    id: 'petang-audzu-kalimat',
    category: 'dzikir_petang',
    title: 'Perlindungan Malam dari Makhluk Berbahaya',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    latin: 'A‘ūdzu bikalimātillāhit-tāmmāti min syarri mā khalaq.',
    translation:
      'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang diciptakan-Nya.',
    fadhilah:
      'Dibaca 3 kali di waktu petang; melindunginya dari sengatan binatang berbisa dan gangguan malam.',
    source: 'HR. Muslim no. 2709 & Tirmidzi no. 3604',
    targetCount: 3,
  },
  {
    id: 'petang-sayyidul-istighfar',
    category: 'dzikir_petang',
    title: 'Sayyidul Istighfar (Petang)',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta khalaqtanī wa anā ‘abduka...',
    translation:
      'Ya Allah, Engkau adalah Rabb-ku, tiada sesembahan yang berhak disembah selain Engkau... ampunilah aku karena tiada yang mengampuni dosa selain Engkau.',
    fadhilah:
      'Barang siapa membacanya di waktu petang dengan penuh keyakinan lalu wafat di malam itu, ia termasuk penghuni surga.',
    source: 'HR. Bukhari no. 6306',
    targetCount: 1,
  },
  {
    id: 'petang-bismillah-la-yadhurru',
    category: 'dzikir_petang',
    title: 'Perlindungan dari Segala Bahaya (Petang)',
    arabic:
      'بِسْمِ اللّٰهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    latin:
      'Bismillāhil-ladzī lā yadhurru ma‘asmihi syai’un fil-ardhi wa lā fis-samā’i wa huwas-samī‘ul-‘alīm.',
    translation:
      'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan.',
    fadhilah:
      'Dibaca 3 kali di waktu petang agar terjaga dari segala musibah hingga pagi.',
    source: 'HR. Abu Dawud no. 5088 (Shahih)',
    targetCount: 3,
  },
  {
    id: 'petang-shalawat',
    category: 'dzikir_petang',
    title: 'Shalawat Nabi (Pagi & Petang)',
    arabic: 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    latin: 'Allāhumma shalli wa sallim ‘alā nabiyyinā Muhammad.',
    translation:
      'Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad.',
    fadhilah:
      'Barang siapa bershalawat 10 kali di pagi dan 10 kali di petang hari, ia akan mendapatkan syafaat Nabi ﷺ pada hari kiamat.',
    source: 'HR. Ath-Thabrani (Hasan)',
    targetCount: 10,
  },

  // ================= DZIKIR SETELAH SHALAT =================
  {
    id: 'shalat-istighfar-salam',
    category: 'setelah_shalat',
    title: 'Istighfar 3x & Allahumma Antas-Salam',
    arabic:
      'أَسْتَغْفِرُ اللّٰهَ (٣×) اَللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    latin:
      'Astaghfirullāh (3x). Allāhumma antas-salāmu wa minkas-salām, tabārakta yā dzal-jalāli wal-ikrām.',
    translation:
      'Aku memohon ampun kepada Allah (3x). Ya Allah, Engkau Maha Sejahtera dan dari-Mu keselamatan, Maha Berkah Engkau wahai Pemilik keagungan dan kemuliaan.',
    fadhilah:
      'Bacaan pertama yang langsung diucapkan Rasulullah ﷺ begitu selesai salam dari shalat fardhu.',
    source: 'HR. Muslim no. 591',
    targetCount: 3,
  },
  {
    id: 'shalat-tasbih-33',
    category: 'setelah_shalat',
    title: 'Subhanallah (33x Setelah Shalat)',
    arabic: 'سُبْحَانَ اللّٰهِ',
    latin: 'Subhānallāh.',
    translation: 'Maha Suci Allah.',
    fadhilah:
      'Bagian dari dzikir 33x Subhanallah, 33x Alhamdulillah, 33x Allahu Akbar yang menghapus dosa meski sebanyak buih di lautan.',
    source: 'HR. Muslim no. 597',
    targetCount: 33,
  },
  {
    id: 'shalat-tahmid-33',
    category: 'setelah_shalat',
    title: 'Alhamdulillah (33x Setelah Shalat)',
    arabic: 'اَلْحَمْدُ لِلّٰهِ',
    latin: 'Alhamdulillāh.',
    translation: 'Segala puji bagi Allah.',
    fadhilah: 'Memenuhi timbangan kebaikan seorang mukmin di hari kiamat.',
    source: 'HR. Muslim no. 597',
    targetCount: 33,
  },
  {
    id: 'shalat-takbir-33',
    category: 'setelah_shalat',
    title: 'Allahu Akbar (33x Setelah Shalat)',
    arabic: 'اَللّٰهُ أَكْبَرُ',
    latin: 'Allāhu Akbar.',
    translation: 'Allah Maha Besar.',
    fadhilah:
      'Disempurnakan menjadi 100 dengan tahlil: La ilaha illallahu wahdahu la syarika lah...',
    source: 'HR. Muslim no. 597',
    targetCount: 33,
  },
  {
    id: 'shalat-tahlil-penutup',
    category: 'setelah_shalat',
    title: 'Tahlil Penutup Dzikir Shalat',
    arabic:
      'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    latin:
      'Lā ilāha illallāhu wahdahu lā syarīka lah, lahul-mulku wa lahul-hamdu wa huwa ‘alā kulli syai’in qadīr.',
    translation:
      'Tiada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji, dan Dia Maha Kuasa atas segala sesuatu.',
    fadhilah:
      'Menyempurnakan hitungan 100 setelah shalat; diampuni kesalahan-kesalahan walau sebanyak buih di lautan.',
    source: 'HR. Muslim no. 597',
    targetCount: 1,
  },

  // ================= DOA HARIAN ANAK & KELUARGA =================
  {
    id: 'doa-sebelum-makan',
    category: 'harian',
    title: 'Doa Sebelum Makan',
    arabic: 'بِسْمِ اللّٰهِ',
    latin: 'Bismillāh.',
    translation: 'Dengan menyebut nama Allah.',
    fadhilah: 'Makanan menjadi berkah dan setan tidak ikut makan bersama kita.',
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
    fadhilah: 'Diampuni dosa-dosa kecil yang telah lalu.',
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
    fadhilah: 'Menjadikan tidur bernilai ibadah dan berada dalam penjagaan Allah.',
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
    fadhilah: 'Membuka hari dengan rasa syukur atas nikmat kehidupan baru.',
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
    fadhilah: 'Amal jariyah anak shalih yang terus mengalirkan pahala bagi orang tua.',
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
    fadhilah: 'Memohon ilmu yang bermanfaat dan pemahaman yang mudah.',
    source: 'QS. Taha: 114',
    targetCount: 1,
  },
  {
    id: 'doa-keluar-rumah',
    category: 'harian',
    title: 'Doa Keluar Rumah',
    arabic: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',
    latin: 'Bismillāhi tawakkaltu ‘alallāhi wa lā haula wa lā quwwata illā billāh.',
    translation:
      'Dengan nama Allah, aku bertawakal kepada Allah. Tiada daya dan kekuatan kecuali dengan pertolongan Allah.',
    fadhilah:
      'Diberi petunjuk, dicukupkan urusannya, dijaga dari bahaya, dan setan menjauh darinya.',
    source: 'HR. Abu Dawud no. 5095 & Tirmidzi no. 3426',
    targetCount: 1,
  },
  {
    id: 'doa-masuk-kamar-mandi',
    category: 'harian',
    title: 'Doa Masuk Kamar Mandi',
    arabic: 'اَللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    latin: 'Allāhumma innī a‘ūdzu bika minal-khubutsi wal-khabā’its.',
    translation: 'Ya Allah, aku berlindung kepada-Mu dari gangguan setan laki-laki dan perempuan.',
    fadhilah: 'Melindungi diri dari gangguan jin saat berada di kamar mandi.',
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
    fadhilah: 'Sunnah dibaca setiap keluar kamar mandi mendahulukan kaki kanan.',
    source: 'HR. Abu Dawud no. 30 & Tirmidzi no. 7',
    targetCount: 1,
  },
  {
    id: 'doa-masuk-masjid',
    category: 'harian',
    title: 'Doa Masuk Masjid',
    arabic: 'اَللّٰهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    latin: 'Allāhummaftah lī abwāba rahmatik.',
    translation: 'Ya Allah, bukakanlah bagiku pintu-pintu rahmat-Mu.',
    fadhilah: 'Dibaca saat melangkah masuk masjid dengan kaki kanan.',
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
    fadhilah: 'Dibaca saat melangkah keluar masjid dengan kaki kiri.',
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
    fadhilah: 'Memohon keselamatan dan keberkahan selama perjalanan keluarga.',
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
    fadhilah: 'Waktu turun hujan adalah salah satu waktu mustajab untuk berdoa.',
    source: 'HR. Bukhari no. 1032',
    targetCount: 1,
  },

  // ================= PUASA, LAILATUL QADAR & AL-QUR'AN =================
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
    fadhilah: 'Menghadirkan tekad ikhlas di malam hari sebelum terbit fajar.',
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
    fadhilah: 'Doa orang berpuasa saat berbuka termasuk doa yang tidak tertolak.',
    source: 'HR. Abu Dawud no. 2357 (Hasan)',
    targetCount: 1,
  },
  {
    id: 'doa-lailatul-qadar',
    category: 'lailatul_qadar',
    title: 'Doa Malam Lailatul Qadar',
    arabic: 'اَللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    latin: 'Allāhumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘annī.',
    translation:
      'Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.',
    fadhilah:
      'Doa paling utama yang diajarkan Rasulullah ﷺ kepada Aisyah radhiyallahu ‘anha untuk 10 malam terakhir Ramadan.',
    source: 'HR. Tirmidzi no. 3513 (Shahih)',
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
    fadhilah: 'Doa yang paling sering dibaca oleh Nabi Muhammad ﷺ.',
    source: 'QS. Al-Baqarah: 201',
    targetCount: 3,
    quranRef: { surah: 2, ayah: 201 },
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
    fadhilah: 'Doa ‘Ibadurrahman untuk membangun keluarga Qur’ani yang harmonis.',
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
    fadhilah: 'Allah menghilangkan kesedihan dan menggantinya dengan kelapangan hati.',
    source: 'HR. Ahmad no. 3712 (Shahih)',
    targetCount: 1,
  },
];
