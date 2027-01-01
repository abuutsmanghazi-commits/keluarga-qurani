import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../src/data/juz30.json');

const SURAH_NUMBERS = [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];

const BASMALAH_REGEX = /^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/u;

function cleanAyahText(surahNumber, ayahNumber, rawText) {
  let text = rawText.replace(/^\uFEFF/, '').trim();
  if (surahNumber !== 1 && surahNumber !== 9 && ayahNumber === 1) {
    text = text.replace(BASMALAH_REGEX, '').trim();
  }
  return text;
}

async function fetchOne(num) {
  const url = `https://api.alquran.cloud/v1/surah/${num}/quran-uthmani`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch surah ${num}: HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.code !== 200 || !json.data || !Array.isArray(json.data.ayahs)) {
    throw new Error(`Unexpected payload for surah ${num}`);
  }
  return {
    number: json.data.number,
    nameLatin: json.data.englishName,
    nameArabic: json.data.name,
    ayahs: json.data.ayahs.map((a) => ({
      numberInSurah: a.numberInSurah,
      text: cleanAyahText(num, a.numberInSurah, a.text),
    })),
  };
}

async function main() {
  const result = {};
  for (const num of SURAH_NUMBERS) {
    process.stdout.write(`Fetching surah ${num}... `);
    const surah = await fetchOne(num);
    result[String(num)] = surah;
    console.log(`OK (${surah.ayahs.length} ayahs)`);
  }
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(result), 'utf8');
  console.log(`Saved verified Juz 30 + Al-Fatihah bundle to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
