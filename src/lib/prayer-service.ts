import { getFallbackTimingsForCity } from '../data/indonesia-cities';
import type { PrayerTimings } from '../types/app';

const PRAYER_CACHE_PREFIX = 'keluarga_qurani_prayer_v1_';
const FETCH_TIMEOUT_MS = 8000;
const HHMM_REGEX = /^\d{2}:\d{2}$/;

function cleanTime(raw: string): string {
  const match = raw.match(/(\d{1,2}:\d{2})/);
  if (!match) return '00:00';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

function isValidPrayerTimings(candidate: unknown): candidate is PrayerTimings {
  if (!candidate || typeof candidate !== 'object') return false;
  const t = candidate as Record<string, unknown>;
  return (
    typeof t.Imsak === 'string' &&
    HHMM_REGEX.test(t.Imsak) &&
    typeof t.Fajr === 'string' &&
    HHMM_REGEX.test(t.Fajr) &&
    typeof t.Dhuhr === 'string' &&
    HHMM_REGEX.test(t.Dhuhr) &&
    typeof t.Asr === 'string' &&
    HHMM_REGEX.test(t.Asr) &&
    typeof t.Maghrib === 'string' &&
    HHMM_REGEX.test(t.Maghrib) &&
    typeof t.Isha === 'string' &&
    HHMM_REGEX.test(t.Isha)
  );
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatAladhanDate(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

async function fetchWithTimeout(
  url: string,
  fetchFn: typeof fetch
): Promise<Response> {
  if (fetchFn !== fetch) {
    return fetchFn(url);
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetchFn(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchPrayerTimings(
  city: string,
  date: Date = new Date(),
  fetchFn: typeof fetch = fetch
): Promise<{ timings: PrayerTimings; source: 'cache' | 'network' | 'fallback' }> {
  const safeCity = city.trim() || 'Jakarta';
  const cacheKey = `${PRAYER_CACHE_PREFIX}${safeCity.toLowerCase()}_${formatDateKey(date)}`;

  try {
    const cached = window.localStorage.getItem(cacheKey);
    if (cached) {
      const parsed: unknown = JSON.parse(cached);
      if (isValidPrayerTimings(parsed)) {
        return { timings: parsed, source: 'cache' };
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    // Method 20 = KEMENAG Indonesia
    const url = `https://api.aladhan.com/v1/timingsByCity/${formatAladhanDate(date)}?city=${encodeURIComponent(safeCity)}&country=Indonesia&method=20`;
    const res = await fetchWithTimeout(url, fetchFn);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      code: number;
      data?: { timings?: Record<string, string> };
    };
    const t = json.data?.timings;
    if (
      json.code !== 200 ||
      !t ||
      !t.Imsak ||
      !t.Fajr ||
      !t.Dhuhr ||
      !t.Asr ||
      !t.Maghrib ||
      !t.Isha
    ) {
      throw new Error('Invalid timings payload');
    }

    const timings: PrayerTimings = {
      Imsak: cleanTime(t.Imsak),
      Fajr: cleanTime(t.Fajr),
      Dhuhr: cleanTime(t.Dhuhr),
      Asr: cleanTime(t.Asr),
      Maghrib: cleanTime(t.Maghrib),
      Isha: cleanTime(t.Isha),
    };

    try {
      window.localStorage.setItem(cacheKey, JSON.stringify(timings));
    } catch {
      // ignore quota error
    }

    return { timings, source: 'network' };
  } catch {
    return {
      timings: getFallbackTimingsForCity(safeCity),
      source: 'fallback',
    };
  }
}

function parseMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr) || 0;
  const m = Number(mStr) || 0;
  return h * 60 + m;
}

function formatHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hours, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export interface RamadanMilestone {
  label: string;
  targetName: 'Maghrib' | 'Imsak' | 'Subuh';
  targetTime: string;
  remainingSeconds: number;
  formatted: string;
}

export function getNextRamadanMilestone(
  timings: PrayerTimings,
  now: Date
): RamadanMilestone {
  const nowSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const imsakSec = parseMinutes(timings.Imsak) * 60;
  const fajrSec = parseMinutes(timings.Fajr) * 60;
  const maghribSec = parseMinutes(timings.Maghrib) * 60;

  if (nowSeconds < imsakSec) {
    const remaining = imsakSec - nowSeconds;
    return {
      label: 'Menuju Imsak (Sahur)',
      targetName: 'Imsak',
      targetTime: timings.Imsak,
      remainingSeconds: remaining,
      formatted: formatHMS(remaining),
    };
  }

  if (nowSeconds < fajrSec) {
    const remaining = fajrSec - nowSeconds;
    return {
      label: 'Menuju Subuh',
      targetName: 'Subuh',
      targetTime: timings.Fajr,
      remainingSeconds: remaining,
      formatted: formatHMS(remaining),
    };
  }

  if (nowSeconds < maghribSec) {
    const remaining = maghribSec - nowSeconds;
    return {
      label: 'Menuju Maghrib (Buka Puasa)',
      targetName: 'Maghrib',
      targetTime: timings.Maghrib,
      remainingSeconds: remaining,
      formatted: formatHMS(remaining),
    };
  }

  // After Maghrib: roll cleanly across midnight to tomorrow's Imsak
  const secondsInDay = 24 * 3600;
  const remaining = secondsInDay - nowSeconds + imsakSec;
  return {
    label: 'Menuju Imsak Esok Hari',
    targetName: 'Imsak',
    targetTime: timings.Imsak,
    remainingSeconds: remaining,
    formatted: formatHMS(remaining),
  };
}
