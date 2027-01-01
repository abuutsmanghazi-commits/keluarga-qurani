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

export const FALLBACK_PRAYER_TIMINGS: Record<string, PrayerTimings> = {
  Jakarta: {
    Imsak: '04:30',
    Fajr: '04:40',
    Dhuhr: '12:00',
    Asr: '15:15',
    Maghrib: '18:04',
    Isha: '19:13',
  },
  Bandung: {
    Imsak: '04:27',
    Fajr: '04:37',
    Dhuhr: '11:57',
    Asr: '15:11',
    Maghrib: '18:01',
    Isha: '19:10',
  },
  Surabaya: {
    Imsak: '04:08',
    Fajr: '04:18',
    Dhuhr: '11:39',
    Asr: '14:53',
    Maghrib: '17:43',
    Isha: '18:52',
  },
  Yogyakarta: {
    Imsak: '04:17',
    Fajr: '04:27',
    Dhuhr: '11:48',
    Asr: '15:02',
    Maghrib: '17:52',
    Isha: '19:01',
  },
  Medan: {
    Imsak: '05:06',
    Fajr: '05:16',
    Dhuhr: '12:35',
    Asr: '15:52',
    Maghrib: '18:36',
    Isha: '19:45',
  },
  Makassar: {
    Imsak: '04:41',
    Fajr: '04:51',
    Dhuhr: '12:12',
    Asr: '15:25',
    Maghrib: '18:16',
    Isha: '19:25',
  },
};

export function getFallbackTimingsForCity(city: string): PrayerTimings {
  return FALLBACK_PRAYER_TIMINGS[city] ?? FALLBACK_PRAYER_TIMINGS.Jakarta;
}
