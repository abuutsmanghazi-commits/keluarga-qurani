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
  const url = `https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,id.indonesian`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch surah ${num}: HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 2) {
    throw new Error(`Unexpected editions payload for surah ${num}`);
  }
  const [arabicEdition, idEdition] = json.data;
  const idMap = new Map(
    idEdition.ayahs.map((a) => [a.numberInSurah, String(a.text || '').trim()])
  );

  return {
    number: arabicEdition.number,
    nameLatin: arabicEdition.englishName,
    nameArabic: arabicEdition.name,
    ayahs: arabicEdition.ayahs.map((a) => ({
      numberInSurah: a.numberInSurah,
      text: cleanAyahText(num, a.numberInSurah, a.text),
      translationId: idMap.get(a.numberInSurah) ?? '',
    })),
  };
}

async function main() {
  const result = {};
  for (const num of SURAH_NUMBERS) {
    process.stdout.write(`Fetching surah ${num} (Uthmani + ID)... `);
    const surah = await fetchOne(num);
    result[String(num)] = surah;
    console.log(`OK (${surah.ayahs.length} ayahs)`);
  }
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(result), 'utf8');
  console.log(`Saved verified Juz 30 + Al-Fatihah (Arabic + ID) bundle to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
