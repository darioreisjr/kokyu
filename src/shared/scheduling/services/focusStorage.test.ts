import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calculateElapsedSeconds,
  FOCUS_STORAGE_KEY,
  focusStorage,
  LEGACY_FOCUS_STORAGE_KEY,
} from './focusStorage';
import { scheduleDb } from './scheduleMockDb';

describe('focusStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts session and persists in localStorage', () => {
    const session = focusStorage.startSession({
      sourceType: 'focus',
      sourceId: 'src-1',
      title: 'Deep Work',
      plannedDuration: 25,
      mode: 'countdown',
    });

    expect(session.id).toBeDefined();
    expect(session.status).toBe('active');

    const loaded = focusStorage.loadActiveSession();
    expect(loaded?.id).toBe(session.id);
  });

  it('calculates elapsed time without drift across pause/resume', () => {
    vi.useFakeTimers();
    const startTime = new Date('2026-08-31T10:00:00Z').getTime();
    vi.setSystemTime(startTime);

    const session = focusStorage.startSession({
      sourceType: 'focus',
      sourceId: 'src-2',
      title: 'Coding session',
      plannedDuration: 30,
      mode: 'countdown',
    });

    // Advance time 5 minutes (300 seconds)
    vi.setSystemTime(startTime + 300000);
    expect(calculateElapsedSeconds(session)).toBe(300);

    // Pause session
    const paused = focusStorage.pauseSession(session);
    expect(paused.status).toBe('paused');
    expect(paused.actualDurationSeconds).toBe(300);

    // Advance 10 minutes while paused
    vi.setSystemTime(startTime + 900000);
    expect(calculateElapsedSeconds(paused)).toBe(300);

    // Resume session
    const resumed = focusStorage.resumeSession(paused);
    expect(resumed.status).toBe('active');

    // Advance 2 minutes after resume
    vi.setSystemTime(startTime + 1020000);
    expect(calculateElapsedSeconds(resumed)).toBe(420); // 300 + 120

    vi.useRealTimers();
  });

  it('stores the active session in a versioned payload', () => {
    const session = focusStorage.startSession({
      sourceType: 'focus',
      sourceId: 'src-1',
      title: 'Foco',
    });

    const stored = JSON.parse(localStorage.getItem(FOCUS_STORAGE_KEY) ?? 'null');
    expect(stored).toEqual({ version: 1, data: session });
    expect(localStorage.getItem(LEGACY_FOCUS_STORAGE_KEY)).toBeNull();
  });

  it('migrates a session saved before versioning instead of losing it', () => {
    const legacySession = focusStorage.startSession({
      sourceType: 'focus',
      sourceId: 'src-legacy',
      title: 'Sessão antiga',
    });
    localStorage.clear();
    scheduleDb.activeFocusSession = null;
    localStorage.setItem(LEGACY_FOCUS_STORAGE_KEY, JSON.stringify(legacySession));

    expect(focusStorage.loadActiveSession()).toEqual(legacySession);
    expect(localStorage.getItem(LEGACY_FOCUS_STORAGE_KEY)).toBeNull();
    expect(JSON.parse(localStorage.getItem(FOCUS_STORAGE_KEY) ?? 'null')).toEqual({
      version: 1,
      data: legacySession,
    });
  });

  it('ignores a stored session from another schema version', () => {
    scheduleDb.activeFocusSession = null;
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify({ version: 999, data: { id: 'x' } }));

    expect(focusStorage.loadActiveSession()).toBeNull();
  });

  it('clears both keys when the session ends', () => {
    const session = focusStorage.startSession({
      sourceType: 'focus',
      sourceId: 'src-1',
      title: 'Foco',
    });
    localStorage.setItem(LEGACY_FOCUS_STORAGE_KEY, '{}');

    focusStorage.cancelSession(session);

    expect(localStorage.getItem(FOCUS_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_FOCUS_STORAGE_KEY)).toBeNull();
  });
});
