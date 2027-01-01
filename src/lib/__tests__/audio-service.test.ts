import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RECITER_ID,
  RECITERS,
  buildAyahAudioUrl,
  getReciterById,
} from '../audio-service';

describe('per-ayah murottal audio service', () => {
  it('exposes verified reciters with Alafasy as default', () => {
    expect(RECITERS.length).toBeGreaterThanOrEqual(3);
    expect(DEFAULT_RECITER_ID).toBe('alafasy');
    expect(getReciterById('alafasy').folder).toBe('Alafasy_128kbps');
    expect(getReciterById('unknown_id').id).toBe('alafasy');
  });

  it('builds zero-padded EveryAyah MP3 URLs for any surah and ayah', () => {
    expect(buildAyahAudioUrl(1, 1, 'alafasy')).toBe(
      'https://everyayah.com/data/Alafasy_128kbps/001001.mp3'
    );
    expect(buildAyahAudioUrl(112, 4, 'husary')).toBe(
      'https://everyayah.com/data/Husary_128kbps/112004.mp3'
    );
    expect(buildAyahAudioUrl(78, 18, 'sudais')).toBe(
      'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/078018.mp3'
    );
  });

  it('clamps invalid surah/ayah inputs safely instead of producing malformed paths', () => {
    expect(buildAyahAudioUrl(0, -2, 'alafasy')).toBe(
      'https://everyayah.com/data/Alafasy_128kbps/001001.mp3'
    );
    expect(buildAyahAudioUrl(999, 999, 'alafasy')).toBe(
      'https://everyayah.com/data/Alafasy_128kbps/114286.mp3'
    );
  });
});
