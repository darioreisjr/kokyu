import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScheduleShortcuts } from './useScheduleShortcuts';

function pressKey(key: string, init: KeyboardEventInit = {}, target: EventTarget = window) {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
}

describe('useScheduleShortcuts', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('calls the handler mapped to each shortcut key', () => {
    const handlers = {
      onNewItem: vi.fn(),
      onGoToToday: vi.fn(),
      onStartFocus: vi.fn(),
      onOpenPlan: vi.fn(),
    };
    renderHook(() => useScheduleShortcuts(handlers));

    pressKey('n');
    pressKey('T');
    pressKey('f');
    pressKey('p');

    expect(handlers.onNewItem).toHaveBeenCalledTimes(1);
    expect(handlers.onGoToToday).toHaveBeenCalledTimes(1);
    expect(handlers.onStartFocus).toHaveBeenCalledTimes(1);
    expect(handlers.onOpenPlan).toHaveBeenCalledTimes(1);
  });

  it('ignores shortcuts while typing in a form control or with a modifier key', () => {
    const onNewItem = vi.fn();
    renderHook(() => useScheduleShortcuts({ onNewItem }));

    const input = document.createElement('input');
    document.body.appendChild(input);
    pressKey('n', {}, input);
    pressKey('n', { ctrlKey: true });
    pressKey('n', { metaKey: true });

    expect(onNewItem).not.toHaveBeenCalled();
  });

  it('registers the keydown listener once across re-renders and always calls the latest handlers', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const first = vi.fn();
    const latest = vi.fn();

    const { rerender, unmount } = renderHook(
      ({ onNewItem }) => useScheduleShortcuts({ onNewItem }),
      { initialProps: { onNewItem: first } },
    );
    rerender({ onNewItem: latest });
    rerender({ onNewItem: latest });

    const keydownRegistrations = addSpy.mock.calls.filter(([type]) => type === 'keydown');
    expect(keydownRegistrations).toHaveLength(1);

    pressKey('n');
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);

    unmount();
    pressKey('n');
    expect(latest).toHaveBeenCalledTimes(1);
  });
});
