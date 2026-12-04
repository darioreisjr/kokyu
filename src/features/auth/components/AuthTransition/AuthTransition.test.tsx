import { describe, expect, it, vi } from 'vitest';

import { viewTransitionClass } from '@/design-system/motion/viewTransitionStyles';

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

  it('focuses the new screen heading after navigating', async () => {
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

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Criar conta' })).toHaveFocus());
  });

  it('does not pull focus back from a field the user moved to', async () => {
    navigation.pathname = '/login';
    const { rerender } = render(
      <AuthTransition>
        <Screen title="Entrar" />
        <input aria-label="E-mail" />
      </AuthTransition>,
    );

    navigation.pathname = '/create-account';
    rerender(
      <AuthTransition>
        <Screen title="Criar conta" />
        <input aria-label="E-mail" />
      </AuthTransition>,
    );
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Criar conta' })).toHaveFocus());

    screen.getByRole('textbox', { name: 'E-mail' }).focus();
    for (let i = 0; i < 5; i += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveFocus();
  });
});

describe('getAuthTransitionClasses', () => {
  it('slides across flows and drifts within the sign-in flow', () => {
    const { enter, exit } = getAuthTransitionClasses(true);

    expect(enter[authTransitionType.toSignUp]).toBe(viewTransitionClass.slideFromEnd);
    expect(enter[authTransitionType.toSignIn]).toBe(viewTransitionClass.slideFromStart);
    expect(enter[authTransitionType.micro]).toBe(viewTransitionClass.drift);
    expect(exit).toEqual(enter);
  });

  it('does not animate when motion is reduced or page transitions are off', () => {
    const { enter, exit } = getAuthTransitionClasses(false);

    expect(enter[authTransitionType.toSignUp]).toBe('none');
    expect(enter[authTransitionType.toSignIn]).toBe('none');
    expect(enter[authTransitionType.micro]).toBe('none');
    expect(exit).toEqual(enter);
  });

  it('does not animate navigations without a type', () => {
    expect(getAuthTransitionClasses(false).enter.default).toBe('none');
    expect(getAuthTransitionClasses(true).enter.default).toBe('none');
  });
});
