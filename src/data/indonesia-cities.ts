import type { PrayerTimings } from '../types/app';

export const INDONESIA_CITIES: string[] = [
  'Jakarta',
  'Bandung',
  'Bogor',
  'Depok',
  'Tangerang',
  'Bekasi',
  'Semarang',
  'Yogyakarta',
  'Surakarta',
  'Surabaya',
  'Malang',
  'Medan',
  'Padang',
  'Palembang',
  'Pekanbaru',
  'Banda Aceh',
  'Bandar Lampung',
  'Pontianak',
  'Banjarmasin',
  'Balikpapan',
  'Samarinda',
  'Makassar',
  'Manado',
  'Denpasar',
  'Mataram',
  'Jayapura',
];

function shiftTime(hhmm: string, deltaMinutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + deltaMinutes + 24 * 60) % (24 * 60);
  const nh = String(Math.floor(total / 60)).padStart(2, '0');
  const nm = String(total % 60).padStart(2, '0');
  return `${nh}:${nm}`;
}

function makeRegionalTimings(deltaFromJakartaMinutes: number): PrayerTimings {
  const base: PrayerTimings = {
    Imsak: '04:30',
    Fajr: '04:40',
    Dhuhr: '12:00',
    Asr: '15:15',
    Maghrib: '18:04',
    Isha: '19:13',
  };
  if (deltaFromJakartaMinutes === 0) return base;
  return {
    Imsak: shiftTime(base.Imsak, deltaFromJakartaMinutes),
    Fajr: shiftTime(base.Fajr, deltaFromJakartaMinutes),
    Dhuhr: shiftTime(base.Dhuhr, deltaFromJakartaMinutes),
    Asr: shiftTime(base.Asr, deltaFromJakartaMinutes),
    Maghrib: shiftTime(base.Maghrib, deltaFromJakartaMinutes),
    Isha: shiftTime(base.Isha, deltaFromJakartaMinutes),
  };
}

// Approximate local-time offsets relative to Jakarta (WIB/WITA/WIT local clock)
const CITY_LOCAL_OFFSET_MINUTES: Record<string, number> = {
  Jakarta: 0,
  Bogor: 0,
  Depok: 0,
  Tangerang: 1,
  Bekasi: -1,
  Bandung: -3,
  Semarang: -14,
  Yogyakarta: -14,
  Surakarta: -16,
  Surabaya: -22,
  Malang: -22,
  'Bandar Lampung': 6,
  Palembang: 8,
  Padang: 25,
  Pekanbaru: 22,
  Medan: 32,
  'Banda Aceh': 44,
  Pontianak: -10,
  // WITA (UTC+8 local clock)
  Denpasar: 26,
  Mataram: 22,
  Banjarmasin: 29,
  Balikpapan: 18,
  Samarinda: 17,
  Makassar: 12,
  Manado: -4,
  // WIT (UTC+9 local clock)
  Jayapura: -16,
};

export function getFallbackTimingsForCity(city: string): PrayerTimings {
  const offset = CITY_LOCAL_OFFSET_MINUTES[city] ?? 0;
  return makeRegionalTimings(offset);
}
