export type MakhrajGroup = 'tenggorokan' | 'lidah' | 'bibir' | 'rongga';

export const AYMAN_SUWAID_PLAYLIST_URL =
  'https://www.youtube.com/playlist?list=PLAlKX7OdTPPbUICvGO1w_xFGorWbtBWLu';

export interface HijaiyahLetter {
  id: string;
  char: string;
  name: string;
  makhrajGroup: MakhrajGroup;
  makhrajDetail: string;
  fathah: string;
  kasrah: string;
  dhammah: string;
  sifat: string[];
  tip: string;
  youtubeVideoId: string;
}

export const MAKHRAJ_STYLES: Record<
  MakhrajGroup,
  { label: string; bg: string; border: string; text: string; badge: string }
> = {
  tenggorokan: {
    label: 'Tenggorokan (Al-Halq)',
    bg: 'bg-[#FCE7F3]',
    border: 'border-[#F472B6]',
    text: 'text-[#B81F64]',
    badge: 'bg-[#EC4899] text-white',
  },
  lidah: {
    label: 'Lidah (Al-Lisan)',
    bg: 'bg-[#DBEAFE]',
    border: 'border-[#60A5FA]',
    text: 'text-[#1842B4]',
    badge: 'bg-[#2563EB] text-white',
  },
  bibir: {
    label: 'Bibir (Asy-Syafatan)',
    bg: 'bg-[#FEF4C7]',
    border: 'border-[#F59E0B]',
    text: 'text-[#B45309]',
    badge: 'bg-[#F59E0B] text-white',
  },
  rongga: {
    label: 'Rongga Mulut (Al-Jauf)',
    bg: 'bg-[#DCFCE7]',
    border: 'border-[#4ADE80]',
    text: 'text-[#137336]',
    badge: 'bg-[#22C55E] text-white',
  },
};

