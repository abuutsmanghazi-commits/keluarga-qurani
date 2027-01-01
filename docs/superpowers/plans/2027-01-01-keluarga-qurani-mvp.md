# Keluarga Qur'ani Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Keluarga Qur'ani**, a free zero-backend Ramadan & Qur'an murajaah web app featuring multi-member family profiles, 30-Juz hybrid murajaah games, Ramadan Khatam & Mutaba'ah tracking, Indonesia Imsakiyah countdowns, and essential Ramadan prayers.

**Architecture:** Standalone Vite + React + TypeScript + Tailwind CSS v4 SPA in `keluarga-qurani/`. Pure domain logic (family store, khatam/streak math, game question generators, prayer countdown math, backup validation) lives in `src/lib/` with Vitest unit tests, decoupled from React UI views in `src/components/` and `src/pages/`. Verified Uthmani Qur'an text is fetched on demand from `api.alquran.cloud` with `localStorage` caching plus a verified bundled Juz 30 + Al-Fatihah offline JSON dataset.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, Lucide React, Vitest, Testing Library.

**Spec:** `keluarga-qurani/docs/superpowers/specs/2027-01-01-keluarga-qurani-design.md`

## Global Constraints

- App name: **Keluarga Qur'ani**, tagline: *Ramadan Hangat, Murajaah & Ibadah Bersama Keluarga*.
- All app files live strictly inside `keluarga-qurani/` without modifying the root Remotion project.
- 100% free, zero backend/auth: persistence via versioned `localStorage` key `keluarga_qurani_v1` plus JSON export/import backup.
- Verified Uthmani Arabic Qur'an text only (`quran-uthmani` via `api.alquran.cloud`), never hand-typed or AI-generated verses; RTL (`dir="rtl"`), Amiri Quran / Scheherazade New font, adjustable Arabic font size (`sm` / `md` / `lg`).
- UI copy in natural, warm Indonesian; mobile-first responsive (`>= 375px`) with 4-tab navigation (`Beranda`, `Game`, `Mutaba'ah`, `Doa`).
- Color tokens: `--bg-canvas: #F6F8F5`, `--bg-surface: #FFFFFF`, `--border-subtle: #DCE4DC`, `--brand-primary: #145346`, `--brand-accent: #B8862B`, `--ink-primary: #132520`, `--ink-muted: #526860`, `--status-mutqin: #1B7A56`, `--status-lancar: #B8862B`, `--status-ulang: #B84233`.

## Review Focus

1. **Corrupted or tampered JSON import / `localStorage`:** Invalid JSON, missing required fields, or incompatible schema versions must return a clear Indonesian validation error and leave existing family data intact (pinned in Task 2).
2. **Short surahs or single-ayah edge cases in game generators:** Surahs with 3–4 verses (e.g., Al-Kawthar, Al-Ikhlas) or single-word verses must never crash, produce duplicate options, or hang in an infinite loop when generating *Sambung Ayat*, *Susun Potongan Ayat*, or *Tebak Surat* (pinned in Task 4).
3. **Offline / failed API fetches for Qur'an or Imsakiyah:** When `api.alquran.cloud` or `api.aladhan.com` is unreachable or returns non-200, Juz 30 surahs seamlessly serve from the bundled verified dataset and Imsakiyah falls back gracefully to cached/default city timings with an honest offline notice (pinned in Tasks 3 and 5).
4. **Cross-midnight countdown & Ramadan day bounds:** Countdown calculation after Isya (before midnight) and after midnight (before Imsak) must roll cleanly to next day's Imsak/Subuh without negative durations, and Ramadan day index must clamp safely to `1..30` (pinned in Task 5).
5. **Deleting the active or last family profile:** Deleting the active profile must automatically switch focus to another remaining profile, and deleting the final remaining profile must be prevented so the app is never left in a profile-less crash state (pinned in Task 2).

---

## File Structure

