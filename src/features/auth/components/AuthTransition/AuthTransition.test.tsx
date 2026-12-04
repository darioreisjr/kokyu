import { describe, expect, it, vi } from 'vitest';

import { viewTransitionClass } from '@/design-system/motion/viewTransitions';

import { render, screen, waitFor } from '../../../../../test/test-utils';
import { authTransitionType } from '../../constants/authTransitionTypes';
import { AuthTransition, getAuthTransitionClasses } from './AuthTransition';

const navigation = vi.hoisted(() => ({ pathname: '/login' }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}));

function Screen({ title }: { title: string }) {
  return (
    <h1 id="auth-heading" tabIndex={-1}>
      {title}
    </h1>
  );
}

describe('AuthTransition', () => {
  it('renders its children', () => {
    navigation.pathname = '/login';
    render(
      <AuthTransition>
        <div>Conteúdo da página</div>
      </AuthTransition>,
    );

    expect(screen.getByText('Conteúdo da página')).toBeInTheDocument();
  });

  it('keeps focus where it is on first load', async () => {
    navigation.pathname = '/login';
    render(
      <AuthTransition>
        <Screen title="Entrar" />
      </AuthTransition>,
    );

    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(screen.getByRole('heading', { name: 'Entrar' })).not.toHaveFocus();
  });

  it('renders a single screen and focuses its heading after navigating', async () => {
    navigation.pathname = '/login';
    const { rerender } = render(
      <AuthTransition>
        <Screen title="Entrar" />
      </AuthTransition>,
    );

    navigation.pathname = '/create-account';
    rerender(
      <AuthTransition>
        <Screen title="Criar conta" />
      </AuthTransition>,
    );

    expect(document.querySelectorAll('#auth-heading')).toHaveLength(1);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Criar conta' })).toHaveFocus());
  });
});

describe('getAuthTransitionClasses', () => {
  it('slides across flows and drifts within the sign-in flow', () => {
    const { enter, exit } = getAuthTransitionClasses(false);

    expect(enter[authTransitionType.toSignUp]).toBe(viewTransitionClass.slideFromEnd);
    expect(enter[authTransitionType.toSignIn]).toBe(viewTransitionClass.slideFromStart);
    expect(enter[authTransitionType.micro]).toBe(viewTransitionClass.drift);
    expect(exit).toEqual(enter);
  });

  it('falls back to a plain fade when motion is reduced', () => {
    const { enter } = getAuthTransitionClasses(true);

    expect(enter[authTransitionType.toSignUp]).toBe(viewTransitionClass.fade);
    expect(enter[authTransitionType.toSignIn]).toBe(viewTransitionClass.fade);
    expect(enter[authTransitionType.micro]).toBe(viewTransitionClass.fade);
  });

  it('does not animate navigations without a type', () => {
    expect(getAuthTransitionClasses(false).enter.default).toBe('none');
    expect(getAuthTransitionClasses(true).enter.default).toBe('none');
  });
});
