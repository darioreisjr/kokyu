import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as apiClient from '@/lib/api/client';

import { leisureItemService } from '../services/leisureItemService';
import { resetLeisureDb } from '../services/leisureMockDb';
import { useLeisureItems } from './useLeisureItems';

/** One SWR cache shared by every hook rendered in a test — like the app, where every screen shares it. */
function sharedCacheWrapper() {
  const cache = new Map();
  return function Wrapper({ children }: { children: ReactNode }) {
    return <SWRConfig value={{ provider: () => cache }}>{children}</SWRConfig>;
  };
}

function itemListFetches(spy: { mock: { calls: ReadonlyArray<readonly unknown[]> } }) {
  return spy.mock.calls.filter(
    ([path, init]: readonly unknown[]) =>
      path === '/leisure/items' && !(init as { method?: string } | undefined)?.method,
  ).length;
}

describe('Tempo Livre SWR cache', () => {
  beforeEach(() => {
    resetLeisureDb();
    vi.restoreAllMocks();
  });

  it('serves a screen opened again from cache instead of showing it loading', async () => {
    const wrapper = sharedCacheWrapper();
    const first = renderHook(() => useLeisureItems(), { wrapper });
    await waitFor(() => expect(first.result.current.status).toBe('ready'));
    first.unmount();

    // Switching back to a tab that lists the same items.
    const second = renderHook(() => useLeisureItems(), { wrapper });
    expect(second.result.current.status).toBe('ready');
    expect(second.result.current.items).toEqual(first.result.current.items);
  });

  it('refetches after a write and never shows the list from before it', async () => {
    const wrapper = sharedCacheWrapper();
    const { result } = renderHook(() => useLeisureItems(), { wrapper });
    await waitFor(() => expect(result.current.status).toBe('ready'));
    const target = result.current.items[0]!;

    await act(() => leisureItemService.deleteLeisureItem(target.id));

    await waitFor(() =>
      expect(result.current.items.some((item) => item.id === target.id)).toBe(false),
    );
    expect(result.current.status).toBe('ready');
  });

  it('a write followed by reload() costs a single refetch', async () => {
    const wrapper = sharedCacheWrapper();
    const spy = vi.spyOn(apiClient, 'apiFetchClient');
    const { result } = renderHook(() => useLeisureItems(), { wrapper });
    await waitFor(() => expect(result.current.status).toBe('ready'));
    const target = result.current.items[0]!;
    const fetchesBefore = itemListFetches(spy);

    await act(async () => {
      await leisureItemService.deleteLeisureItem(target.id);
      result.current.reload();
    });
    await waitFor(() =>
      expect(result.current.items.some((item) => item.id === target.id)).toBe(false),
    );

    expect(itemListFetches(spy) - fetchesBefore).toBe(1);
  });
});
