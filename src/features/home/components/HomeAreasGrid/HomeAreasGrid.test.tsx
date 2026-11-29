import { describe, expect, it, vi } from 'vitest';

import type { HomeSourceType } from '@/shared/home/types';

import { render, screen } from '../../../../../test/test-utils';
import { HomeAreasGrid } from './HomeAreasGrid';

const empty = (sourceType: HomeSourceType) => ({
  sourceType,
  status: 'success' as const,
  data: null,
});

describe('HomeAreasGrid', () => {
  it('shows only the cards of unlocked sections', () => {
    render(
      <HomeAreasGrid
        missions={empty('mission')}
        habits={empty('habit')}
        training={empty('training')}
        nutrition={empty('nutrition')}
        goals={empty('goal')}
        leisure={empty('leisure')}
        onOpen={vi.fn()}
        isAvailable={(href) => href === '/app/tempo-livre'}
      />,
    );

    expect(screen.getByRole('button', { name: 'Abrir Tempo Livre' })).toBeInTheDocument();
    for (const name of [
      'Abrir Missões',
      'Abrir Hábitos',
      'Abrir Treinamento',
      'Abrir Nutrição',
      'Abrir Metas',
    ]) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
  });
});
