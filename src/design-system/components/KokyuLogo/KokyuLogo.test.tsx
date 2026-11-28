import { describe, expect, it } from 'vitest';

import { render, screen } from '../../../../test/test-utils';
import { KokyuLogo } from './KokyuLogo';

describe('KokyuLogo', () => {
  it('renders the Kokyu wordmark by default', () => {
    render(<KokyuLogo />);
    expect(screen.getByText('Kokyu')).toBeInTheDocument();
  });

  it('omits the wordmark when markOnly is set', () => {
    render(<KokyuLogo markOnly />);
    expect(screen.queryByText('Kokyu')).not.toBeInTheDocument();
  });
});
