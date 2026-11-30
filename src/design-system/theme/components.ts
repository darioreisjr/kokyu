import type { Components, Theme } from '@mui/material/styles';

import { borderRadius } from '../tokens/primitives/borders';
import { semanticShadow } from '../tokens/primitives/shadows';
import { fontFamily } from '../tokens/primitives/typography';
import { duration, easing } from '../tokens/primitives/motion';
import { opacity } from '../tokens/primitives/opacity';
import { buttonTokens, cardTokens, inputTokens } from '../tokens/component';
import { themePalette } from './useThemePalette';

type StatusTone = 'error' | 'warning' | 'success' | 'info';
const STATUS_TONES: StatusTone[] = ['error', 'warning', 'success', 'info'];

/** Status chips: filled = soft tint with the status color as ink; outlined = the ink plus a faint matching hairline. */
function statusChipStyles(theme: Theme) {
  return Object.fromEntries(
    STATUS_TONES.flatMap((tone) => {
      const color = themePalette(theme).kokyu.feedback[tone];
      const cls = `.MuiChip-color${tone.charAt(0).toUpperCase()}${tone.slice(1)}`;
      return [
        [
          `&:where(.MuiChip-filled${cls})`,
          { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color },
        ],
        [
          `&:where(.MuiChip-outlined${cls})`,
          { borderColor: `color-mix(in srgb, ${color} 40%, transparent)`, color },
        ],
      ];
    }),
  );
}

const focusTransition = `box-shadow ${duration.fast} ${easing.standard}, border-color ${duration.fast} ${easing.standard}`;

