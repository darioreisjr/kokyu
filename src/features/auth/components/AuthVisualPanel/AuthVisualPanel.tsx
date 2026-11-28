import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { KokyuLogo } from '@/design-system/components';
// This illustration is the one place allowed to reach past the semantic
// layer: it is Kokyu's brand panel (ink rings around the ember), not a
// reusable UI state. See docs/design-system.md.
import { hinokami, sumi, tanjiro, type ColorScale } from '@/design-system/tokens/primitives/colors';
import { darkColorTokens } from '@/design-system/tokens/semantic/colors';

import { RecoveryOrb } from '../RecoveryOrb/RecoveryOrb';

export type AuthVisualVariant = 'login' | 'createAccount' | 'forgotPassword';

export interface AuthVisualPanelProps {
  /** Selects the ember tone — differentiates screens without a new layout. */
  variant: AuthVisualVariant;
  /** Kept for API compatibility; the wordmark already names the product, so it isn't rendered. */
  eyebrow: string;
  headline: string;
  body: string;
  /** @default '1 1 50%' — create-account passes a slightly larger share. */
  flexBasis?: string;
  /** Forwarded to `RecoveryOrb` for the `forgotPassword` variant only — see its own doc comment. */
  reducedMotion?: boolean;
}

const EMBER: Record<AuthVisualVariant, ColorScale> = {
  // The brand ember — sign-in and recovery stay on the same side of the flow.
  login: hinokami,
  // A first breath of a new account — evolution, a touch greener.
  createAccount: tanjiro,
  forgotPassword: hinokami,
};

/** Radii of the traced rings, outermost first — the logo's single circle, repeated as breath. */
const RING_RADII = [232, 184, 140, 100, 64];

/**
 * Ink rings around one ember, traced in hairlines of the sumi ramp. The
 * outer ring keeps the logo's open gap — one breath, never quite closed.
 */
export function InkRings({ ember }: { ember: ColorScale }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 520 520"
      aria-hidden="true"
      sx={{ display: 'block', width: '100%', height: '100%' }}
    >
      {RING_RADII.map((radius, index) => (
        <circle
          key={radius}
          cx="260"
          cy="260"
          r={radius}
          fill="none"
          stroke={index === 0 ? sumi[600] : sumi[700]}
          strokeWidth="1"
          strokeDasharray={index === 0 ? `${radius * 5.4} ${radius * 0.88}` : undefined}
          transform="rotate(-62 260 260)"
        />
      ))}
      <circle cx="260" cy="260" r="28" fill={sumi[900]} stroke={sumi[600]} strokeWidth="1" />
      <circle cx="260" cy="260" r="9" fill={ember[400]} />
    </Box>
  );
}

/**
 * Desktop-only brand half of the auth screens. Purely presentational,
 * server-rendered, no client state.
 *
 * Deliberately locked to the dark token set regardless of the active
 * color scheme: this is Kokyu's fixed brand panel, not themable UI —
 * which also means it never needs a theme-callback `sx`, so it can
 * stay a plain Server Component.
 */
export function AuthVisualPanel({
  variant,
  headline,
  body,
  flexBasis = '1 1 50%',
  reducedMotion,
}: AuthVisualPanelProps) {
  const ember = EMBER[variant];
  const rings = <InkRings ember={ember} />;

  return (
    <Box
      component="aside"
      aria-hidden="true"
      sx={{
        position: 'relative',
        display: { xs: 'none', md: 'flex' },
        flex: flexBasis,
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        width: '100%',
        minHeight: '100%',
        padding: { md: 10, lg: 12 },
        backgroundColor: sumi[1000],
        color: darkColorTokens.text.primary,
        borderInlineEnd: `1px solid ${darkColorTokens.border.subtle}`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          insetInlineEnd: '-14%',
          width: 'min(72%, 560px)',
          aspectRatio: '1',
          transform: 'translateY(-58%)',
        }}
      >
        {variant === 'forgotPassword' ? (
          <RecoveryOrb color={ember} reducedMotion={reducedMotion}>
            {rings}
          </RecoveryOrb>
        ) : (
          rings
        )}
      </Box>

      <KokyuLogo size="md" />

      <Stack spacing={3} sx={{ position: 'relative', maxWidth: 420 }}>
        <Typography
          component="p"
          sx={{
            fontFamily: 'var(--font-kokyu-display)',
            fontWeight: 500,
            fontSize: { md: '2.25rem', lg: '2.75rem' },
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: darkColorTokens.text.primary,
          }}
        >
          {headline}
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: darkColorTokens.text.secondary, maxWidth: '36ch' }}
        >
          {body}
        </Typography>
      </Stack>
    </Box>
  );
}
