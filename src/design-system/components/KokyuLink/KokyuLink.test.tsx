import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { KokyuLink } from './KokyuLink';

const linkProps = vi.hoisted(() => ({ last: {} as Record<string, unknown> }));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    transitionTypes,
    prefetch: _prefetch,
    ...rest
  }: Record<string, unknown>) => {
    linkProps.last = { href, transitionTypes };
    return (
      <a href={href as string} {...rest}>
        {children as React.ReactNode}
      </a>
    );
  },
}));

describe('KokyuLink', () => {
  it('passes transitionTypes through to next/link', () => {
    render(
      <KokyuLink href="/create-account" transitionTypes={['auth-to-sign-up']}>
        Criar conta
      </KokyuLink>,
    );

    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute(
      'href',
      '/create-account',
    );
    expect(linkProps.last).toEqual({
      href: '/create-account',
      transitionTypes: ['auth-to-sign-up'],
    });
  });
});
