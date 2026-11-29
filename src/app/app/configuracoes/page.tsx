import type { Metadata } from 'next';

import { requireUnlockedSection } from '@/features/navigation/utils/requireUnlockedSection.server';
import { SettingsPage } from '@/features/settings/components/SettingsPage/SettingsPage';

export const metadata: Metadata = {
  title: 'Configurações',
};

export default async function ConfiguracoesPage() {
  // A page, not a layout: /app/configuracoes has no segment layout of its own.
  await requireUnlockedSection('/app/configuracoes');
  return <SettingsPage />;
}
