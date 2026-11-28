'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { domAnimation, LazyMotion, m, type Variants } from 'framer-motion';
import NextLink from 'next/link';

import { KokyuButton } from '@/design-system/components';
import { useEffectiveReducedMotion } from '@/design-system/providers/MotionPreferenceProvider';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { duration, motionEasing, msToSeconds } from '@/design-system/tokens/primitives/motion';

import { LostEmber } from '../LostEmber/LostEmber';

export interface NotFoundAnimationProps {
  code: string;
  title: string;
  description: string;
  hint?: string;
  ctaLabel: string;
  ctaHref: string;
  /**
   * Overrides `prefers-reduced-motion` detection. `motion`'s
   * `useReducedMotion()` subscribes to `matchMedia` once and caches
   * that for the page's lifetime, which makes it unreliable to flip
   * live in a single Storybook session — this prop is what the
   * `ReducedMotion` story (and tests) use instead.
   */
  reducedMotion?: boolean;
}

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

/**
 * The only Client Component on the 404 screen: it owns the entrance
 * stagger (visual scene → 404 → title → description → CTA, under ~1s
 * total) and the ambient scene itself. `NotFoundPage` stays a Server
 * Component and only hands this plain strings — see docs/architecture.md
 * for why a component needs `'use client'` the moment it reads the
 * theme inside `sx`, independent of whether it has real animation.
 */
export function NotFoundAnimation({
  code,
  title,
  description,
  hint,
  ctaLabel,
  ctaHref,
  reducedMotion,
}: NotFoundAnimationProps) {
  const theme = useTheme();
  const palette = themePalette(theme);
  const shouldReduceMotion = useEffectiveReducedMotion(reducedMotion);

  const itemVariants: Variants = {
    hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: msToSeconds(duration.slow), ease: motionEasing.standard },
    },
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.div initial="hidden" animate="visible" variants={containerVariants}>
        <Stack spacing={{ xs: 3, sm: 4 }} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <m.div variants={itemVariants}>
            <Box
              sx={{
                position: 'relative',
                width: { xs: 160, sm: 200 },
                height: { xs: 160, sm: 200 },
              }}
            >
              <LostEmber reducedMotion={shouldReduceMotion} />
            </Box>
          </m.div>

          <m.div variants={itemVariants}>
            <Typography
              component="h1"
              sx={{
                fontFamily: 'var(--font-kokyu-mono)',
                fontSize: '0.875rem',
                fontVariantNumeric: 'tabular-nums',
                color: palette.kokyu.text.muted,
              }}
            >
              {code}
            </Typography>
          </m.div>

          <m.div variants={itemVariants}>
            <Typography component="h2" variant="h2" sx={{ color: 'text.primary' }}>
              {title}
            </Typography>
          </m.div>

          <m.div variants={itemVariants}>
            <Stack spacing={1} sx={{ maxWidth: 440 }}>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                {description}
              </Typography>
              {hint ? (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {hint}
                </Typography>
              ) : null}
            </Stack>
          </m.div>

          <m.div variants={itemVariants}>
            <KokyuButton component={NextLink} href={ctaHref} size="large">
              {ctaLabel}
            </KokyuButton>
          </m.div>
        </Stack>
      </m.div>
    </LazyMotion>
  );
}
