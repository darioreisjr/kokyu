'use client';

import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ListItemButton, { type ListItemButtonProps } from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import type { SxProps, Theme } from '@mui/material/styles';
import NextLink from 'next/link';
import type { ComponentType } from 'react';

import { navigationTokens } from '../../tokens/component/navigation';
import { duration, easing } from '../../tokens/primitives/motion';
import { hinokami } from '../../tokens/primitives/colors';
import { darkColorTokens } from '../../tokens/semantic/colors';

/** Shape every navigation config entry (`navigationItems`, `bottomNavigationItems`) must satisfy. */
export interface NavigationItemConfig {
  id: string;
  label: string;
  href: string;
  icon: ComponentType<SvgIconProps>;
  /**
   * Section not built yet — set from the backend's `/feature-flags/navigation`
   * (see `applyNavigationFlags`), never hardcoded here. Renders a lock icon,
   * an "Em breve" badge, and disables navigation entirely.
   */
  locked?: boolean;
}

export interface NavigationItemProps {
  icon: ComponentType<SvgIconProps>;
  label: string;
  /** Renders as a navigational link when given. */
  href?: string;
  /**
   * Extra click side-effect — fires alongside navigation when `href` is
   * set (e.g. closing `NavigationDrawer`), or is the item's only
   * behavior when it's not (e.g. "Sair", which has no route).
   */
  onClick?: () => void;
  active?: boolean;
  /** Icon-only, with the label moved into a `Tooltip` and `aria-label`. */
  collapsed?: boolean;
  /** See `NavigationItemConfig.locked`. */
  locked?: boolean;
}

const transition = `background-color ${duration.fast} ${easing.standard}, color ${duration.fast} ${easing.standard}`;

function itemSx(active: boolean, collapsed: boolean, locked: boolean): SxProps<Theme> {
  return {
    position: 'relative',
    height: navigationTokens.item.height,
    borderRadius: navigationTokens.item.radius,
    paddingInlineStart: collapsed ? 0 : 2.5,
    paddingInlineEnd: collapsed ? 0 : 2,
    justifyContent: collapsed ? 'center' : 'flex-start',
    color: active ? darkColorTokens.text.primary : darkColorTokens.text.secondary,
    opacity: locked ? 0.55 : 1,
    cursor: locked ? 'not-allowed' : 'pointer',
    transition,
    // The ember — the logo's center dot — marks the current section.
    '&::after': {
      content: '""',
      position: 'absolute',
      top: collapsed ? 6 : '50%',
      insetInlineEnd: collapsed ? 10 : 12,
      width: navigationTokens.item.emberSize,
      height: navigationTokens.item.emberSize,
      marginTop: collapsed ? 0 : `calc(${navigationTokens.item.emberSize} / -2)`,
      borderRadius: '50%',
      backgroundColor: hinokami[400],
      opacity: active ? 1 : 0,
      transition: `opacity ${duration.fast} ${easing.standard}`,
    },
    '&:hover': locked
      ? {}
      : {
          backgroundColor: darkColorTokens.background.subtle,
          color: darkColorTokens.text.primary,
        },
    '&.Mui-selected': {
      backgroundColor: darkColorTokens.background.subtle,
      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      '&:hover': { backgroundColor: darkColorTokens.background.subtle },
    },
    '&.Mui-disabled': {
      color: darkColorTokens.text.secondary,
    },
    '&:focus-visible': {
      outline: `2px solid ${darkColorTokens.border.focus}`,
      outlineOffset: '2px',
    },
  };
}

/**
 * A single entry in `Sidebar` or `NavigationDrawer`. Fixed to the dark
 * brand palette (`darkColorTokens`) rather than a theme callback — same
 * reasoning as `AuthVisualPanel`: the sidebar surface doesn't follow
 * the app's light/dark scheme, it's Kokyu's own chrome.
 */
export function NavigationItem({
  icon: Icon,
  label,
  href,
  onClick,
  active = false,
  collapsed = false,
  locked = false,
}: NavigationItemProps) {
  // Collapsed + locked swaps the icon for a padlock — the only cue that
  // fits an 80px-wide rail with no room for a label or badge; the
  // tooltip below carries the "Em breve" text in that case.
  const DisplayIcon = locked && collapsed ? LockOutlinedIcon : Icon;

  const content = (
    <>
      <ListItemIcon
        sx={{
          minWidth: 0,
          marginInlineEnd: collapsed ? 0 : 2.5,
          justifyContent: 'center',
          color: active ? darkColorTokens.text.primary : darkColorTokens.text.muted,
        }}
      >
        <DisplayIcon aria-hidden="true" sx={{ fontSize: navigationTokens.icon.size }} />
      </ListItemIcon>
      {!collapsed && (
        <ListItemText
          primary={label}
          slotProps={{
            primary: { variant: 'body2', noWrap: true, sx: { fontWeight: 500 } },
          }}
          sx={{ minWidth: 0 }}
        />
      )}
      {locked && !collapsed && (
        <>
          <LockOutlinedIcon
            aria-hidden="true"
            sx={{
              fontSize: 14,
              color: darkColorTokens.text.muted,
              flexShrink: 0,
              marginInlineEnd: 1,
            }}
          />
          <Typography
            component="span"
            sx={{ flexShrink: 0, fontSize: '0.75rem', color: darkColorTokens.text.muted }}
          >
            Em breve
          </Typography>
        </>
      )}
    </>
  );

  const sharedProps: Pick<
    ListItemButtonProps,
    'selected' | 'disabled' | 'aria-current' | 'aria-label' | 'sx'
  > = {
    selected: active,
    disabled: locked,
    'aria-current': active ? 'page' : undefined,
    'aria-label': collapsed ? (locked ? `${label} — em breve` : label) : undefined,
    sx: itemSx(active, collapsed, locked),
  };

  // Locked items never navigate and never fire `onClick` — no `href`, no
  // `NextLink`, regardless of what the config says. `onClick` otherwise
  // fires either way: for a link, it's a side-effect alongside navigation
  // (e.g. `NavigationDrawer` closing itself); without `href`, it's the
  // item's only behavior (e.g. "Sair").
  const button = locked ? (
    <ListItemButton type="button" {...sharedProps}>
      {content}
    </ListItemButton>
  ) : href ? (
    <ListItemButton component={NextLink} href={href} onClick={onClick} {...sharedProps}>
      {content}
    </ListItemButton>
  ) : (
    <ListItemButton type="button" onClick={onClick} {...sharedProps}>
      {content}
    </ListItemButton>
  );

  if (!collapsed && !locked) return button;

  return (
    <Tooltip title={locked ? `${label} — em breve` : label} placement="right">
      {/* MUI disables pointer events on a disabled ListItemButton, which
          would otherwise stop the Tooltip from ever seeing hover events —
          the extra span keeps it working. */}
      <span>{button}</span>
    </Tooltip>
  );
}
