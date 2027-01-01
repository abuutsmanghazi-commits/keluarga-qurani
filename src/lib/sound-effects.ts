// Synthesized Web Audio API game feedback sounds (100% offline, zero latency)

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCorrectSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Bright cheerful ascending triad C5 -> E5 -> G5
  playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.15);
  playTone(ctx, 659.25, 0.09, 0.16, 'triangle', 0.16);
  playTone(ctx, 783.99, 0.18, 0.28, 'sine', 0.18);
}

export function playWrongSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Gentle encouraging low double-boop (not harsh for children)
  playTone(ctx, 311.13, 0, 0.14, 'sine', 0.12);
  playTone(ctx, 261.63, 0.12, 0.22, 'sine', 0.12);
}

export function playCelebrationSound(muted = false): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Mini fanfare C5 -> E5 -> G5 -> C6
  playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.14);
  playTone(ctx, 659.25, 0.1, 0.12, 'triangle', 0.15);
  playTone(ctx, 783.99, 0.2, 0.14, 'triangle', 0.16);
  playTone(ctx, 1046.5, 0.32, 0.38, 'sine', 0.18);
}
