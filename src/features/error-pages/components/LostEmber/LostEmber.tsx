'use client';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { domAnimation, LazyMotion, m } from 'framer-motion';

import { useEffectiveReducedMotion } from '@/design-system/providers/MotionPreferenceProvider';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { hinokami } from '@/design-system/tokens/primitives/colors';
import { motionEasing } from '@/design-system/tokens/primitives/motion';

export interface LostEmberProps {
  reducedMotion?: boolean;
}

/**
 * The 404 scene: the logo's open ring, traced in ink, with its ember
 * outside it — "você saiu da rota de respiração". The ember drifts out
 * of the gap once on load and stays there; nothing loops.
 */
export function LostEmber({ reducedMotion }: LostEmberProps) {
  const theme = useTheme();
  const palette = themePalette(theme);
  const shouldReduceMotion = useEffectiveReducedMotion(reducedMotion);

  return (
    <Box
      component="svg"
      viewBox="0 0 240 240"
      aria-hidden="true"
      sx={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}
    >
      {[96, 72].map((radius) => (
        <circle
          key={radius}
          cx="110"
          cy="130"
          r={radius}
          fill="none"
          stroke={palette.kokyu.border.default}
          strokeWidth="1"
        />
      ))}
      <path
        d="M110 82 a48 48 0 1 1 -33.94 14.06"
        fill="none"
        stroke={palette.kokyu.text.primary}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="110" cy="130" r="4" fill={palette.kokyu.border.strong} />
      <LazyMotion features={domAnimation}>
        <m.circle
          r="9"
          fill={hinokami[400]}
          initial={shouldReduceMotion ? { cx: 196, cy: 44 } : { cx: 110, cy: 130 }}
          animate={{ cx: 196, cy: 44 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 1.2, delay: 0.2, ease: motionEasing.enter }
          }
        />
      </LazyMotion>
    </Box>
  );
}
