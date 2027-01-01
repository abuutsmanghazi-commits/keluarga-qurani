import { buildAyahAudioUrl } from './audio-service';
import { playCorrectSound } from './sound-effects';
import type { ReciterId } from '../types/app';

export type DuaVoiceTempo = 'semangat' | 'pelan';

const MALE_VOICE_HINT =
  /\b(hamed|shakir|majed|tarik|naayf|maged|omar|bassel|jamal|hamdan|male|laki|pria|man)\b/i;
const FEMALE_VOICE_HINT =
  /\b(zariyah|salma|laila|mariam|amina|noura|hoda|fatima|female|woman|perempuan|wanita)\b/i;

export function pickEnergeticMaleArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const arabic = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (arabic.length === 0) return null;

  // 1. Explicitly known male Arabic voice
  const knownMale = arabic.find((v) => MALE_VOICE_HINT.test(v.name));
  if (knownMale) return knownMale;

  // 2. Any Arabic voice that is NOT a known female name (prefer ar-SA)
  const nonFemale = arabic.filter((v) => !FEMALE_VOICE_HINT.test(v.name));
  if (nonFemale.length > 0) {
    return (
      nonFemale.find((v) => v.lang.toLowerCase() === 'ar-sa') ?? nonFemale[0]
    );
  }

  return arabic[0];
}

export function splitArabicWords(arabicText: string): string[] {
  return arabicText
    .replace(/[،؛.؟]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

let activeDuaAudio: HTMLAudioElement | null = null;
let sequenceToken = 0;

export function stopDuaAudio(): void {
  sequenceToken += 1;
  if (activeDuaAudio) {
    activeDuaAudio.pause();
    activeDuaAudio.src = '';
    activeDuaAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function speakSingleArabicWord(
  word: string,
  tempo: DuaVoiceTempo = 'semangat'
): Promise<void> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'ar-SA';
      // Crisp, energetic male tone: lower resonant pitch + upbeat firm tempo
      utter.rate = tempo === 'semangat' ? 0.92 : 0.76;
      utter.pitch = 0.86;
      utter.volume = 1;
      const voice = pickEnergeticMaleArabicVoice();
      if (voice) utter.voice = voice;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    } catch {
      resolve();
    }
  });
}

export async function playDuaWordByWord(params: {
  words: string[];
  tempo?: DuaVoiceTempo;
  onWordIndex: (index: number | null) => void;
}): Promise<void> {
  stopDuaAudio();
  const myToken = sequenceToken;
  const tempo = params.tempo ?? 'semangat';
  const gapMs = tempo === 'semangat' ? 120 : 250;

  for (let i = 0; i < params.words.length; i++) {
    if (sequenceToken !== myToken) {
      params.onWordIndex(null);
      return;
    }
    params.onWordIndex(i);
    await speakSingleArabicWord(params.words[i], tempo);
    await new Promise((r) => window.setTimeout(r, gapMs));
  }

  if (sequenceToken === myToken) {
    params.onWordIndex(null);
    playCorrectSound(false);
  }
}

export async function playFullDuaRecitation(params: {
  duaId: string;
  arabicText: string;
  quranRef?: { surah: number; ayah: number };
  reciterId: ReciterId;
  tempo?: DuaVoiceTempo;
  onStateChange: (playing: boolean) => void;
}): Promise<void> {
  stopDuaAudio();
  params.onStateChange(true);

  const base = import.meta.env.BASE_URL ?? '/';
  const candidateUrls: string[] = [];
  candidateUrls.push(`${base}audio/doa/${params.duaId}.mp3`);
  if (params.quranRef) {
    candidateUrls.push(
      buildAyahAudioUrl(
        params.quranRef.surah,
        params.quranRef.ayah,
        params.reciterId
      )
    );
  }

  for (const url of candidateUrls) {
    if (typeof Audio === 'undefined') break;
    const played = await new Promise<boolean>((resolve) => {
      try {
        const audio = new Audio(url);
        activeDuaAudio = audio;
        let settled = false;
        audio.onplaying = () => {
          if (!settled) {
            settled = true;
            resolve(true);
          }
        };
        audio.onended = () => params.onStateChange(false);
        audio.onerror = () => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        };
        void audio.play().catch(() => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        });
      } catch {
        resolve(false);
      }
    });
    if (played) return;
  }

  // Energetic male full-dua Arabic delivery
  await speakSingleArabicWord(params.arabicText, params.tempo ?? 'semangat');
  params.onStateChange(false);
}
