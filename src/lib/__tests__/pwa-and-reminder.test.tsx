import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import {
  APP_PUBLIC_URL,
  REMINDER_STORAGE_KEY,
  buildDailyReminderIcs,
  evaluateKhatamReminderStatus,
  formatLocalDateKey,
  saveReminderSettings,
} from '../khatam-reminder';

describe('PWA assets, Privacy Policy, and Daily Khatam Reminder', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('has valid PNG app icons (192x192 & 512x512), Service Worker, and maskable manifest', () => {
    const publicDir = path.resolve(__dirname, '../../../public');
    const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

    for (const filename of ['icon-192.png', 'icon-512.png']) {
      const filePath = path.join(publicDir, filename);
      expect(fs.existsSync(filePath)).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(Array.from(buf.subarray(0, 8))).toEqual(pngSignature);
      expect(buf.length).toBeGreaterThan(1000);
    }

    const swPath = path.join(publicDir, 'sw.js');
    expect(fs.existsSync(swPath)).toBe(true);
    const swText = fs.readFileSync(swPath, 'utf8');
    expect(swText).toContain('SKIP_WAITING');
    expect(swText).toContain('notificationclick');

    const manifest = JSON.parse(
      fs.readFileSync(path.join(publicDir, 'manifest.webmanifest'), 'utf8')
    );
    expect(manifest.display).toBe('standalone');
    expect(
      manifest.icons.some(
        (i: { sizes: string; purpose?: string }) =>
          i.sizes === '512x512' && i.purpose === 'maskable'
      )
    ).toBe(true);
  });

  it('evaluates daily khatam reminder accurately based on time, target completion, and once-per-day guard', () => {
    const nowEvening = new Date(2027, 0, 10, 20, 0, 0);
    const nowMorning = new Date(2027, 0, 10, 10, 0, 0);
    const todayKey = formatLocalDateKey(nowEvening);

    // Disabled -> never reminds
    expect(
      evaluateKhatamReminderStatus({
        settings: { enabled: false, timeHHMM: '19:30' },
        pagesToday: 4,
        targetPagesPerDay: 20,
        now: nowEvening,
      }).shouldShowBanner
    ).toBe(false);

    // Before reminder time -> does not remind yet
    expect(
      evaluateKhatamReminderStatus({
        settings: { enabled: true, timeHHMM: '19:30' },
        pagesToday: 4,
        targetPagesPerDay: 20,
        now: nowMorning,
      }).shouldShowBanner
    ).toBe(false);

    // Target already met -> skips reminder automatically
    const met = evaluateKhatamReminderStatus({
      settings: { enabled: true, timeHHMM: '19:30' },
      pagesToday: 20,
      targetPagesPerDay: 20,
      now: nowEvening,
    });
    expect(met.remainingPages).toBe(0);
    expect(met.shouldShowBanner).toBe(false);
    expect(met.shouldSendNotification).toBe(false);

    // Target unmet after reminder time -> shows banner & triggers notification
    const unmet = evaluateKhatamReminderStatus({
      settings: { enabled: true, timeHHMM: '19:30' },
      pagesToday: 8,
      targetPagesPerDay: 20,
      memberName: 'Ayah',
      now: nowEvening,
    });
    expect(unmet.remainingPages).toBe(12);
    expect(unmet.shouldShowBanner).toBe(true);
    expect(unmet.shouldSendNotification).toBe(true);
    expect(unmet.body).toContain('8 dari 20 halaman');
    expect(unmet.body).toContain('sisa 12 halaman');

    // Already notified today -> still shows banner in-app, but does not spam OS notification
    const alreadyNotified = evaluateKhatamReminderStatus({
      settings: {
        enabled: true,
        timeHHMM: '19:30',
        lastNotifiedDate: todayKey,
      },
      pagesToday: 8,
      targetPagesPerDay: 20,
      now: nowEvening,
    });
    expect(alreadyNotified.shouldShowBanner).toBe(true);
    expect(alreadyNotified.shouldSendNotification).toBe(false);
  });

  it('builds a valid daily recurring RFC 5545 .ics calendar alarm file', () => {
    const ics = buildDailyReminderIcs({
      timeHHMM: '20:15',
      memberName: 'Ibu',
      targetPagesPerDay: 21,
      referenceDate: new Date(2027, 2, 5, 8, 0, 0),
    });

    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20270305T201500');
    expect(ics).toContain('RRULE:FREQ=DAILY');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('TRIGGER:-PT0M');
    expect(ics).toContain(APP_PUBLIC_URL);
    expect(ics).toContain('21 halaman');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('renders Privacy Policy modal, Install modal, Khatam reminder controls, and Beranda reminder banner', () => {
    // Pre-enable reminder at 00:00 so Beranda banner is visible at any test clock time
    saveReminderSettings({ enabled: true, timeHHMM: '00:00' });
    expect(window.localStorage.getItem(REMINDER_STORAGE_KEY)).toContain(
      '00:00'
    );

    render(<App />);

    // 1. Smart reminder banner appears on Beranda when target is unmet
    expect(
      screen.getByTestId('beranda-khatam-reminder-banner')
    ).toBeInTheDocument();

    // 2. Privacy Policy modal opens from footer button
    fireEvent.click(screen.getByRole('button', { name: /Kebijakan Privasi/i }));
    expect(
      screen.getByRole('heading', {
        name: /Kebijakan Privasi Keluarga Qur'ani/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/100% Lokal di Perangkat Anda/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tutup kebijakan privasi/i }));

    // 3. Install modal opens from header Install button
    fireEvent.click(
      screen.getByRole('button', { name: /Install aplikasi ke HP/i })
    );
    expect(
      screen.getByRole('heading', { name: /Install Keluarga Qur'ani ke HP/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Auto-Update Otomatis/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tutup panduan install/i }));

    // 4. Navigate to Target Khatam and verify Reminder Card controls
    const khatamButtons = screen.getAllByRole('button', {
      name: /Target Khatam Al-Qur'an/i,
    });
    fireEvent.click(khatamButtons[0]);

    const reminderCard = screen.getByTestId('khatam-reminder-card');
    expect(reminderCard).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Pasang Alarm di Kalender HP/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Tes Notifikasi/i })
    ).toBeInTheDocument();
  });
});