export const HIJAIYAH_LETTERS: HijaiyahLetter[] = [
  { id: 'alif', char: 'ا', name: 'Alif', makhrajGroup: 'rongga', makhrajDetail: 'Keluar dari rongga mulut dan tenggorokan saat memanjangkan bunyi.', fathah: 'a', kasrah: 'i', dhammah: 'u', sifat: ['Mad', 'Jahr', 'Istifal'], tip: 'Buka mulut dengan rileks untuk bunyi vokal panjang.', youtubeVideoId: 'BipwBuQ1IVY' },
  { id: 'ba', char: 'ب', name: 'Ba', makhrajGroup: 'bibir', makhrajDetail: 'Merapatkan kedua bibir bagian dalam dengan lembut.', fathah: 'ba', kasrah: 'bi', dhammah: 'bu', sifat: ['Jahr', 'Syiddah', 'Qalqalah'], tip: 'Saat sukun memantul ringan (qalqalah).', youtubeVideoId: 'ZWArlt5aOT4' },
  { id: 'ta', char: 'ت', name: 'Ta', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah menempel pada pangkal gigi seri atas.', fathah: 'ta', kasrah: 'ti', dhammah: 'tu', sifat: ['Hams', 'Syiddah', 'Istifal'], tip: 'Ada hembusan napas halus saat sukun.', youtubeVideoId: '3m_TZd8ZyFw' },
  { id: 'tsa', char: 'ث', name: 'Tsa', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah sedikit keluar menyentuh ujung gigi seri atas.', fathah: 'tsa', kasrah: 'tsi', dhammah: 'tsu', sifat: ['Hams', 'Rakhawah', 'Istifal'], tip: 'Lembut, jangan tertukar dengan huruf Sin.', youtubeVideoId: 'ndtzkBU_md4' },
  { id: 'jim', char: 'ج', name: 'Jim', makhrajGroup: 'lidah', makhrajDetail: 'Tengah lidah menempel ke langit-langit atas.', fathah: 'ja', kasrah: 'ji', dhammah: 'ju', sifat: ['Jahr', 'Syiddah', 'Qalqalah'], tip: 'Ucapkan mantap tanpa desis angin.', youtubeVideoId: 'PpaDPFWhVSw' },
  { id: 'ha_kecil', char: 'ح', name: 'Ha (Kecil)', makhrajGroup: 'tenggorokan', makhrajDetail: 'Tengah tenggorokan, mengalir bersih seperti mengembus kaca.', fathah: 'ha', kasrah: 'hi', dhammah: 'hu', sifat: ['Hams', 'Rakhawah', 'Istifal'], tip: 'Bunyinya pedas bersih dari tengah tenggorokan.', youtubeVideoId: 'DFTUoU4ZXmU' },
  { id: 'kha', char: 'خ', name: 'Kha', makhrajGroup: 'tenggorokan', makhrajDetail: 'Ujung tenggorokan (dekat langit-langit lembut).', fathah: 'kho', kasrah: 'khi', dhammah: 'khu', sifat: ['Hams', 'Rakhawah', 'Isti’la'], tip: 'Suara tebal dan sedikit bergetar di atas tenggorokan.', youtubeVideoId: 'K6N7k-JCiWY' },
  { id: 'dal', char: 'د', name: 'Dal', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah menyentuh pangkal gigi seri atas.', fathah: 'da', kasrah: 'di', dhammah: 'du', sifat: ['Jahr', 'Syiddah', 'Qalqalah'], tip: 'Memantul jelas ketika berharakat sukun.', youtubeVideoId: 'P2QDjDTqV-k' },
  { id: 'dzal', char: 'ذ', name: 'Dzal', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah menyentuh ujung gigi seri atas dengan getaran.', fathah: 'dza', kasrah: 'dzi', dhammah: 'dzu', sifat: ['Jahr', 'Rakhawah', 'Istifal'], tip: 'Seperti Tsa tetapi bersuara bergetar.', youtubeVideoId: 'WzVqMzb3Mm8' },
  { id: 'ra', char: 'ر', name: 'Ra', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah sedikit melengkung menyentuh gusi atas.', fathah: 'ro', kasrah: 'ri', dhammah: 'ru', sifat: ['Jahr', 'Tawassuth', 'Takrir'], tip: 'Cukup 1 getaran lembut, tidak berlebihan.', youtubeVideoId: 'az_K_u7Ca7E' },
  { id: 'zai', char: 'ز', name: 'Zai', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah dekat gigi seri bawah dengan bunyi mendesis.', fathah: 'za', kasrah: 'zi', dhammah: 'zu', sifat: ['Jahr', 'Rakhawah', 'Shafir'], tip: 'Seperti dengung lebah yang tajam.', youtubeVideoId: 'ahXqGxLdYYU' },
  { id: 'sin', char: 'س', name: 'Sin', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah di belakang gigi seri bawah.', fathah: 'sa', kasrah: 'si', dhammah: 'su', sifat: ['Hams', 'Rakhawah', 'Shafir'], tip: 'Desis tipis dan ringan.', youtubeVideoId: 's5EcgmQqXvA' },
  { id: 'syin', char: 'ش', name: 'Syin', makhrajGroup: 'lidah', makhrajDetail: 'Tengah lidah menghadap langit-langit atas dengan angin menyebar.', fathah: 'sya', kasrah: 'syi', dhammah: 'syu', sifat: ['Hams', 'Rakhawah', 'Tafasyi'], tip: 'Angin menyebar luas di dalam mulut.', youtubeVideoId: 'yfrytwfI22g' },
  { id: 'shad', char: 'ص', name: 'Shad', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah di belakang gigi seri bawah sambil mengangkat pangkal lidah.', fathah: 'sho', kasrah: 'shi', dhammah: 'shu', sifat: ['Hams', 'Isti’la', 'Ithbaq', 'Shafir'], tip: 'Desis kuat dan tebal, mulut tetap santai.', youtubeVideoId: '2aluLMAgefY' },
  { id: 'dhad', char: 'ض', name: 'Dhad', makhrajGroup: 'lidah', makhrajDetail: 'Sisi lidah menempel ke gigi geraham atas.', fathah: 'dho', kasrah: 'dhi', dhammah: 'dhu', sifat: ['Jahr', 'Rakhawah', 'Isti’la', 'Istithalah'], tip: 'Suara tebal mengalir memanjang dari tepi lidah.', youtubeVideoId: 'nYTu2e8p3B8' },
  { id: 'tha', char: 'ط', name: 'Tha', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah di pangkal gigi seri atas dengan pangkal lidah terangkat.', fathah: 'tho', kasrah: 'thi', dhammah: 'thu', sifat: ['Jahr', 'Syiddah', 'Isti’la', 'Qalqalah'], tip: 'Huruf paling tebal dan mantap, memantul saat sukun.', youtubeVideoId: 'MMy4d9Hfz2s' },
  { id: 'zha', char: 'ظ', name: 'Zha', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah di ujung gigi seri atas dengan suara tebal.', fathah: 'zho', kasrah: 'zhi', dhammah: 'zhu', sifat: ['Jahr', 'Rakhawah', 'Isti’la', 'Ithbaq'], tip: 'Seperti Dzal versi tebal.', youtubeVideoId: 'SYKYHlW9MaM' },
  { id: 'ain', char: 'ع', name: '‘Ain', makhrajGroup: 'tenggorokan', makhrajDetail: 'Tengah tenggorokan dengan suara mengalir lembut.', fathah: '‘a', kasrah: '‘i', dhammah: '‘u', sifat: ['Jahr', 'Tawassuth', 'Istifal'], tip: 'Beda dengan Alif/Hamzah, terasa hangat di tengah leher.', youtubeVideoId: 'DFTUoU4ZXmU' },
  { id: 'ghain', char: 'غ', name: 'Ghain', makhrajGroup: 'tenggorokan', makhrajDetail: 'Atas tenggorokan seperti bunyi kumur ringan.', fathah: 'gho', kasrah: 'ghi', dhammah: 'ghu', sifat: ['Jahr', 'Rakhawah', 'Isti’la'], tip: 'Tebal dan lembut dari bagian atas tenggorokan.', youtubeVideoId: 'K6N7k-JCiWY' },
  { id: 'fa', char: 'ف', name: 'Fa', makhrajGroup: 'bibir', makhrajDetail: 'Ujung gigi seri atas menyentuh perut bibir bawah.', fathah: 'fa', kasrah: 'fi', dhammah: 'fu', sifat: ['Hams', 'Rakhawah', 'Istifal'], tip: 'Biarkan angin keluar halus di sela gigi dan bibir.', youtubeVideoId: 'a_4DTJc5opo' },
  { id: 'qaf', char: 'ق', name: 'Qaf', makhrajGroup: 'lidah', makhrajDetail: 'Pangkal lidah paling belakang naik ke langit-langit lembut.', fathah: 'qo', kasrah: 'qi', dhammah: 'qu', sifat: ['Jahr', 'Syiddah', 'Isti’la', 'Qalqalah'], tip: 'Tebal dan memantul bulat saat sukun.', youtubeVideoId: 'gj_y7XXsUYg' },
  { id: 'kaf', char: 'ك', name: 'Kaf', makhrajGroup: 'lidah', makhrajDetail: 'Pangkal lidah sedikit lebih maju dari Qaf.', fathah: 'ka', kasrah: 'ki', dhammah: 'ku', sifat: ['Hams', 'Syiddah', 'Istifal'], tip: 'Tipis dan ada sedikit hembusan saat sukun.', youtubeVideoId: 'r6ok4eVFr2w' },
  { id: 'lam', char: 'ل', name: 'Lam', makhrajGroup: 'lidah', makhrajDetail: 'Ujung sisi lidah menempel pada gusi gigi depan atas.', fathah: 'la', kasrah: 'li', dhammah: 'lu', sifat: ['Jahr', 'Tawassuth', 'Inhiraf'], tip: 'Ringan dan jernih.', youtubeVideoId: 'JvzWEQ9MJ34' },
  { id: 'mim', char: 'م', name: 'Mim', makhrajGroup: 'bibir', makhrajDetail: 'Merapatkan kedua bibir dengan dengung halus ke hidung.', fathah: 'ma', kasrah: 'mi', dhammah: 'mu', sifat: ['Jahr', 'Tawassuth', 'Ghunnah'], tip: 'Tutup bibir lembut tanpa ditekan keras.', youtubeVideoId: 'kWuxqR-BoxI' },
  { id: 'nun', char: 'ن', name: 'Nun', makhrajGroup: 'lidah', makhrajDetail: 'Ujung lidah pada gusi atas disertai dengung ringan di hidung.', fathah: 'na', kasrah: 'ni', dhammah: 'nu', sifat: ['Jahr', 'Tawassuth', 'Ghunnah'], tip: 'Suara mengalir sebagian melalui rongga hidung.', youtubeVideoId: 'm1w9h2yhXds' },
  { id: 'waw', char: 'و', name: 'Waw', makhrajGroup: 'bibir', makhrajDetail: 'Memonyongkan kedua bibir membentuk lingkaran kecil.', fathah: 'wa', kasrah: 'wi', dhammah: 'wu', sifat: ['Jahr', 'Rakhawah', 'Istifal'], tip: 'Bulatkan bibir dengan sempurna.', youtubeVideoId: '64m9DrhjUZg' },
  { id: 'ha_besar', char: 'ه', name: 'Ha (Besar)', makhrajGroup: 'tenggorokan', makhrajDetail: 'Pangkal tenggorokan paling bawah (dekat dada).', fathah: 'ha', kasrah: 'hi', dhammah: 'hu', sifat: ['Hams', 'Rakhawah', 'Istifal'], tip: 'Keluar lepas dan lega dari dada.', youtubeVideoId: 'LznWw6M7u9o' },
  { id: 'hamzah', char: 'ء', name: 'Hamzah', makhrajGroup: 'tenggorokan', makhrajDetail: 'Pangkal tenggorokan, bunyi tegas dan jelas.', fathah: 'a', kasrah: 'i', dhammah: 'u', sifat: ['Jahr', 'Syiddah', 'Istifal'], tip: 'Ucapkan tegas tanpa memantul.', youtubeVideoId: 'LznWw6M7u9o' },
  { id: 'ya', char: 'ي', name: 'Ya', makhrajGroup: 'lidah', makhrajDetail: 'Tengah lidah terangkat ke langit-langit atas.', fathah: 'ya', kasrah: 'yi', dhammah: 'yu', sifat: ['Jahr', 'Rakhawah', 'Istifal'], tip: 'Ringan dan mengalir lembut.', youtubeVideoId: 'FNcboc_BtA0' },
];
