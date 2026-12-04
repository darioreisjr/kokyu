import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { leisureKeys, useLeisureSWR } from '../../hooks/leisureSwr';
import { invalidateLeisureData } from '../../services/leisureCache';
import type { LeisureCollection } from '../../types/collection.types';
import type { LeisureItem } from '../../types/leisureItem.types';
import { LeisureInitialData } from './LeisureInitialData';

function ItemCount({ fetcher }: { fetcher: () => Promise<LeisureItem[]> }) {
  const { data } = useLeisureSWR(leisureKeys.items, fetcher);
  return <p>{data ? `${data.length} itens` : 'carregando itens'}</p>;
}

function CollectionCount({ fetcher }: { fetcher: () => Promise<LeisureCollection[]> }) {
  const { data } = useLeisureSWR(leisureKeys.collections, fetcher);
  return <p>{data ? `${data.length} listas` : 'carregando listas'}</p>;
}

const items = [{ id: 'a' }, { id: 'b' }] as LeisureItem[];
const collections = [{ id: 'c' }] as LeisureCollection[];
const pendingItems = () => vi.fn(() => new Promise<LeisureItem[]>(() => {}));
const pendingCollections = () => vi.fn(() => new Promise<LeisureCollection[]>(() => {}));

// The data version is module state (`services/leisureCache.ts`) and the write test
// moves it on for good, so it runs last.
describe('LeisureInitialData', () => {
  it('serves the server list to the item hook on the first render', () => {
    render(
      <LeisureInitialData items={items}>
        <ItemCount fetcher={pendingItems()} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('2 itens')).toBeInTheDocument();
  });

  it('serves the server collections to the collections hook on the first render', () => {
    render(
      <LeisureInitialData collections={collections}>
        <CollectionCount fetcher={pendingCollections()} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('1 listas')).toBeInTheDocument();
  });

  it('a nested one with collections keeps the item list of the outer one', () => {
    render(
      <LeisureInitialData items={items}>
        <LeisureInitialData collections={collections}>
          <ItemCount fetcher={pendingItems()} />
          <CollectionCount fetcher={pendingCollections()} />
        </LeisureInitialData>
      </LeisureInitialData>,
    );
    expect(screen.getByText('2 itens')).toBeInTheDocument();
    expect(screen.getByText('1 listas')).toBeInTheDocument();
  });

  it('renders children as before when the server data is missing', () => {
    render(
      <LeisureInitialData items={null} collections={null}>
        <ItemCount fetcher={pendingItems()} />
        <CollectionCount fetcher={pendingCollections()} />
      </LeisureInitialData>,
    );
    expect(screen.getByText('carregando itens')).toBeInTheDocument();
    expect(screen.getByText('carregando listas')).toBeInTheDocument();
  });

  it('a screen opened after a write never gets the server data', async () => {
    const itemsFetcher = pendingItems();
    const collectionsFetcher = pendingCollections();
    const screenUnderLayout = (
      <>
        <ItemCount fetcher={itemsFetcher} />
        <CollectionCount fetcher={collectionsFetcher} />
      </>
    );
    const { rerender } = render(
      <LeisureInitialData items={items} collections={collections}>
        {screenUnderLayout}
      </LeisureInitialData>,
    );
    expect(screen.getByText('2 itens')).toBeInTheDocument();
    expect(screen.getByText('1 listas')).toBeInTheDocument();

    // A write elsewhere bumps the data version (on the next macrotask), then the
    // screen is left and another one opens under the same layout.
    rerender(
      <LeisureInitialData items={items} collections={collections}>
        {null}
      </LeisureInitialData>,
    );
    act(() => invalidateLeisureData());
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    rerender(
      <LeisureInitialData items={items} collections={collections}>
        {screenUnderLayout}
      </LeisureInitialData>,
    );
    expect(screen.getByText('carregando itens')).toBeInTheDocument();
    expect(screen.getByText('carregando listas')).toBeInTheDocument();
  });
});
