import { buildAyahAudioUrl } from './audio-service';
import { pickAdultArabicVoice } from './hijaiyah-audio';
import type { ReciterId } from '../types/app';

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

export function speakSingleArabicWord(word: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'ar-SA';
      utter.rate = 0.72; // clear, fluent adult articulation per word
      utter.pitch = 0.94;
      const voice = pickAdultArabicVoice();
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
  onWordIndex: (index: number | null) => void;
}): Promise<void> {
  stopDuaAudio();
  const myToken = sequenceToken;

  for (let i = 0; i < params.words.length; i++) {
    if (sequenceToken !== myToken) {
      params.onWordIndex(null);
      return;
    }
    params.onWordIndex(i);
    await speakSingleArabicWord(params.words[i]);
    // Brief calm pause between words so kids can repeat after the adult voice
    await new Promise((r) => window.setTimeout(r, 240));
  }

  if (sequenceToken === myToken) {
    params.onWordIndex(null);
  }
}

export async function playFullDuaRecitation(params: {
  duaId: string;
  arabicText: string;
  quranRef?: { surah: number; ayah: number };
  reciterId: ReciterId;
  onStateChange: (playing: boolean) => void;
}): Promise<void> {
  stopDuaAudio();
  params.onStateChange(true);

  // 1. If the dua is directly a Quranic verse, play authentic human reciter audio from EveryAyah!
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

  // 2. Fallback to fluent adult Arabic full-sentence reading
  await speakSingleArabicWord(params.arabicText);
  params.onStateChange(false);
}
