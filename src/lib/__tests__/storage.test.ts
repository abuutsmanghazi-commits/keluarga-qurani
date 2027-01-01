import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  addFamilyMember,
  createInitialState,
  deleteFamilyMember,
  exportBackupJson,
  loadAppState,
  parseAndValidateBackup,
  saveAppState,
} from '../storage';

describe('family profile storage and backup validation', () => {
  it('creates an initial state with default Ayah profile and Jakarta city', () => {
    const state = createInitialState();
    expect(state.version).toBe(1);
    expect(state.ramadanDay).toBe(1);
    expect(state.city).toBe('Jakarta');
    expect(state.arabicFontSize).toBe('md');
    expect(state.members).toHaveLength(1);
    expect(state.members[0].name).toBe('Ayah');
    expect(state.activeMemberId).toBe(state.members[0].id);
  });

  it('adds a family member with unique id and saves/loads via localStorage', () => {
    let state = createInitialState();
    state = addFamilyMember(state, {
      name: 'Ibu',
      role: 'ibu',
      avatarColor: '#B8862B',
      khatamTarget: 2,
    });
    expect(state.members).toHaveLength(2);
    expect(state.members[1].name).toBe('Ibu');
    expect(state.members[1].khatamTarget).toBe(2);

    saveAppState(state);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();

    const loaded = loadAppState();
    expect(loaded.members).toHaveLength(2);
    expect(loaded.members[1].name).toBe('Ibu');
  });

  it('switches active profile when deleting active member and blocks deleting the last member', () => {
    let state = createInitialState();
    state = addFamilyMember(state, {
      name: 'Kakak',
      role: 'anak',
      avatarColor: '#1B7A56',
      khatamTarget: 1,
    });
    const firstId = state.members[0].id;
    const secondId = state.members[1].id;

    // Deleting active (first) member switches to remaining member
    const afterFirstDelete = deleteFamilyMember(state, firstId);
    expect(afterFirstDelete.error).toBeUndefined();
    expect(afterFirstDelete.state.members).toHaveLength(1);
    expect(afterFirstDelete.state.activeMemberId).toBe(secondId);

    // Deleting the last remaining member must be blocked
    const afterLastDelete = deleteFamilyMember(afterFirstDelete.state, secondId);
    expect(afterLastDelete.error).toBeTruthy();
    expect(afterLastDelete.state.members).toHaveLength(1);
    expect(afterLastDelete.state.activeMemberId).toBe(secondId);
  });

  it('exports and restores valid backup JSON and rejects corrupted inputs safely', () => {
    const state = addFamilyMember(createInitialState(), {
      name: 'Adik',
      role: 'anak',
      avatarColor: '#2B6CB0',
      khatamTarget: 1,
    });

    const json = exportBackupJson(state);
    const parsed = parseAndValidateBackup(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.members).toHaveLength(2);
      expect(parsed.state.members[1].name).toBe('Adik');
    }

    const badJson = parseAndValidateBackup('{not-valid-json');
    expect(badJson.ok).toBe(false);

    const wrongVersion = parseAndValidateBackup(JSON.stringify({ version: 99, members: [] }));
    expect(wrongVersion.ok).toBe(false);

    const emptyMembers = parseAndValidateBackup(
      JSON.stringify({ version: 1, activeMemberId: 'x', ramadanDay: 1, city: 'Jakarta', arabicFontSize: 'md', members: [] })
    );
    expect(emptyMembers.ok).toBe(false);

    // Tampered nested structures & duplicate member IDs must be rejected
    const badMutabaah = parseAndValidateBackup(
      JSON.stringify({
        version: 1,
        activeMemberId: 'm1',
        ramadanDay: 1,
        city: 'Jakarta',
        arabicFontSize: 'md',
        members: [
          {
            id: 'm1',
            name: 'Ayah',
            role: 'ayah',
            avatarColor: '#145346',
            khatamTarget: 1,
            mutabaahByDay: { '1': null },
            murajaahLogs: [],
            gameHistory: [],
          },
        ],
      })
    );
    expect(badMutabaah.ok).toBe(false);

    const badLogs = parseAndValidateBackup(
      JSON.stringify({
        version: 1,
        activeMemberId: 'm1',
        ramadanDay: 1,
        city: 'Jakarta',
        arabicFontSize: 'md',
        members: [
          {
            id: 'm1',
            name: 'Ayah',
            role: 'ayah',
            avatarColor: '#145346',
            khatamTarget: 1,
            mutabaahByDay: {},
            murajaahLogs: [null],
            gameHistory: [],
          },
        ],
      })
    );
    expect(badLogs.ok).toBe(false);

    const duplicateIds = parseAndValidateBackup(
      JSON.stringify({
        version: 1,
        activeMemberId: 'dup',
        ramadanDay: 1,
        city: 'Jakarta',
        arabicFontSize: 'md',
        members: [
          {
            id: 'dup',
            name: 'Ayah',
            role: 'ayah',
            avatarColor: '#145346',
            khatamTarget: 1,
            mutabaahByDay: {},
            murajaahLogs: [],
            gameHistory: [],
          },
          {
            id: 'dup',
            name: 'Ibu',
            role: 'ibu',
            avatarColor: '#B8862B',
            khatamTarget: 1,
            mutabaahByDay: {},
            murajaahLogs: [],
            gameHistory: [],
          },
        ],
      })
    );
    expect(duplicateIds.ok).toBe(false);
  });

  it('falls back cleanly to initial state if localStorage contains corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, 'corrupted{{{');
    const loaded = loadAppState();
    expect(loaded.version).toBe(1);
    expect(loaded.members.length).toBeGreaterThanOrEqual(1);
  });
});
