// Hijaiyah letter audio player:
// 1. Tries custom local Syaikh Aiman Suwaid recording at /audio/ayman-suwaid/{letterId}[{-harakat}].mp3 if supplied
// 2. Uses bundled open-source (MIT) human Arabic letter pronunciation at /audio/hijaiyah/{letterId}.mp3
// 3. Gracefully falls back to clear male Arabic Web Speech synthesis (ar-SA) for harakat combinations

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

export function buildBundledHijaiyahUrl(letterId: string): string {
  const base = import.meta.env.BASE_URL ?? '/';
  return `${base}audio/hijaiyah/${letterId}.mp3`;
}

export function pickAdultArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const arabic = voices.filter((v) => v.lang.toLowerCase().startsWith('ar'));
  if (arabic.length === 0) return null;

  const male = arabic.find((v) =>
    /hamed|shakir|majed|tarik|naayf|maged|omar|bassel|male/i.test(v.name)
  );
  if (male) return male;

  return arabic.find((v) => v.lang.toLowerCase() === 'ar-sa') ?? arabic[0];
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

export function speakArabicFluent(text: string, rate = 0.8): Promise<boolean> {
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
      utter.pitch = 0.88;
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

function tryPlayAudioUrl(url: string, playbackRate = 1): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    return Promise.resolve(false);
  }
  return new Promise<boolean>((resolve) => {
    try {
      const audio = new Audio(url);
      audio.playbackRate = playbackRate;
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
}

export async function playHijaiyahLetterAudio(params: {
  letterId: string;
  arabicText: string;
  harakat?: HarakatType;
  playbackRate?: number;
}): Promise<'ayman_mp3' | 'bundled_mp3' | 'speech_fallback'> {
  stopHijaiyahAudio();
  const harakat = params.harakat ?? 'isolated';
  const rate = params.playbackRate ?? 1;

  // 1. Custom local Syaikh Aiman Suwaid MP3 if user placed files in public/audio/ayman-suwaid/
  const aymanUrl = buildAymanSuwaidLetterUrl(params.letterId, harakat);
  if (await tryPlayAudioUrl(aymanUrl, rate)) {
    return 'ayman_mp3';
  }

  // 2. Bundled open-source MIT human Arabic MP3 for isolated letters
  if (harakat === 'isolated') {
    const bundledUrl = buildBundledHijaiyahUrl(params.letterId);
    if (await tryPlayAudioUrl(bundledUrl, rate)) {
      return 'bundled_mp3';
    }
  }

  // 3. Fluent male Arabic speech fallback (for Fathah / Kasrah / Dhammah or environments without audio)
  await speakArabicFluent(params.arabicText, Math.max(0.55, 0.78 * rate));
  return 'speech_fallback';
}
