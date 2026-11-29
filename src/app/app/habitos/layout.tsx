import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { HabitTabs } from '@/features/habits/components/HabitTabs/HabitTabs';
import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';

export interface HabitsLayoutProps {
  children: ReactNode;
}

export default async function HabitsLayout({ children }: HabitsLayoutProps) {
  // Locked sections must bounce even on client-side navigation (see the helper).
  await requireUnlockedSection('/app/habitos');
  return (
    <Box sx={{ width: '100%', minHeight: '100vh', pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: 2, pb: 1 }}>
        <HabitTabs />
      </Container>
      {children}
    </Box>
  );
}
