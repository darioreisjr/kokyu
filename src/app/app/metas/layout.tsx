import Stack from '@mui/material/Stack';
import type { ReactNode } from 'react';

import { GoalTabs } from '@/features/goals/components/GoalTabs/GoalTabs';
import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';

/**
 * Shared by every `/app/metas/*` route — the internal tab bar, kept out of each page so it
 * survives navigation between them without a layout shift (same pattern as
 * `app/app/tempo-livre/layout.tsx`).
 */
export default async function MetasLayout({ children }: { children: ReactNode }) {
  // Locked sections must bounce even on client-side navigation (see the helper).
  await requireUnlockedSection('/app/metas');
  return (
    <Stack spacing={4}>
      <GoalTabs />
      {children}
    </Stack>
  );
}
