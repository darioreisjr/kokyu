import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { HomeQuickAction } from '@/shared/home/types';

import { render, screen } from '../../../../../test/test-utils';
import { HomeQuickActions } from './HomeQuickActions';

const ACTIONS: HomeQuickAction[] = [
  { id: 'new-mission', label: 'Nova missão', icon: 'AssignmentOutlined', href: '/app/missoes' },
  {
    id: 'save-for-later',
    label: 'Guardar para depois',
    icon: 'MovieOutlined',
    href: '/app/tempo-livre',
  },
];

describe('HomeQuickActions', () => {
  it('disables actions of locked sections, marked "Em breve"', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <HomeQuickActions
        actions={ACTIONS}
        onSelect={onSelect}
        isAvailable={(href) => href === '/app/tempo-livre'}
      />,
    );

    const locked = screen.getByRole('button', { name: 'Nova missão · Em breve' });
    expect(locked).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('button', { name: 'Guardar para depois' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(ACTIONS[1]);
  });

  it('shows each action icon', () => {
    render(<HomeQuickActions actions={ACTIONS} onSelect={vi.fn()} />);
    // Regression: the icon map used other names, so no chip had an icon.
    expect(screen.getByTestId('AssignmentOutlinedIcon')).toBeInTheDocument();
    expect(screen.getByTestId('MovieOutlinedIcon')).toBeInTheDocument();
  });
});
