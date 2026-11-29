import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { NavigationFlagsProvider, useIsPathUnlocked } from './NavigationFlagsProvider';

function withFlags(flags: Record<string, boolean>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <NavigationFlagsProvider flags={flags}>{children}</NavigationFlagsProvider>;
  };
}

describe('useIsPathUnlocked', () => {
  it('follows the flag of the section a path belongs to', () => {
    const { result } = renderHook(() => useIsPathUnlocked(), {
      wrapper: withFlags({ respiracao: true, 'tempo-livre': true, missoes: false }),
    });
    expect(result.current('/app/tempo-livre/para-depois')).toBe(true);
    expect(result.current('/app/missoes')).toBe(false);
    // Missing from the flags means locked, like the server-side gate.
    expect(result.current('/app/metas')).toBe(false);
  });

  it('keeps paths that belong to no section open', () => {
    const { result } = renderHook(() => useIsPathUnlocked(), { wrapper: withFlags({}) });
    expect(result.current('/perfil/completar')).toBe(true);
  });

  it('treats everything as open outside the authenticated shell', () => {
    const { result } = renderHook(() => useIsPathUnlocked());
    expect(result.current('/app/missoes')).toBe(true);
  });
});
