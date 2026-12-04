import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { duration, easing } from '../tokens/primitives/motion';
import { ViewTransition } from './ViewTransition';
import { viewTransitionClass, ViewTransitionStyles } from './viewTransitionStyles';

function globalCss() {
  return [...document.head.querySelectorAll('style')].map((style) => style.textContent).join('\n');
}

describe('ViewTransitionStyles', () => {
  it('builds every class from the motion tokens', () => {
    render(<ViewTransitionStyles />);
    const css = globalCss();

    for (const className of Object.values(viewTransitionClass)) {
      expect(css).toContain(`::view-transition-old(.${className})`);
      expect(css).toContain(`::view-transition-new(.${className})`);
    }
    expect(css).toContain(duration.slower);
    expect(css).toContain(duration.normal);
    expect(css).toContain(easing.enter);
    expect(css).toContain(easing.exit);
  });
});

describe('ViewTransition', () => {
  it('renders its children even when React has no ViewTransition', () => {
    const { getByText } = render(
      <ViewTransition>
        <p>Conteúdo</p>
      </ViewTransition>,
    );

    expect(getByText('Conteúdo')).toBeInTheDocument();
  });
});
