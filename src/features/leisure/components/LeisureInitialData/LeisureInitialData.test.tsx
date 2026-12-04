import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { leisureKeys, useLeisureSWR } from '../../hooks/leisureSwr';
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
