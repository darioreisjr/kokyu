import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { DailyRhythmTabs } from '@/features/daily-rhythm';
import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';

export interface DailyRhythmLayoutProps {
  children: ReactNode;
}

export default async function DailyRhythmLayout({ children }: DailyRhythmLayoutProps) {
  // Locked sections must bounce even on client-side navigation (see the helper).
  await requireUnlockedSection('/app/ritmo-diario');
  return (
    <Box sx={{ width: '100%', minHeight: '100vh', pb: 8 }}>
      <Container maxWidth="xl" sx={{ pt: 2, pb: 1 }}>
        <DailyRhythmTabs />
        {children}
      </Container>
    </Box>
  );
}
