import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { leisureKeys, useLeisureSWR } from '../../hooks/leisureSwr';
import { invalidateLeisureData } from '../../services/leisureCache';
import type { LeisureItem } from '../../types/leisureItem.types';
import { LeisureInitialData } from './LeisureInitialData';

function ItemCount({ fetcher }: { fetcher: () => Promise<LeisureItem[]> }) {
  const { data } = useLeisureSWR(leisureKeys.items, fetcher);
  return <p>{data ? `${data.length} itens` : 'carregando'}</p>;
}

const items = [{ id: 'a' }, { id: 'b' }] as LeisureItem[];

describe('LeisureInitialData', () => {
  it('serves the server list to the item hook on the first render', () => {
    const fetcher = vi.fn(() => new Promise<LeisureItem[]>(() => {}));
    render(
      <LeisureInitialData items={items}>
        <ItemCount fetcher={fetcher} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('2 itens')).toBeInTheDocument();
  });

  it('a screen opened after a write never gets the server list', async () => {
    const fetcher = vi.fn(() => new Promise<LeisureItem[]>(() => {}));
    const { rerender } = render(
      <LeisureInitialData items={items}>
        <ItemCount fetcher={fetcher} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('2 itens')).toBeInTheDocument();

    // A write elsewhere bumps the data version (on the next macrotask), then the
    // screen is left and another one opens under the same layout.
    rerender(<LeisureInitialData items={items}>{null}</LeisureInitialData>);
    act(() => invalidateLeisureData());
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    rerender(
      <LeisureInitialData items={items}>
        <ItemCount fetcher={fetcher} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('carregando')).toBeInTheDocument();
  });

  it('renders children as before when the server list is missing', () => {
    const fetcher = vi.fn(() => new Promise<LeisureItem[]>(() => {}));
    render(
      <LeisureInitialData items={null}>
        <ItemCount fetcher={fetcher} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('carregando')).toBeInTheDocument();
  });
});
