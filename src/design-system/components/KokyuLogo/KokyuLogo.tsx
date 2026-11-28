import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// The ember is Kokyu's own brand mark, not a themable UI state, so it
// reaches past the semantic layer to the primitive Hinokami tone — the
// same reasoning as `AuthVisualPanel`. The ring is drawn in
// `currentColor`, so it reads as ink on any surface it sits on.
import { hinokami } from '../../tokens/primitives/colors';

export interface KokyuLogoProps {
  /** Visual size of the mark. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Renders the mark alone, without the "Kokyu" wordmark. */
  markOnly?: boolean;
  className?: string;
}

const DIMENSIONS: Record<NonNullable<KokyuLogoProps['size']>, { mark: number; text: string }> = {
  sm: { mark: 20, text: '1rem' },
  md: { mark: 24, text: '1.125rem' },
  lg: { mark: 32, text: '1.5rem' },
};

/**
 * Original abstract mark: an ink circle with a single open gap — one
 * breath, never quite closed — around the ember, the one point of
 * Hinokami color. The ember is Kokyu's signature detail: the same dot
 * marks "now" in the app. No official Demon Slayer imagery is
 * referenced or reproduced.
 */
export function KokyuLogo({ size = 'md', markOnly = false, className }: KokyuLogoProps) {
  const { mark, text } = DIMENSIONS[size];

  return (
    <Stack direction="row" spacing={1.25} className={className} sx={{ alignItems: 'center' }}>
      <Box
        component="svg"
        viewBox="0 0 40 40"
        width={mark}
        height={mark}
        aria-hidden="true"
        sx={{ flexShrink: 0, display: 'block' }}
      >
        <path
          d="M20 3 a17 17 0 1 1 -12.02 5.01"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="5" fill={hinokami[400]} />
      </Box>
      {!markOnly && (
        <Typography
          component="span"
          sx={{
            fontFamily: 'var(--font-kokyu-display)',
            fontWeight: 600,
            fontSize: text,
            letterSpacing: '-0.01em',
            lineHeight: 1,
          }}
        >
          Kokyu
        </Typography>
      )}
    </Stack>
  );
}
