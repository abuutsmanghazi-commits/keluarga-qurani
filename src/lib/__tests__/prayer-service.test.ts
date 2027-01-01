import { describe, expect, it, vi } from 'vitest';
import {
  fetchPrayerTimings,
  getNextRamadanMilestone,
} from '../prayer-service';
import type { PrayerTimings } from '../../types/app';

const SAMPLE_TIMINGS: PrayerTimings = {
  Imsak: '04:30',
  Fajr: '04:40',
  Dhuhr: '12:00',
  Asr: '15:15',
  Maghrib: '18:00',
  Isha: '19:10',
};

describe('Indonesia Imsakiyah prayer service and Ramadan countdown', () => {
  it('counts down to Maghrib (Buka Puasa) during fasting hours', () => {
    const now = new Date(2027, 2, 1, 15, 30, 0);
    const milestone = getNextRamadanMilestone(SAMPLE_TIMINGS, now);
    expect(milestone.targetName).toBe('Maghrib');
    expect(milestone.remainingSeconds).toBe(9000);
    expect(milestone.formatted).toBe('02:30:00');
  });

  it('rolls over cleanly across midnight after Isya toward tomorrow Imsak', () => {
    const now = new Date(2027, 2, 1, 22, 0, 0);
    const milestone = getNextRamadanMilestone(SAMPLE_TIMINGS, now);
    expect(milestone.targetName).toBe('Imsak');
    expect(milestone.remainingSeconds).toBe(23400);
    expect(milestone.formatted).toBe('06:30:00');
  });

  it('counts down to today Imsak between midnight and Imsak without negative durations', () => {
    const now = new Date(2027, 2, 2, 2, 0, 0);
    const milestone = getNextRamadanMilestone(SAMPLE_TIMINGS, now);
    expect(milestone.targetName).toBe('Imsak');
    expect(milestone.remainingSeconds).toBe(9000);
    expect(milestone.formatted).toBe('02:30:00');
  });

  it('returns fallback timings when Aladhan API is unreachable', async () => {
    const failingFetch = vi.fn().mockRejectedValue(new Error('network down'));
    const res = await fetchPrayerTimings(
      'Jakarta',
      new Date(2027, 2, 1),
      failingFetch as unknown as typeof fetch
    );
    expect(res.source).toBe('fallback');
    expect(res.timings.Maghrib).toMatch(/^\d{2}:\d{2}$/);
    expect(res.timings.Imsak).toMatch(/^\d{2}:\d{2}$/);
  });

  it('fetches from Aladhan API, strips timezone labels, and caches per city/date', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        code: 200,
        data: {
          timings: {
            Imsak: '04:28 (WIB)',
            Fajr: '04:38 (WIB)',
            Dhuhr: '11:58 (WIB)',
            Asr: '15:10 (WIB)',
            Maghrib: '18:04 (WIB)',
            Isha: '19:13 (WIB)',
          },
        },
      }),
    });

    const date = new Date(2027, 2, 5);
    const first = await fetchPrayerTimings('Bandung', date, mockFetch as unknown as typeof fetch);
    expect(first.source).toBe('network');
    expect(first.timings.Maghrib).toBe('18:04');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const second = await fetchPrayerTimings('Bandung', date, mockFetch as unknown as typeof fetch);
    expect(second.source).toBe('cache');
    expect(second.timings.Maghrib).toBe('18:04');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('ignores corrupted prayer cache missing Fajr and provides distinct regional fallbacks', async () => {
    const date = new Date(2027, 2, 6);
    window.localStorage.setItem(
      'keluarga_qurani_prayer_v1_banda aceh_2027-03-06',
      JSON.stringify({ Imsak: '05:00', Maghrib: '18:45' }) // missing Fajr/Dhuhr/Asr/Isha
    );
    const failingFetch = vi.fn().mockRejectedValue(new Error('offline'));
    const res = await fetchPrayerTimings(
      'Banda Aceh',
      date,
      failingFetch as unknown as typeof fetch
    );
    expect(res.source).toBe('fallback');
    expect(res.timings.Fajr).toMatch(/^\d{2}:\d{2}$/);
    expect(res.timings.Maghrib).not.toBe('18:04'); // distinct from Jakarta
  });
});