- `keluarga-qurani/package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css` — Vite + React + Tailwind v4 setup, Google Fonts (`Amiri Quran`, `Plus Jakarta Sans`, `Lora`), CSS design tokens.
- `keluarga-qurani/scripts/fetch-juz30.mjs` — One-time setup script fetching verified `quran-uthmani` text for Al-Fatihah (1) & Juz 30 (78–114) from `api.alquran.cloud` into `src/data/juz30.json`.
- `keluarga-qurani/src/types/app.ts` — Core TypeScript interfaces (`AppState`, `FamilyMember`, `DailyMutabaah`, `MurajaahLog`, `GameSessionResult`, `PrayerTimings`, `SurahData`, `GameQuestion`).
- `keluarga-qurani/src/data/surah-meta.ts` — Complete 114-surah metadata (number, Latin name, Arabic name, ayah count, primary Juz mapping).
- `keluarga-qurani/src/data/juz30.json` — Verified offline Uthmani text for Surah 1 & 78–114.
- `keluarga-qurani/src/data/ramadan-duas.ts` — Verified Ramadan prayers & morning/evening dzikir with Arabic, Latin, Indonesian meaning, reference, and tasbih target count.
- `keluarga-qurani/src/data/indonesia-cities.ts` — Curated list of major Indonesian cities + offline fallback prayer schedules.
- `keluarga-qurani/src/lib/storage.ts` — `localStorage` persistence, schema validation, profile CRUD guards, and JSON backup export/import.
- `keluarga-qurani/src/lib/ramadan-math.ts` — Khatam target calculator (1x/2x/3x/custom split across 5 prayers), Ramadan day clamping, streak & 30-day calendar aggregation, family daily summary.
- `keluarga-qurani/src/lib/quran-service.ts` — Hybrid 30-Juz fetcher with `localStorage` surah cache and bundled Juz 30 offline fallback.
- `keluarga-qurani/src/lib/game-engine.ts` — Pure generators & evaluators for *Sambung Ayat*, *Susun Potongan Ayat*, and *Tebak Surat*.
- `keluarga-qurani/src/lib/prayer-service.ts` — Aladhan KEMENAG API client with daily cache, offline fallback, and next-prayer / Buka Puasa / Imsak live countdown math.
- `keluarga-qurani/src/context/AppContext.tsx` — React state provider exposing active profile, actions, Arabic font size, and city settings.
- `keluarga-qurani/src/components/Layout.tsx` — Responsive shell (global header, family switcher modal, backup modal, Arabic font toggle, bottom/top nav).
- `keluarga-qurani/src/pages/BerandaPage.tsx` — Ramadan Horizon countdown banner, Khatam per-prayer tracker, Family Today summary, quick-play shortcuts.
- `keluarga-qurani/src/pages/GamePage.tsx` — Game lobby/configurator, interactive play views for all 3 modes, review summary with one-tap *"Catat ke Mutaba'ah"*.
- `keluarga-qurani/src/pages/MutabaahPage.tsx` — Ramadan worship checklist (including 10 Malam Terakhir highlight), murajaah logger (*Mutqin / Lancar / Perlu Ulang*), streak, 30-day calendar, priority review list.
- `keluarga-qurani/src/pages/DoaPage.tsx` — Filterable Ramadan prayers & interactive tasbih counter.

---

### Task 1: Project Scaffold, Design Tokens, and Verified Juz 30 Data

**Files:**
- Create: `keluarga-qurani/package.json`
- Create: `keluarga-qurani/vite.config.ts`
- Create: `keluarga-qurani/tsconfig.json`
- Create: `keluarga-qurani/index.html`
- Create: `keluarga-qurani/src/index.css`
- Create: `keluarga-qurani/src/types/app.ts`
- Create: `keluarga-qurani/src/data/surah-meta.ts`
- Create: `keluarga-qurani/scripts/fetch-juz30.mjs`
- Create: `keluarga-qurani/src/data/juz30.json`
- Test: `keluarga-qurani/src/data/__tests__/juz30.test.ts`

**Interfaces:**
- Produces: All core types in `src/types/app.ts` (`AppState`, `FamilyMember`, `DailyMutabaah`, `MurajaahLog`, `MurajaahQuality`, `GameMode`, `GameQuestion`, `GameSessionResult`, `SurahMeta`, `SurahData`, `Ayah`, `PrayerTimings`, `ArabicFontSize`), `SURAH_META: SurahMeta[]` (114 entries) and `getSurahsByJuz(juz: number): SurahMeta[]` in `src/data/surah-meta.ts`, and verified `src/data/juz30.json` keyed by surah number (`"1"`, `"78"`..`"114"`).

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind v4 + Vitest project in `keluarga-qurani/`**

