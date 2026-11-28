import Box from '@mui/material/Box';

// The ember is the logo's center dot — Kokyu's brand mark, not a
// themable state — so it reads the primitive Hinokami tone directly,
// like `KokyuLogo` does.
import { hinokami } from '../../tokens/primitives/colors';

export interface KokyuEmberProps {
  /** Diameter in px. @default 6 */
  size?: number;
}

/**
 * Kokyu's signature detail: the ember from the logo, used only to mark
 * "now" — the current activity, the current moment in a timeline, the
 * current section. Never decoration, never a status color.
 */
export function KokyuEmber({ size = 6 }: KokyuEmberProps) {
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        display: 'inline-block',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: hinokami[400],
      }}
    />
  );
}
