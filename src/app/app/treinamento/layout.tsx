import type { ReactNode } from 'react';
import Stack from '@mui/material/Stack';

import { TrainingSessionProvider } from '@/features/training/providers/TrainingSessionProvider';
import { TrainingTabs } from '@/features/training/components/TrainingTabs/TrainingTabs';
import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';

/** `TrainingTabs` renders `null` on `/sessao/*` — kept out of each page so it survives navigation without a layout shift, same convention as `nutricao`/`tempo-livre`. */
export default async function TreinamentoLayout({ children }: { children: ReactNode }) {
  // Locked sections must bounce even on client-side navigation (see the helper).
  await requireUnlockedSection('/app/treinamento');
  return (
    <TrainingSessionProvider>
      <Stack spacing={4}>
        <TrainingTabs />
        {children}
      </Stack>
    </TrainingSessionProvider>
  );
}