Create `package.json`, `vite.config.ts` (with Vitest `jsdom` environment), `tsconfig.json`, `index.html` (lang `"id"`, title `"Keluarga Qur'ani — Ramadan & Murajaah Keluarga"`, Google Fonts for `Amiri Quran`, `Plus Jakarta Sans`, `Lora`), and `src/index.css` containing the exact design tokens from the spec and `.arabic-text` RTL styling rules. Install dependencies with `npm`.

- [ ] **Step 2: Define core domain types in `src/types/app.ts` and full 114-surah metadata in `src/data/surah-meta.ts`**

Export all interfaces listed in Produces plus `SURAH_META` covering all 114 surahs with accurate `number`, `nameLatin`, `nameArabic`, `ayahCount`, and `juzList: number[]`, and `getSurahsByJuz(juz: number): SurahMeta[]`.

- [ ] **Step 3: Write `scripts/fetch-juz30.mjs` and generate verified `src/data/juz30.json`**

Fetch surah `1` and `78..114` from `https://api.alquran.cloud/v1/surah/{n}/quran-uthmani`, strip BOM if present, validate non-empty Arabic ayah counts against `SURAH_META`, and write compact JSON to `src/data/juz30.json`.

- [ ] **Step 4: Write failing verification test in `src/data/__tests__/juz30.test.ts`**

Assert: `SURAH_META` has length `114`, total ayahs across `SURAH_META` equals `6236`, `juz30.json` contains surah `1` and every surah `78..114`, and every bundled surah's ayah count matches `SURAH_META` with non-empty Arabic strings.

- [ ] **Step 5: Run Vitest to confirm data integrity**

Run: `npm --prefix keluarga-qurani run test -- --run src/data/__tests__/juz30.test.ts`
Expected: PASS (all assertions green).

---

### Task 2: Family Profile Store, Persistence, Backup Validation, and Ramadan Math

**Files:**
- Create: `keluarga-qurani/src/lib/storage.ts`
- Create: `keluarga-qurani/src/lib/ramadan-math.ts`
- Test: `keluarga-qurani/src/lib/__tests__/storage.test.ts`
- Test: `keluarga-qurani/src/lib/__tests__/ramadan-math.test.ts`

**Interfaces:**
- Consumes: Types from `src/types/app.ts`.
- Produces:
  - `src/lib/storage.ts`: `STORAGE_KEY = 'keluarga_qurani_v1'`, `createInitialState(): AppState`, `loadAppState(): AppState`, `saveAppState(state: AppState): void`, `addFamilyMember(state: AppState, input: { name: string; role: MemberRole; avatarColor: string; khatamTarget: number }): AppState`, `deleteFamilyMember(state: AppState, memberId: string): { state: AppState; error?: string }`, `exportBackupJson(state: AppState): string`, `parseAndValidateBackup(raw: string): { ok: true; state: AppState } | { ok: false; error: string }`.
  - `src/lib/ramadan-math.ts`: `clampRamadanDay(day: number): number`, `calculateKhatamPlan(khatamTarget: number): { totalPages: number; pagesPerDay: number; pagesPerPrayer: number }`, `calculateMemberStreak(mutabaahByDay: Record<number, DailyMutabaah>, currentDay: number): number`, `getCompletedJuzCount(member: FamilyMember): number`, `getDailyCompletionPercent(entry: DailyMutabaah | undefined): number`, `buildFamilyTodaySummary(members: FamilyMember[], ramadanDay: number): FamilyTodayItem[]`.

- [ ] **Step 1: Write failing tests in `src/lib/__tests__/storage.test.ts` and `src/lib/__tests__/ramadan-math.test.ts`**