export const kokyuComponents: Components<Theme> = {
  MuiCssBaseline: {
    styleOverrides: (theme) => ({
      body: {
        minHeight: '100dvh',
        backgroundColor: themePalette(theme).kokyu.background.default,
        color: themePalette(theme).kokyu.text.primary,
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
      '::selection': {
        backgroundColor: `color-mix(in srgb, ${themePalette(theme).kokyu.action.primary} 28%, transparent)`,
      },
      // Settings → Acessibilidade → "Sublinhar links"/"Foco reforçado".
      // Both are gated by a `data-*` attribute `PreferencesProvider`
      // sets on <html> (same mechanism as "Tamanho do texto"), and
      // both need `!important`: they're meant to override every
      // component-level focus/underline rule above — including ones
      // more specific than a bare element selector — not lose to them.
      'html[data-kokyu-underline-links="true"] a': {
        textDecoration: 'underline !important',
      },
      'html[data-kokyu-enhanced-focus="true"] *:focus-visible': {
        outline: `3px solid ${themePalette(theme).kokyu.border.focus} !important`,
        outlineOffset: '3px !important',
      },
    }),
  },
  MuiBackdrop: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: `color-mix(in srgb, ${themePalette(theme).kokyu.background.default} ${opacity.overlay * 100}%, transparent)`,
      }),
    },
  },
  MuiTypography: {
    defaultProps: {
      variantMapping: {
        displayLarge: 'h1',
        displayMedium: 'h1',
        displaySmall: 'h2',
        labelLarge: 'span',
        labelMedium: 'span',
        labelSmall: 'span',
      },
    },
  },
  MuiButtonBase: {
    defaultProps: {
      disableRipple: false,
    },
  },
  MuiButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        height: buttonTokens.height.md,
        borderRadius: buttonTokens.radius,
        fontWeight: buttonTokens.fontWeight,
        paddingInline: buttonTokens.paddingX.md,
        textTransform: 'none',
        transition: `background-color ${duration.fast} ${easing.standard}, box-shadow ${duration.fast} ${easing.standard}, transform ${duration.fast} ${easing.standard}, border-color ${duration.fast} ${easing.standard}`,
        '&:active': {
          transform: 'scale(0.98)',
        },
        '&:focus-visible': {
          outline: `2px solid ${themePalette(theme).kokyu.border.focus}`,
          outlineOffset: '2px',
        },
        // The accent is reserved for the one filled primary action per
        // screen; outlined/text buttons in the default color read as
        // quiet secondary actions in the ramp's ink, not as more orange.
        '&:where(.MuiButton-outlined.MuiButton-colorPrimary, .MuiButton-text.MuiButton-colorPrimary)':
          {
            color: themePalette(theme).kokyu.text.primary,
          },
        '&:where(.MuiButton-text.MuiButton-colorPrimary):hover': {
          backgroundColor: themePalette(theme).kokyu.background.subtle,
        },
      }),
      sizeSmall: {
        height: buttonTokens.height.sm,
        paddingInline: buttonTokens.paddingX.sm,
      },
      sizeLarge: {
        height: buttonTokens.height.lg,
        paddingInline: buttonTokens.paddingX.lg,
      },
      contained: ({ theme }) => ({
        boxShadow: 'none',
        '&:hover': {
          boxShadow: 'none',
          backgroundColor: themePalette(theme).primary.light,
        },
        '&:active': {
          backgroundColor: themePalette(theme).primary.dark,
        },
        '&.Mui-disabled': {
          backgroundColor: themePalette(theme).kokyu.action.disabledBackground,
          color: themePalette(theme).kokyu.action.disabled,
        },
      }),
      outlined: ({ theme }) => ({
        borderColor: themePalette(theme).kokyu.border.default,
        '&:hover': {
          borderColor: themePalette(theme).kokyu.border.strong,
          backgroundColor: themePalette(theme).kokyu.background.subtle,
        },
      }),
      startIcon: {
        '& > *:nth-of-type(1)': { fontSize: 18 },
      },
      endIcon: {
        '& > *:nth-of-type(1)': { fontSize: 18 },
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: ({ theme }) => ({
        // `minHeight`, not `height` — a fixed height is exactly what a
        // single-line field wants (and behaves identically to one,
        // since single-line content never exceeds it), but it breaks
        // `multiline` fields: the root gets clipped to 52px while a
        // multi-row textarea grows taller inside it regardless, and
        // the floating label (positioned relative to the root) ends
        // up overlapping the now-taller content instead of clearing it.
        minHeight: inputTokens.height,
        borderRadius: inputTokens.radius,
        backgroundColor: themePalette(theme).kokyu.background.subtle,
        transition: focusTransition,
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.default,
          borderWidth: inputTokens.border,
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.strong,
        },
        '&.Mui-focused': {
          boxShadow: `0 0 0 ${inputTokens.focusRingWidth} color-mix(in srgb, ${themePalette(theme).kokyu.border.focus} 35%, transparent)`,
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.focus,
          borderWidth: inputTokens.border,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.feedback.error,
        },
      }),
      input: {
        paddingBlock: '12.5px',
      },
    },
  },
  MuiPickersOutlinedInput: {
    styleOverrides: {
      root: ({ theme }: { theme: Theme }) => ({
        minHeight: inputTokens.height,
        height: inputTokens.height,
        borderRadius: inputTokens.radius,
        backgroundColor: themePalette(theme).kokyu.background.subtle,
        transition: focusTransition,
        '& .MuiPickersOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.default,
          borderWidth: inputTokens.border,
        },
        '&:hover .MuiPickersOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.strong,
        },
        '&.Mui-focused': {
          boxShadow: `0 0 0 ${inputTokens.focusRingWidth} color-mix(in srgb, ${themePalette(theme).kokyu.border.focus} 35%, transparent)`,
        },
        '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.border.focus,
          borderWidth: inputTokens.border,
        },
        '&.Mui-error .MuiPickersOutlinedInput-notchedOutline': {
          borderColor: themePalette(theme).kokyu.feedback.error,
        },
        '& .MuiIconButton-root': {
          color: themePalette(theme).kokyu.text.secondary,
        },
      }),
      sectionsContainer: {
        paddingBlock: '12.5px',
      },
    },
  },
  MuiInputLabel: {
    styleOverrides: {
      outlined: {
        '&:not(.MuiInputLabel-shrink)': {
          transform: 'translate(14px, 13px) scale(1)',
        },
      },
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        marginInline: 0,
        marginTop: '6px',
      },
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: themePalette(theme).kokyu.border.strong,
        '&:hover': {
          backgroundColor: 'transparent',
          color: themePalette(theme).kokyu.text.primary,
        },
        '&.Mui-checked': {
          color: themePalette(theme).primary.main,
        },
        '&:focus-visible': {
          outline: `2px solid ${themePalette(theme).kokyu.border.focus}`,
          outlineOffset: '2px',
          borderRadius: borderRadius.xs,
        },
      }),
    },
  },
  MuiLink: {
    defaultProps: {
      underline: 'hover',
    },
    styleOverrides: {
      root: ({ theme }) => ({
        color: themePalette(theme).kokyu.action.primaryText,
        fontWeight: 500,
        '&:focus-visible': {
          outline: `2px solid ${themePalette(theme).kokyu.border.focus}`,
          outlineOffset: '2px',
        },
      }),
    },
  },
  MuiCard: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: cardTokens.radius,
        boxShadow: cardTokens.shadow,
        backgroundColor: themePalette(theme).kokyu.surface.primary,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        ...theme.applyStyles('dark', { boxShadow: 'none' }),
      }),
    },
  },
  MuiCardContent: {
    styleOverrides: {
      root: {
        padding: cardTokens.padding,
        '&:last-child': { paddingBottom: cardTokens.padding },
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
      },
      outlined: ({ theme }) => ({
        borderColor: themePalette(theme).kokyu.border.default,
      }),
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: ({ theme }) => ({
        borderRadius: borderRadius.xl,
        backgroundColor: themePalette(theme).kokyu.background.elevated,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        boxShadow: semanticShadow.modal,
      }),
    },
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: {
        fontFamily: fontFamily.sans,
        fontSize: '1.125rem',
        fontWeight: 500,
        lineHeight: 1.4,
        padding: '20px 24px 8px',
      },
    },
  },
  MuiDialogContent: {
    styleOverrides: {
      root: {
        padding: '8px 24px',
      },
    },
  },
  MuiDialogActions: {
    styleOverrides: {
      root: {
        padding: '16px 24px 20px',
        gap: 8,
        '& > :not(style) ~ :not(style)': { marginLeft: 0 },
      },
    },
  },
  MuiPopover: {
    styleOverrides: {
      paper: ({ theme }) => ({
        borderRadius: borderRadius.lg,
        backgroundColor: themePalette(theme).kokyu.background.elevated,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        boxShadow: semanticShadow.dropdown,
      }),
    },
  },
  MuiMenuItem: {
    styleOverrides: {
      root: {
        minHeight: 36,
        fontSize: '0.875rem',
        borderRadius: borderRadius.sm,
        marginInline: 4,
      },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: ({ theme }) => ({
        backgroundColor: themePalette(theme).kokyu.surface.inverse,
        color: themePalette(theme).kokyu.text.inverse,
        fontSize: '0.75rem',
        fontWeight: 400,
        borderRadius: borderRadius.sm,
        padding: '4px 8px',
      }),
    },
  },
  MuiChip: {
    defaultProps: {
      size: 'small',
    },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 6,
        fontSize: '0.75rem',
        fontWeight: 500,
        letterSpacing: 0,
        transition: `background-color ${duration.fast} ${easing.standard}, color ${duration.fast} ${easing.standard}`,
        '& .MuiChip-icon': { fontSize: 14, marginLeft: 6, color: 'inherit' },
        '&:where(.MuiChip-filled.MuiChip-colorDefault)': {
          backgroundColor: themePalette(theme).kokyu.background.subtle,
          color: themePalette(theme).kokyu.text.secondary,
        },
        // Colored chips are status, not decoration: a soft tint of the
        // status color with the color itself as ink. Primary/secondary
        // chips are emphasis only, so they fall back to the quiet neutral.
        '&:where(.MuiChip-outlined.MuiChip-colorPrimary, .MuiChip-outlined.MuiChip-colorSecondary)':
          {
            borderColor: themePalette(theme).kokyu.border.default,
            color: themePalette(theme).kokyu.text.secondary,
          },
        '&:where(.MuiChip-filled.MuiChip-colorPrimary, .MuiChip-filled.MuiChip-colorSecondary)': {
          backgroundColor: themePalette(theme).kokyu.background.subtle,
          color: themePalette(theme).kokyu.text.primary,
        },
        ...statusChipStyles(theme),
      }),
      sizeSmall: {
        height: 22,
      },
      label: {
        paddingInline: 8,
      },
      outlined: ({ theme }) => ({
        borderColor: themePalette(theme).kokyu.border.default,
        color: themePalette(theme).kokyu.text.secondary,
      }),
    },
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: ({ theme }) => ({
        height: 4,
        borderRadius: 999,
        // One neutral track for every color — never a tinted wash.
        backgroundColor: themePalette(theme).kokyu.background.subtle,
        // Progress is a quiet ink fill; the accent is kept for the one
        // thing that matters on a screen (callers opt in with sx).
        '&:where(.MuiLinearProgress-colorPrimary) .MuiLinearProgress-bar': {
          backgroundColor: themePalette(theme).kokyu.text.primary,
        },
        '& .MuiLinearProgress-dashed': { display: 'none' },
      }),
      bar: {
        borderRadius: 999,
      },
    },
  },
  MuiCircularProgress: {
    defaultProps: {
      color: 'inherit',
    },
  },
  MuiTabs: {
    styleOverrides: {
      root: ({ theme }) => ({
        minHeight: 40,
        borderBottom: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
      }),
      indicator: ({ theme }) => ({
        height: 2,
        borderRadius: 2,
        backgroundColor: themePalette(theme).kokyu.action.primary,
      }),
    },
  },
  MuiTab: {
    styleOverrides: {
      root: ({ theme }) => ({
        minHeight: 40,
        minWidth: 0,
        paddingInline: 12,
        fontSize: '0.875rem',
        fontWeight: 500,
        textTransform: 'none',
        color: themePalette(theme).kokyu.text.secondary,
        transition: `color ${duration.fast} ${easing.standard}`,
        '&:hover': { color: themePalette(theme).kokyu.text.primary },
        '&.Mui-selected': { color: themePalette(theme).kokyu.text.primary },
        '&:focus-visible': {
          outline: `2px solid ${themePalette(theme).kokyu.border.focus}`,
          outlineOffset: '-2px',
          borderRadius: borderRadius.sm,
        },
      }),
    },
  },
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: ({ theme }) => ({
        gap: 2,
        padding: 2,
        borderRadius: borderRadius.md,
        backgroundColor: themePalette(theme).kokyu.background.subtle,
      }),
      grouped: {
        border: 0,
        borderRadius: `${borderRadius.sm} !important`,
        margin: 0,
      },
    },
  },
  MuiToggleButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        textTransform: 'none',
        fontSize: '0.8125rem',
        fontWeight: 500,
        paddingBlock: 4,
        paddingInline: 12,
        color: themePalette(theme).kokyu.text.secondary,
        border: 0,
        transition: `background-color ${duration.fast} ${easing.standard}, color ${duration.fast} ${easing.standard}`,
        '&.Mui-selected, &.Mui-selected:hover': {
          color: themePalette(theme).kokyu.text.primary,
          backgroundColor: themePalette(theme).kokyu.surface.primary,
          boxShadow: `0 0 0 1px ${themePalette(theme).kokyu.border.default}`,
        },
      }),
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        borderRadius: borderRadius.md,
        fontSize: '0.875rem',
        alignItems: 'flex-start',
      },
      icon: {
        fontSize: 18,
        paddingTop: 9,
      },
    },
  },
  MuiSkeleton: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: themePalette(theme).kokyu.background.subtle,
      }),
      rounded: {
        borderRadius: borderRadius.lg,
      },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: {
        borderRadius: borderRadius.md,
      },
    },
  },
  MuiAccordion: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: themePalette(theme).kokyu.surface.primary,
        border: `1px solid ${themePalette(theme).kokyu.border.default}`,
        boxShadow: 'none',
        '&:before': { display: 'none' },
        '&:first-of-type': { borderRadius: borderRadius.lg },
        '&:last-of-type': { borderRadius: borderRadius.lg },
      }),
    },
  },
  MuiTableCell: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderBottomColor: themePalette(theme).kokyu.border.subtle,
        fontSize: '0.875rem',
      }),
      head: ({ theme }) => ({
        color: themePalette(theme).kokyu.text.muted,
        fontWeight: 500,
        fontSize: '0.8125rem',
      }),
    },
  },
  MuiSwitch: {
    styleOverrides: {
      switchBase: ({ theme }) => ({
        '& + .MuiSwitch-track': {
          backgroundColor: themePalette(theme).kokyu.border.strong,
          opacity: 1,
        },
        '&.Mui-checked + .MuiSwitch-track': { opacity: 1 },
      }),
      thumb: { boxShadow: 'none' },
    },
  },
  MuiDivider: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderColor: themePalette(theme).kokyu.border.subtle,
      }),
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        transition: `background-color ${duration.fast} ${easing.standard}, color ${duration.fast} ${easing.standard}`,
        '&:focus-visible': {
          outline: `2px solid ${themePalette(theme).kokyu.border.focus}`,
          outlineOffset: '2px',
        },
      }),
    },
  },
};
