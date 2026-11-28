import { borderRadius } from '../primitives/borders';
import { fontWeight } from '../primitives/typography';

export const buttonTokens = {
  height: {
    sm: '32px',
    md: '40px',
    lg: '48px',
  },
  paddingX: {
    sm: '12px',
    md: '16px',
    lg: '20px',
  },
  radius: borderRadius.md,
  fontWeight: fontWeight.medium,
} as const;