Test cases:
- `createInitialState()` creates 1 default member (`Ayah`), `ramadanDay: 1`, `city: 'Jakarta'`, `arabicFontSize: 'md'`.
- `addFamilyMember` adds a member with unique ID and empty logs.
- `deleteFamilyMember` switches `activeMemberId` to another member when deleting the active profile; refuses to delete the last remaining member with an Indonesian error message (Review Focus #5).
- `parseAndValidateBackup` round-trips valid exported JSON; rejects malformed JSON, missing `members`, empty `members`, or wrong `version` without throwing (Review Focus #1).
- `calculateKhatamPlan(1)` returns `{ totalPages: 604, pagesPerDay: 20, pagesPerPrayer: 4 }`; `calculateKhatamPlan(2)` returns `pagesPerPrayer: 8`.
- `clampRamadanDay` clamps `0 -> 1` and `35 -> 30` (Review Focus #4).
- `calculateMemberStreak` counts consecutive active days ending on `currentDay` (or `currentDay - 1` if today not yet logged).
- `buildFamilyTodaySummary` aggregates today's checklist completion and tilawah pages for every member.

- [ ] **Step 2: Run tests to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/storage.test.ts src/lib/__tests__/ramadan-math.test.ts`
Expected: FAIL (modules not defined).

- [ ] **Step 3: Implement `src/lib/storage.ts` and `src/lib/ramadan-math.ts`**

Implement exact exported signatures cleanly, keeping state updates immutable and validating all JSON structures safely.

- [ ] **Step 4: Run tests to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/storage.test.ts src/lib/__tests__/ramadan-math.test.ts`
Expected: PASS.

---

### Task 3: Hybrid 30-Juz Qur'an Service (Online API + Cache + Offline Juz 30)

**Files:**
- Create: `keluarga-qurani/src/lib/quran-service.ts`
- Test: `keluarga-qurani/src/lib/__tests__/quran-service.test.ts`

**Interfaces:**
- Consumes: `SurahData` from `src/types/app.ts`, `SURAH_META` & `getSurahsByJuz` from `src/data/surah-meta.ts`, bundled `src/data/juz30.json`.
- Produces: `fetchSurah(surahNumber: number, fetchFn?: typeof fetch): Promise<{ data: SurahData; source: 'bundled' | 'cache' | 'network' }>`, `fetchSurahsForScope(surahNumbers: number[], fetchFn?: typeof fetch): Promise<{ surahs: SurahData[]; offlineFallbackUsed: boolean; failedNumbers: number[] }>`, `isSurahAvailableOffline(surahNumber: number): boolean`.

- [ ] **Step 1: Write failing tests in `src/lib/__tests__/quran-service.test.ts`**

Test cases:
- `fetchSurah(112)` resolves immediately from `'bundled'` without calling `fetchFn`.
- `fetchSurah(2, mockFetch)` fetches `quran-uthmani` from `api.alquran.cloud`, caches it in `localStorage`, and subsequent call resolves from `'cache'` without network.
- When `mockFetch` rejects or returns HTTP 500 for a non-bundled surah, `fetchSurahsForScope([112, 2], mockFetch)` still returns surah 112 and records `2` in `failedNumbers` rather than throwing unhandled (Review Focus #3).

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/quran-service.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/quran-service.ts`**

Normalize Basmalah prefix handling cleanly (for surahs other than 1 and 9 when API prepends Basmalah on ayah 1), cache fetched surahs under `keluarga_qurani_surah_v1_{n}`, and handle `localStorage` quota errors silently without breaking gameplay.

- [ ] **Step 4: Run test to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/quran-service.test.ts`
Expected: PASS.

---

### Task 4: Murajaah Game Engine (3 Modes)

**Files:**
- Create: `keluarga-qurani/src/lib/game-engine.ts`
- Test: `keluarga-qurani/src/lib/__tests__/game-engine.test.ts`

**Interfaces:**
- Consumes: `SurahData`, `GameMode`, `GameQuestion` from `src/types/app.ts`, `SURAH_META` from `src/data/surah-meta.ts`.
- Produces:
  - `generateQuestions(params: { mode: GameMode; surahs: SurahData[]; count: number; rng?: () => number }): GameQuestion[]`
  - `splitAyahIntoChunks(arabicText: string): string[]`
  - `checkAnswer(question: GameQuestion, answer: string | string[]): boolean`

- [ ] **Step 1: Write failing tests in `src/lib/__tests__/game-engine.test.ts`**

Test cases:
- `sambung`: every question has a prompt ayah `i`, `correctAnswer` is ayah `i+1` of the same surah, options contain `correctAnswer` once and have no duplicates, and all options have unique IDs/texts.
- `susun`: `splitAyahIntoChunks` splits long ayahs into 3–6 readable word chunks and handles short 2-word ayahs (e.g., `مُدْهَامَّتَانِ` / short Juz 30 verses) without throwing or returning `< 2` chunks when a longer ayah exists; `checkAnswer` verifies exact ordered array match.
- `tebak_surat`: prompt shows a real ayah from the selected surahs, `correctAnswer` is its surah Latin name, options include 4 unique surah names (pulling neighbor surahs from `SURAH_META` if only 1–2 surahs were selected).
- Short-surah edge case: calling `generateQuestions` with only Surah 108 (Al-Kawthar, 3 ayahs) for `count: 10` returns the maximum valid unique questions cleanly without crashing or looping infinitely (Review Focus #2).

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/game-engine.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/game-engine.ts`**

Implement deterministic-friendly seeded/injectable `rng` shuffling, chunk grouping (grouping words so each chip has 1–3 words for clean mobile tapping), and deduplicated distractor selection.

- [ ] **Step 4: Run test to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/game-engine.test.ts`
Expected: PASS.

---

### Task 5: Indonesia Imsakiyah & Prayer Countdown Service + Ramadan Duas Data

**Files:**
- Create: `keluarga-qurani/src/data/indonesia-cities.ts`
- Create: `keluarga-qurani/src/data/ramadan-duas.ts`
- Create: `keluarga-qurani/src/lib/prayer-service.ts`
- Test: `keluarga-qurani/src/lib/__tests__/prayer-service.test.ts`

**Interfaces:**
- Consumes: `PrayerTimings` from `src/types/app.ts`.
- Produces:
  - `INDONESIA_CITIES: string[]` (20+ major Indonesian cities) in `src/data/indonesia-cities.ts`.
  - `RAMADAN_DUAS: RamadanDua[]` (categories: `'puasa' | 'lailatul_qadar' | 'quran' | 'dzikir'`) in `src/data/ramadan-duas.ts`.
  - `fetchPrayerTimings(city: string, date?: Date, fetchFn?: typeof fetch): Promise<{ timings: PrayerTimings; source: 'cache' | 'network' | 'fallback' }>`
  - `getNextRamadanMilestone(timings: PrayerTimings, now: Date): { label: string; targetName: 'Maghrib' | 'Imsak' | 'Subuh'; targetTime: string; remainingSeconds: number; formatted: string }`

- [ ] **Step 1: Write failing tests in `src/lib/__tests__/prayer-service.test.ts`**

Test cases:
- At `15:30:00` with Maghrib `18:00`, `getNextRamadanMilestone` returns `targetName: 'Maghrib'`, `remainingSeconds: 9000`, `formatted: '02:30:00'`.
- At `22:00:00` (after Isya, before midnight) with Imsak `04:30`, `getNextRamadanMilestone` rolls over to tomorrow's Imsak (`remainingSeconds: 23400`, `formatted: '06:30:00'`), never negative (Review Focus #4).
- At `02:00:00` (after midnight, before Imsak `04:30`), `getNextRamadanMilestone` targets today's Imsak (`02:30:00`) (Review Focus #4).
- When `fetchFn` rejects, `fetchPrayerTimings` returns `source: 'fallback'` with valid HH:MM timings instead of throwing (Review Focus #3).

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/prayer-service.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/data/indonesia-cities.ts`, `src/data/ramadan-duas.ts`, and `src/lib/prayer-service.ts`**

Use Aladhan API (`method=20` for KEMENAG RI), strip timezone suffixes like `" (WIB)"`, cache per `(city, YYYY-MM-DD)` in `localStorage`, and populate verified Ramadan prayers (Niat Puasa, Doa Berbuka Shahih *Dzahabazh zhama'u...*, Doa Lailatul Qadar *Allahumma innaka 'afuwwun...*, Doa Tilawah, and Pagi/Petang dzikir with target counts).

- [ ] **Step 4: Run test to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/lib/__tests__/prayer-service.test.ts`
Expected: PASS.

---

### Task 6: App Context, Layout Shell, Family Profile Switcher, and Backup Modal

**Files:**
- Create: `keluarga-qurani/src/context/AppContext.tsx`
- Create: `keluarga-qurani/src/components/Layout.tsx`
- Create: `keluarga-qurani/src/components/FamilySwitcherModal.tsx`
- Create: `keluarga-qurani/src/components/BackupModal.tsx`
- Test: `keluarga-qurani/src/components/__tests__/FamilySwitcherModal.test.tsx`

**Interfaces:**
- Consumes: `src/lib/storage.ts`, `src/lib/ramadan-math.ts`, `src/types/app.ts`.
- Produces: `AppProvider`, `useApp()` hook (active member, CRUD actions for profiles, daily mutabaah toggle, prayer khatam checkbox, murajaah log add/update, game result recording, city & Ramadan day updates, Arabic font size setter, backup import/export), and `Layout` wrapper with 4-tab nav (`beranda`, `game`, `mutabaah`, `doa`).

- [ ] **Step 1: Write failing component test in `src/components/__tests__/FamilySwitcherModal.test.tsx`**

Verify that adding a new family member ("Ibu", role `ibu`) creates and selects that profile, and attempting to delete when only 1 member exists keeps the member and displays the guard notice.

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/components/__tests__/FamilySwitcherModal.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `AppContext.tsx`, `Layout.tsx`, `FamilySwitcherModal.tsx`, and `BackupModal.tsx`**

Apply the `#F6F8F5` alabaster-sage canvas, `#145346` emerald primary accents, `#B8862B` lantern-brass details, clean mobile bottom tab bar + desktop top nav bar, Arabic font size switcher (`A- / A / A+`), and accessible modals.

- [ ] **Step 4: Run test to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/components/__tests__/FamilySwitcherModal.test.tsx`
Expected: PASS.

---

### Task 7: Beranda Ramadan & Doa Ramadan Pages

**Files:**
- Create: `keluarga-qurani/src/pages/BerandaPage.tsx`
- Create: `keluarga-qurani/src/pages/DoaPage.tsx`
- Test: `keluarga-qurani/src/pages/__tests__/DoaPage.test.tsx`

**Interfaces:**
- Consumes: `useApp()`, `fetchPrayerTimings` & `getNextRamadanMilestone` from `src/lib/prayer-service.ts`, `calculateKhatamPlan` & `buildFamilyTodaySummary` from `src/lib/ramadan-math.ts`, `INDONESIA_CITIES`, `RAMADAN_DUAS`.
- Produces: `BerandaPage` (accepts `onNavigate(tab, preset?)`) and `DoaPage`.

- [ ] **Step 1: Write failing test in `src/pages/__tests__/DoaPage.test.tsx`**

Verify category filtering (`Puasa`, `Lailatul Qadar`, `Al-Qur'an`, `Dzikir`), RTL Arabic rendering, and interactive tasbih counter incrementing and resetting cleanly.

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/pages/__tests__/DoaPage.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `BerandaPage.tsx` and `DoaPage.tsx`**

`BerandaPage`:
- Deep Masjid Emerald Ramadan Horizon banner with subtle geometric crescent/arch SVG watermark, Ramadan day selector (`Hari ke-1..30` with 10 Malam Terakhir badge on days 21–30), city selector dropdown, live 1-second ticking countdown to Buka Puasa / Imsak, and 6-time prayer strip (Imsak, Subuh, Dzuhur, Ashar, Maghrib, Isya).
- Active member's **Target Khatam** card showing 5 clickable prayer checkpoints (Subuh..Isya, e.g., 4 pages each) that sync directly with today's tilawah progress.
- Quick CTA button *"Latih Game Juz {currentJuz}"* navigating directly into GamePage pre-selected to that Juz.
- Warm **Keluarga Hari Ini** summary card showing each member's avatar, today's checklist progress, and tilawah pages.

`DoaPage`:
- Filter tabs, clean Arabic RTL card with transliteration & Indonesian translation, source reference, and interactive tap-to-count tasbih button with target completion state.

- [ ] **Step 4: Run test to verify pass**

Run: `npm --prefix keluarga-qurani run test -- --run src/pages/__tests__/DoaPage.test.tsx`
Expected: PASS.

---

### Task 8: Game Murajaah & Mutaba'ah Ramadan Pages + App Wiring + End-to-End Verification

**Files:**
- Create: `keluarga-qurani/src/pages/GamePage.tsx`
- Create: `keluarga-qurani/src/pages/MutabaahPage.tsx`
- Modify: `keluarga-qurani/src/App.tsx`
- Modify: `keluarga-qurani/src/main.tsx`
- Test: `keluarga-qurani/src/pages/__tests__/GameAndMutabaah.test.tsx`

**Interfaces:**
- Consumes: `useApp()`, `fetchSurahsForScope` from `src/lib/quran-service.ts`, `generateQuestions` & `checkAnswer` from `src/lib/game-engine.ts`, `SURAH_META`, `getSurahsByJuz`, `calculateMemberStreak`, `calculateKhatamPlan`.
- Produces: Complete wired `App.tsx` integrating all 4 tabs and cross-tab shortcuts (Beranda -> Game Juz Hari Ini; Game Summary -> Catat ke Mutaba'ah; Mutaba'ah Perlu Ulang -> Latih Surat ini di Game).

- [ ] **Step 1: Write failing integration test in `src/pages/__tests__/GameAndMutabaah.test.tsx`**

Verify:
- Starting a 5-question *Sambung Ayat* game on Juz 30 (bundled offline) loads questions with RTL Arabic text, allows answering through to the summary screen, and clicking *"Catat ke Mutaba'ah Hari Ini"* records a `MurajaahLog` visible in `MutabaahPage`.
- Toggling Ramadan worship checklist items and logging a `Perlu Ulang` surah updates the streak/completion summary and shows the surah under the *Prioritas Perlu Ulang* list.

- [ ] **Step 2: Run test to verify failure**

Run: `npm --prefix keluarga-qurani run test -- --run src/pages/__tests__/GameAndMutabaah.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `GamePage.tsx`, `MutabaahPage.tsx`, `App.tsx`, and `main.tsx`**

`GamePage`:
- Setup screen: 3 game mode cards (*Sambung Ayat*, *Susun Potongan Ayat*, *Tebak Surat*), scope picker (*Juz 30 Siap Offline*, *Juz Hari Ini*, *Pilih Juz 1–30*, *Pilih Surat Tertentu*, *Surat Perlu Ulang*), question count (`5 / 10 / 15`), offline indicator if network unavailable.
- Play screen: progress bar, clear RTL mushaf prompt card, interactive option buttons (for *Sambung* & *Tebak*) or tap-to-assemble word chips with undo/reset (for *Susun*), instant gentle feedback showing the correct verse.
- Result screen: score, accuracy percentage, review list of missed verses, and one-tap *"Catat ke Mutaba'ah Hari Ini"* + *"Main Lagi"*.

`MutabaahPage`:
- Target Khatam switcher (`1x`, `2x`, `3x`, or custom pages/day) + Ramadan day stepper (`Hari ke-1..30`) with golden 10 Malam Terakhir highlight on days 21–30.
- Checklist Ibadah Harian Ramadan (Puasa, Subuh, Dzuhur, Ashar, Maghrib, Isya, Tarawih/Qiyamullail, Tilawah/Murajaah, Dzikir Pagi & Petang, Sedekah).
- Quick Murajaah logger (Surah/Juz, pages read, status *Mutqin / Lancar / Perlu Ulang*, optional note for *mutasyabihat* / tricky verses).
- Streak counter + 30-day Ramadan activity calendar grid + *Prioritas Perlu Ulang* list with direct *"Latih di Game"* button.

- [ ] **Step 4: Run full test suite and production build**

Run: `npm --prefix keluarga-qurani run test -- --run` and `npm --prefix keluarga-qurani run build`
Expected: All tests PASS and production `vite build` succeeds with zero TypeScript or bundle errors.
