import type { Metadata } from 'next';

import { LeisureInitialData } from '@/features/leisure/components/LeisureInitialData/LeisureInitialData';
import { LibraryPage } from '@/features/leisure/components/LibraryPage/LibraryPage';
import { getInitialLeisureCollections } from '@/features/leisure/services/initialLeisureData.server';

export const metadata: Metadata = {
  title: 'Biblioteca',
};

/**
 * The collections arrive with the HTML, like the item list the layout
 * fetches: otherwise "Minhas listas" shows up after hydration, above the
 * already painted items, and pushes them down (layout shift).
 */
export default async function BibliotecaPage() {
  const collections = await getInitialLeisureCollections();
  return (
    <LeisureInitialData collections={collections}>
      <LibraryPage />
    </LeisureInitialData>
  );
}
