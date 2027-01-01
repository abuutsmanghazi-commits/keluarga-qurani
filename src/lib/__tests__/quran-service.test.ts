import { describe, expect, it, vi } from 'vitest';
import {
  fetchSurah,
  fetchSurahsForScope,
  isSurahAvailableOffline,
} from '../quran-service';

describe('hybrid 30-Juz Quran service', () => {
  it('serves Al-Fatihah and Juz 30 directly from bundled offline dataset without network', async () => {
    const mockFetch = vi.fn();
    expect(isSurahAvailableOffline(1)).toBe(true);
    expect(isSurahAvailableOffline(112)).toBe(true);
    expect(isSurahAvailableOffline(2)).toBe(false);

    const res = await fetchSurah(112, mockFetch as unknown as typeof fetch);
    expect(res.source).toBe('bundled');
    expect(res.data.number).toBe(112);
    expect(res.data.ayahs).toHaveLength(4);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('fetches non-bundled surahs from api.alquran.cloud, caches them, and reuses cache', async () => {
    const mockPayload = {
      code: 200,
      data: {
        number: 2,
        englishName: 'Al-Baqara',
        name: 'سُورَةُ البَقَرَةِ',
        ayahs: [
          {
            numberInSurah: 1,
            text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ',
          },
          {
            numberInSurah: 2,
            text: 'ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ',
          },
        ],
      },
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockPayload,
    });

    const first = await fetchSurah(2, mockFetch as unknown as typeof fetch);
    expect(first.source).toBe('network');
    expect(first.data.ayahs[0].text).toBe('الٓمٓ');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const second = await fetchSurah(2, mockFetch as unknown as typeof fetch);
    expect(second.source).toBe('cache');
    expect(second.data.ayahs).toHaveLength(2);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('falls back cleanly on network errors when loading mixed surah scopes', async () => {
    const failingFetch = vi.fn().mockRejectedValue(new Error('offline'));
    const result = await fetchSurahsForScope(
      [112, 2],
      failingFetch as unknown as typeof fetch
    );
    expect(result.surahs).toHaveLength(1);
    expect(result.surahs[0].number).toBe(112);
    expect(result.failedNumbers).toEqual([2]);
    expect(result.offlineFallbackUsed).toBe(true);
  });

  it('rejects malformed cached surah ayahs and refetches cleanly', async () => {
    window.localStorage.setItem(
      'keluarga_qurani_surah_v1_2',
      JSON.stringify({ number: 2, nameLatin: 'Al-Baqarah', nameArabic: 'البقرة', ayahs: [null] })
    );
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        code: 200,
        data: {
          number: 2,
          englishName: 'Al-Baqara',
          name: 'سُورَةُ البَقَرَةِ',
          ayahs: [{ numberInSurah: 1, text: 'الٓمٓ' }],
        },
      }),
    });
    const res = await fetchSurah(2, mockFetch as unknown as typeof fetch);
    expect(res.source).toBe('network');
    expect(res.data.ayahs[0].text).toBe('الٓمٓ');
  });
});
