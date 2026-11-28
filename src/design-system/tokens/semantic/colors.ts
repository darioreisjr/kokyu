import {
  fuji,
  hinokami,
  kaminari,
  mizu,
  signal,
  sumi,
  washi,
  type ColorScale,
} from '../primitives/colors';

/**
 * Semantic color tokens — the only color layer the rest of the app
 * (theme, components, features) is allowed to depend on. Each token
 * is defined once per color scheme; primitive scales never leak past
 * this file. See docs/design-system.md for the rationale.
 */
export interface SemanticColorTokens {
  background: {
    default: string;
    paper: string;
    subtle: string;
    elevated: string;
  };
  surface: {
    primary: string;
    secondary: string;
    inverse: string;
  };
  text: {
    primary: string;
    secondary: string;
    /** Meta, captions, counts — still ≥ 4.5:1 on the page background. */
    muted: string;
    disabled: string;
    inverse: string;
  };
  border: {
    default: string;
    subtle: string;
    strong: string;
    focus: string;
  };
  action: {
    primary: string;
    primaryHover: string;
    primaryActive: string;
    primaryContrast: string;
    /** The accent used as ink (links, the selected tab label) — tuned for text contrast, not fills. */
    primaryText: string;
    secondary: string;
    secondaryHover: string;
    secondaryActive: string;
    secondaryContrast: string;
    disabled: string;
    disabledBackground: string;
  };
  feedback: {
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  icon: {
    primary: string;
    secondary: string;
    disabled: string;
  };
}

export const darkColorTokens: SemanticColorTokens = {
  background: {
    default: sumi[950],
    paper: sumi[900],
    subtle: sumi[800],
    elevated: sumi[800],
  },
  surface: {
    primary: sumi[900],
    secondary: sumi[800],
    inverse: sumi[50],
  },
  text: {
    primary: sumi[50],
    secondary: sumi[300],
    muted: sumi[400],
    disabled: sumi[500],
    inverse: sumi[950],
  },
  border: {
    default: 'rgba(236, 237, 239, 0.10)',
    subtle: 'rgba(236, 237, 239, 0.06)',
    strong: 'rgba(236, 237, 239, 0.20)',
    focus: hinokami[400],
  },
  action: {
    primary: hinokami[400],
    primaryHover: hinokami[300],
    primaryActive: hinokami[500],
    primaryContrast: sumi[1000],
    primaryText: hinokami[400],
    secondary: sumi[50],
    secondaryHover: sumi[100],
    secondaryActive: sumi[200],
    secondaryContrast: sumi[950],
    disabled: sumi[500],
    disabledBackground: sumi[800],
  },
  feedback: {
    success: signal.successDark,
    warning: kaminari[400],
    error: signal.errorDark,
    info: mizu[300],
  },
  icon: {
    primary: sumi[50],
    secondary: sumi[400],
    disabled: sumi[600],
  },
} as const;

export const lightColorTokens: SemanticColorTokens = {
  background: {
    default: washi[50],
    paper: washi[0],
    subtle: washi[100],
    elevated: washi[0],
  },
  surface: {
    primary: washi[0],
    secondary: washi[100],
    inverse: washi[900],
  },
  text: {
    primary: washi[900],
    secondary: washi[600],
    muted: washi[500],
    disabled: washi[400],
    inverse: washi[0],
  },
  border: {
    default: 'rgba(24, 24, 27, 0.10)',
    subtle: 'rgba(24, 24, 27, 0.06)',
    strong: 'rgba(24, 24, 27, 0.22)',
    focus: hinokami[600],
  },
  action: {
    primary: hinokami[600],
    primaryHover: hinokami[700],
    primaryActive: hinokami[800],
    primaryContrast: washi[0],
    primaryText: hinokami[700],
    secondary: washi[900],
    secondaryHover: washi[800],
    secondaryActive: washi[950],
    secondaryContrast: washi[0],
    disabled: washi[400],
    disabledBackground: washi[100],
  },
  feedback: {
    success: signal.successLight,
    warning: kaminari[700],
    error: signal.errorLight,
    info: mizu[600],
  },
  icon: {
    primary: washi[800],
    secondary: washi[500],
    disabled: washi[300],
  },
} as const;

export const semanticColors = {
  light: lightColorTokens,
  dark: darkColorTokens,
} as const;

export type ColorScheme = keyof typeof semanticColors;

/**
 * "Estilo de respiração" (Settings → Aparência) — which primitive
 * family drives the theme's `action.primary`/`border.focus`. Kept
 * here (not in `features/settings`) since it parameters this file's
 * own token builder; the settings feature imports it, not the other
 * way around.
 */
export type AccentStyle = 'hinokami' | 'mizu' | 'fuji' | 'kaminari';
export type ContrastMode = 'normal' | 'high';

const ACCENT_FAMILIES: Record<AccentStyle, ColorScale> = { hinokami, mizu, fuji, kaminari };

/**
 * Every accent follows one rule so text on it stays ≥ 4.5:1: on dark the
 * light 400 tone carries dark ink; on light the deep 600 tone carries
 * white — except Kaminari (yellow), which is too light for white at any
 * usable weight and keeps dark ink with its 400/500 tones.
 */
function accentAction(scheme: ColorScheme, accent: AccentStyle, family: ColorScale) {
  if (scheme === 'dark') {
    return {
      primary: family[400],
      primaryHover: family[300],
      primaryActive: family[500],
      primaryContrast: sumi[1000],
      primaryText: family[400],
      focus: family[400],
    };
  }
  if (accent === 'kaminari') {
    return {
      primary: family[400],
      primaryHover: family[300],
      primaryActive: family[500],
      primaryContrast: washi[900],
      primaryText: family[800],
      focus: family[700],
    };
  }
  return {
    primary: family[600],
    primaryHover: family[700],
    primaryActive: family[800],
    primaryContrast: washi[0],
    primaryText: family[700],
    focus: family[600],
  };
}

/**
 * Builds the theme's semantic tokens for a given color scheme, accent
 * and contrast level — used only by `createKokyuPalette` (the MUI
 * theme, i.e. every interactive control: buttons, links, focus rings,
 * switches). Kokyu's own fixed brand chrome (`Sidebar`,
 * `AuthVisualPanel`, ...) intentionally keeps reading `darkColorTokens`
 * directly and stays Hinokami regardless of this — the accent changes
 * "principalmente accents e ações", not the app's permanent identity.
 */
export function getThemeSemanticTokens(
  scheme: ColorScheme,
  accent: AccentStyle,
  contrast: ContrastMode,
): SemanticColorTokens {
  const base = semanticColors[scheme];
  const { focus, ...accentTokens } = accentAction(scheme, accent, ACCENT_FAMILIES[accent]);

  const accented: SemanticColorTokens = {
    ...base,
    border: { ...base.border, focus },
    action: { ...base.action, ...accentTokens },
  };

  if (contrast === 'normal') return accented;

  // High contrast: strengthen borders by one step and pull secondary
  // text closer to primary — still built from the same primitive
  // scales, never a one-off color added just for this mode.
  return {
    ...accented,
    border: {
      ...accented.border,
      default: accented.border.strong,
      subtle: accented.border.default,
    },
    text: {
      ...accented.text,
      secondary: scheme === 'dark' ? sumi[100] : washi[800],
      muted: scheme === 'dark' ? sumi[300] : washi[600],
    },
  };
}
