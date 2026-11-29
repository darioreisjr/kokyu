import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '../../../../../test/test-utils';
import { RespirationEmptyState } from './RespirationEmptyState';

describe('RespirationEmptyState', () => {
  it('only offers first steps in released sections', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <RespirationEmptyState
        onNavigate={onNavigate}
        isAvailable={(href) => href.startsWith('/app/tempo-livre')}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Criar primeira Missão' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Explorar Kokyu' })).not.toBeInTheDocument();
    expect(screen.getByText(/Novas áreas chegam em breve/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Guardar algo para depois' }));
    expect(onNavigate).toHaveBeenCalledWith('/app/tempo-livre/para-depois');
  });

  it('keeps the original prompt once every core area is released', () => {
    render(<RespirationEmptyState onNavigate={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Criar primeira Missão' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Adicione sua primeira Missão, Hábito ou Treino para ver a Respiração ganhar vida.',
      ),
    ).toBeInTheDocument();
  });
});
