import { borderRadius } from '../primitives/borders';
import { semanticShadow } from '../primitives/shadows';
import { spacing } from '../primitives/spacing';

export const cardTokens = {
  radius: borderRadius.lg,
  padding: spacing[5],
  /** Light scheme only — on dark, depth comes from the surface step and the hairline. */
  shadow: semanticShadow.card,
} as const;
