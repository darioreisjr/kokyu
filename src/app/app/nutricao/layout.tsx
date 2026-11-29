import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

import { NutritionTabs } from '@/features/nutrition/components/NutritionTabs/NutritionTabs';
import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';

/**
 * Shared by every `/app/nutricao/*` route — the internal tab bar,
 * kept out of each page so it survives navigation between them
 * without a layout shift. Each page still renders its own title/
 * description; this layout owns navigation only.
 */
export default async function NutricaoLayout({ children }: { children: ReactNode }) {
  // Locked sections must bounce even on client-side navigation (see the helper).
  await requireUnlockedSection('/app/nutricao');
  return (
    <Stack spacing={4}>
      <NutritionTabs />
      {children}
    </Stack>
  );
}
