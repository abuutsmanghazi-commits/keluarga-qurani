export const REMINDER_STORAGE_KEY = 'keluarga_qurani_khatam_reminder_v1';
export const APP_PUBLIC_URL =
  'https://abuutsmanghazi-commits.github.io/keluarga-qurani/';

export interface KhatamReminderSettings {
  enabled: boolean;
  timeHHMM: string;
  lastNotifiedDate?: string;
}

export const DEFAULT_REMINDER_SETTINGS: KhatamReminderSettings = {
  enabled: false,
  timeHHMM: '19:30',
};

export const REMINDER_TIME_PRESETS: Array<{
  label: string;
  timeHHMM: string;
}> = [
  { label: "Ba'da Ashar", timeHHMM: '16:00' },
  { label: "Ba'da Isya", timeHHMM: '19:30' },
  { label: 'Sebelum Tidur', timeHHMM: '21:00' },
];

export type NotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

const REMINDER_CHANGE_EVENT = 'keluarga-qurani:reminder-updated';

export function formatLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeTimeHHMM(raw: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec((raw || '').trim());
  if (!match) return DEFAULT_REMINDER_SETTINGS.timeHHMM;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeToMinutes(timeHHMM: string): number {
  const clean = normalizeTimeHHMM(timeHHMM);
  const [h, m] = clean.split(':').map(Number);
  return h * 60 + m;
}

export function loadReminderSettings(): KhatamReminderSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_REMINDER_SETTINGS };
  try {
    const raw = window.localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REMINDER_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<KhatamReminderSettings>;
    return {
      enabled: Boolean(parsed.enabled),
      timeHHMM: normalizeTimeHHMM(
        parsed.timeHHMM ?? DEFAULT_REMINDER_SETTINGS.timeHHMM
      ),
      lastNotifiedDate:
        typeof parsed.lastNotifiedDate === 'string'
          ? parsed.lastNotifiedDate
          : undefined,
    };
  } catch {
    return { ...DEFAULT_REMINDER_SETTINGS };
  }
}

export function saveReminderSettings(
  next: KhatamReminderSettings
): KhatamReminderSettings {
  const clean: KhatamReminderSettings = {
    enabled: Boolean(next.enabled),
    timeHHMM: normalizeTimeHHMM(next.timeHHMM),
    lastNotifiedDate: next.lastNotifiedDate,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(clean));
      window.dispatchEvent(new CustomEvent(REMINDER_CHANGE_EVENT));
    } catch {
      // Ignore quota errors
    }
  }
  return clean;
}

export function subscribeReminderSettings(
  callback: (settings: KhatamReminderSettings) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback(loadReminderSettings());
  window.addEventListener(REMINDER_CHANGE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(REMINDER_CHANGE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export interface KhatamReminderEvaluation {
  isPastReminderTime: boolean;
  isTargetUnmet: boolean;
  remainingPages: number;
  shouldShowBanner: boolean;
  shouldSendNotification: boolean;
  title: string;
  body: string;
}

export function evaluateKhatamReminderStatus(params: {
  settings: KhatamReminderSettings;
  pagesToday: number;
  targetPagesPerDay: number;
  memberName?: string;
  now?: Date;
}): KhatamReminderEvaluation {
  const now = params.now ?? new Date();
  const safeTarget = Math.max(1, Math.round(params.targetPagesPerDay));
  const safeRead = Math.max(0, Math.round(params.pagesToday));
  const remainingPages = Math.max(0, safeTarget - safeRead);
  const isTargetUnmet = remainingPages > 0;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const reminderMinutes = parseTimeToMinutes(params.settings.timeHHMM);
  const isPastReminderTime = nowMinutes >= reminderMinutes;

  const todayKey = formatLocalDateKey(now);
  const shouldShowBanner =
    params.settings.enabled && isTargetUnmet && isPastReminderTime;
  const shouldSendNotification =
    shouldShowBanner && params.settings.lastNotifiedDate !== todayKey;

  const who = params.memberName ? ` (${params.memberName})` : '';
  const title = `📖 Pengingat Khatam Al-Qur'an${who}`;
  const body = `Hari ini baru terbaca ${safeRead} dari ${safeTarget} halaman (sisa ${remainingPages} halaman lagi). Yuk lanjutkan tilawahnya!`;

  return {
    isPastReminderTime,
    isTargetUnmet,
    remainingPages,
    shouldShowBanner,
    shouldSendNotification,
    title,
    body,
  };
}

export function getNotificationPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (window.Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

export async function sendKhatamBrowserNotification(params: {
  title: string;
  body: string;
}): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    window.Notification.permission !== 'granted'
  ) {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(params.title, {
          body: params.body,
          icon: './icon-192.png',
          badge: './icon-192.png',
          tag: 'keluarga-qurani-khatam-daily',
        });
        return true;
      }
    }
    new window.Notification(params.title, {
      body: params.body,
      icon: './icon-192.png',
      tag: 'keluarga-qurani-khatam-daily',
    });
    return true;
  } catch {
    return false;
  }
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function buildDailyReminderIcs(params: {
  timeHHMM: string;
  memberName: string;
  targetPagesPerDay: number;
  appUrl?: string;
  referenceDate?: Date;
}): string {
  const cleanTime = normalizeTimeHHMM(params.timeHHMM);
  const [hour, minute] = cleanTime.split(':').map(Number);
  const baseDate = params.referenceDate
    ? new Date(params.referenceDate.getTime())
    : new Date();
  const start = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hour,
    minute,
    0
  );
  const end = new Date(start.getTime() + 15 * 60 * 1000);

  const fmtLocal = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
      d.getDate()
    ).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(
      d.getMinutes()
    ).padStart(2, '0')}00`;

  const url = params.appUrl || APP_PUBLIC_URL;
  const target = Math.max(1, Math.round(params.targetPagesPerDay));
  const summary = escapeIcsText(
    `Pengingat Target Khatam Al-Qur'an (${target} halaman/hari)`
  );
  const description = escapeIcsText(
    `Assalamu'alaikum ${params.memberName}, yuk cek dan tuntaskan target tilawah hari ini (${target} halaman) di aplikasi Keluarga Qur'ani: ${url}`
  );
  const uid = `khatam-reminder-${cleanTime.replace(':', '')}@keluarga-qurani.local`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    "PRODID:-//Keluarga Qur'ani//Pengingat Khatam Harian//ID",
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${fmtLocal(start)}`,
    `DTSTART:${fmtLocal(start)}`,
    `DTEND:${fmtLocal(end)}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(
      `Waktunya lanjutkan tilawah Al-Qur'an hari ini (${target} halaman)!`
    )}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadReminderIcs(params: {
  timeHHMM: string;
  memberName: string;
  targetPagesPerDay: number;
  appUrl?: string;
}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const icsContent = buildDailyReminderIcs(params);
  const blob = new Blob([icsContent], {
    type: 'text/calendar;charset=utf-8',
  });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = 'pengingat-khatam-keluarga-qurani.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
}
