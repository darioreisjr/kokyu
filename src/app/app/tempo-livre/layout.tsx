import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

import { LeisureInitialData } from '@/features/leisure/components/LeisureInitialData/LeisureInitialData';
import { LeisureTabs } from '@/features/leisure/components/LeisureTabs/LeisureTabs';
import { getInitialLeisureItems } from '@/features/leisure/services/getInitialLeisureItems.server';

/**
 * Shared by every `/app/tempo-livre/*` route — the internal tab bar,
 * kept out of each page so it survives navigation between them
 * without a layout shift. Each page still renders its own title/
 * description; this layout owns navigation and the item list the
 * screens share, fetched here so it arrives with the HTML.
 *
 * Awaited (bounded by a timeout) instead of streamed behind Suspense:
 * every screen below needs the list for its first paint, and on failure
 * they fall back to fetching it in the browser.
 */
export default async function TempoLivreLayout({ children }: { children: ReactNode }) {
  const items = await getInitialLeisureItems();
  return (
    <LeisureInitialData items={items}>
      <Stack spacing={4}>
        <LeisureTabs />
        {children}
      </Stack>
    </LeisureInitialData>
  );
}
