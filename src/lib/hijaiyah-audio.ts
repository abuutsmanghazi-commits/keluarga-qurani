// Hijaiyah letter audio player:
// 1. Tries local Syaikh Prof. Dr. Aiman Rusydi Suwaid recording at /audio/ayman-suwaid/{letterId}.mp3
//    (or /{letterId}-{harakat}.mp3) if provided in public/audio/ayman-suwaid/
// 2. Gracefully falls back to fluent adult Arabic Web Speech synthesis (ar-SA)

let activeLetterAudio: HTMLAudioElement | null = null;

export type HarakatType = 'isolated' | 'fathah' | 'kasrah' | 'dhammah';

export function buildAymanSuwaidLetterUrl(
  letterId: string,
  harakat: HarakatType = 'isolated'
): string {
  const base = import.meta.env.BASE_URL ?? '/';
  const suffix = harakat === 'isolated' ? '' : `-${harakat}`;
  return `${base}audio/ayman-suwaid/${letterId}${suffix}.mp3`;
}

export function pickAdultArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // Prefer clear adult Arabic voices (Saudi/Egypt/Gulf)
  const arabic = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (arabic.length === 0) return null;

  const preferred =
    arabic.find((v) => /majed|tarik|hamed|naayf|maged|shakir|salma|zariyah/i.test(v.name)) ??
    arabic.find((v) => v.lang.toLowerCase() === 'ar-sa') ??
    arabic[0];

  return preferred ?? null;
}

export function stopHijaiyahAudio(): void {
  if (activeLetterAudio) {
    activeLetterAudio.pause();
    activeLetterAudio.src = '';
    activeLetterAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function speakArabicFluent(text: string, rate = 0.78): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-SA';
      utter.rate = rate;
      utter.pitch = 0.96; // natural calm adult pitch
      const voice = pickAdultArabicVoice();
      if (voice) {
        utter.voice = voice;
      }
      utter.onend = () => resolve(true);
      utter.onerror = () => resolve(false);
      window.speechSynthesis.speak(utter);
    } catch {
      resolve(false);
    }
  });
}

export async function playHijaiyahLetterAudio(params: {
  letterId: string;
  arabicText: string;
  harakat?: HarakatType;
}): Promise<'ayman_mp3' | 'speech_fallback'> {
  stopHijaiyahAudio();
  const harakat = params.harakat ?? 'isolated';
  const mp3Url = buildAymanSuwaidLetterUrl(params.letterId, harakat);

  // Attempt Syaikh Aiman Suwaid local MP3 first
  if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
    const playedMp3 = await new Promise<boolean>((resolve) => {
      try {
        const audio = new Audio(mp3Url);
        activeLetterAudio = audio;
        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };
        audio.onplaying = () => finish(true);
        audio.onerror = () => finish(false);
        void audio.play().catch(() => finish(false));
      } catch {
        resolve(false);
      }
    });

    if (playedMp3) {
      return 'ayman_mp3';
    }
  }

  // Fallback to fluent adult Arabic pronunciation
  await speakArabicFluent(params.arabicText, 0.72);
  return 'speech_fallback';
}
