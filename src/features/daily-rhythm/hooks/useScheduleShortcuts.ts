'use client';

import { useEffect, useEffectEvent } from 'react';

export interface ScheduleShortcutsHandlers {
  onNewItem?: () => void;
  onGoToToday?: () => void;
  onStartFocus?: () => void;
  onOpenPlan?: () => void;
}

export function useScheduleShortcuts(handlers: ScheduleShortcutsHandlers) {
  // An Effect Event, so the `keydown` listener below is registered once
  // per mount instead of being torn down and re-added on every render
  // (callers pass a fresh `handlers` object literal each time) — it
  // still always calls the latest handlers.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // Don't trigger shortcuts if user is typing in form controls
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    // Ignore if modifier keys are pressed (e.g. Ctrl+N, Cmd+P)
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    switch (event.key.toUpperCase()) {
      case 'N':
        event.preventDefault();
        handlers.onNewItem?.();
        break;
      case 'T':
        event.preventDefault();
        handlers.onGoToToday?.();
        break;
      case 'F':
        event.preventDefault();
        handlers.onStartFocus?.();
        break;
      case 'P':
        event.preventDefault();
        handlers.onOpenPlan?.();
        break;
    }
  });

  useEffect(() => {
    // Effect Events have no stable identity, so the listener that gets
    // added and removed is this local wrapper, never `handleKeyDown`
    // itself (which also stays out of the dependency array).
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}
