import { describe, expect, it } from 'vitest';

import { hinokami } from '@/design-system/tokens/primitives/colors';

import { render } from '../../../../../test/test-utils';
import { RecoveryOrb } from './RecoveryOrb';

describe('RecoveryOrb', () => {
  it('wraps the rings it settles and carries the ember tone', () => {
    const { container, getByTestId } = render(
      <RecoveryOrb color={hinokami}>
        <svg data-testid="rings" />
      </RecoveryOrb>,
    );
    const orb = container.firstChild as HTMLElement;

    expect(orb).toBeInTheDocument();
    expect(orb.dataset.ember).toBe(hinokami[400]);
    expect(getByTestId('rings')).toBeInTheDocument();
  });

  it('does not crash when reducedMotion is forced on', () => {
    const { container } = render(<RecoveryOrb color={hinokami} reducedMotion />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
