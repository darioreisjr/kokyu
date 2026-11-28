'use client';

import KeyboardDoubleArrowLeftRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowLeftRounded';
import KeyboardDoubleArrowRightRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowRightRounded';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { domAnimation, LazyMotion, m } from 'framer-motion';

import { useEffectiveReducedMotion } from '../../providers/MotionPreferenceProvider';
import { navigationTokens } from '../../tokens/component/navigation';
import { sidebarCollapseMotion } from '../../tokens/semantic/motion';
import { sumi } from '../../tokens/primitives/colors';
import { darkColorTokens } from '../../tokens/semantic/colors';
import { KokyuAvatar } from '../KokyuAvatar/KokyuAvatar';
import type { AppShellUser } from '../KokyuAppShell/AppShellUser';
import { KokyuLogo } from '../KokyuLogo/KokyuLogo';
import { isNavigationItemActive } from '../NavigationItem/isNavigationItemActive';
import { NavigationItem, type NavigationItemConfig } from '../NavigationItem/NavigationItem';

export interface SidebarProps {
  items: NavigationItemConfig[];
  bottomItems: NavigationItemConfig[];
  pathname: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onLogout: () => void;
  logoutLabel?: string;
  /** Omitted renders no identity row — e.g. Storybook/tests with no session to show. */
  user?: AppShellUser;
}

/**
 * Desktop/tablet chrome — a fixed dark brand surface (`darkColorTokens`,
 * not a theme callback), same reasoning as `AuthVisualPanel`: this is
 * Kokyu's own navigation shell, not themable content. Hidden below `md`
 * by its parent (`KokyuAppShell`), which switches to `MobileTopBar` +
 * `NavigationDrawer` instead.
 */
export function Sidebar({
  items,
  bottomItems,
  pathname,
  collapsed,
  onToggleCollapse,
  onLogout,
  logoutLabel = 'Sair',
  user,
}: SidebarProps) {
  const shouldReduceMotion = useEffectiveReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <m.aside
        aria-label="Barra lateral"
        initial={false}
        animate={{
          width: collapsed
            ? navigationTokens.sidebar.collapsedWidth
            : navigationTokens.sidebar.width,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : sidebarCollapseMotion.duration,
          ease: sidebarCollapseMotion.ease,
        }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          height: '100dvh',
          position: 'sticky',
          top: 0,
          overflow: 'hidden',
          backgroundColor: sumi[1000],
          color: darkColorTokens.text.primary,
          borderInlineEnd: `1px solid ${darkColorTokens.border.subtle}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: collapsed ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            gap: collapsed ? 8 : 0,
            minHeight: 64,
            padding: collapsed ? '16px 0 8px' : '0 12px 0 24px',
            flexShrink: 0,
          }}
        >
          <KokyuLogo size="md" markOnly={collapsed} />
          <Tooltip
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            placement={collapsed ? 'right' : 'bottom'}
          >
            <IconButton
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              aria-expanded={!collapsed}
              size="small"
              sx={{
                color: darkColorTokens.icon.secondary,
                borderRadius: 2,
                '&:hover': {
                  color: darkColorTokens.icon.primary,
                  backgroundColor: darkColorTokens.background.subtle,
                },
                '&:focus-visible': {
                  outline: `2px solid ${darkColorTokens.border.focus}`,
                  outlineOffset: '2px',
                },
              }}
            >
              {collapsed ? (
                <KeyboardDoubleArrowRightRoundedIcon sx={{ fontSize: 18 }} />
              ) : (
                <KeyboardDoubleArrowLeftRoundedIcon sx={{ fontSize: 18 }} />
              )}
            </IconButton>
          </Tooltip>
        </div>

        <nav
          aria-label="Navegação principal"
          style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}
        >
          <List
            component="div"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: navigationTokens.item.gap,
              paddingInline: 1.5,
              paddingBlock: 1,
            }}
          >
            {items.map((item) => (
              <NavigationItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                href={item.href}
                active={isNavigationItemActive(pathname, item.href)}
                collapsed={collapsed}
                locked={item.locked}
              />
            ))}
          </List>
        </nav>

        <div style={{ flexShrink: 0 }}>
          <Divider sx={{ borderColor: darkColorTokens.border.subtle }} />
          {user ? (
            <>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: collapsed ? '12px 8px' : '12px 20px',
                  minWidth: 0,
                }}
              >
                <Tooltip title={collapsed ? user.name : ''} placement="right">
                  <span>
                    <KokyuAvatar
                      src={user.avatarUrl}
                      alt={user.name}
                      initials={user.initials}
                      size="xs"
                    />
                  </span>
                </Tooltip>
                {!collapsed ? (
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ color: darkColorTokens.text.primary, fontWeight: 500, minWidth: 0 }}
                  >
                    {user.name}
                  </Typography>
                ) : null}
              </Stack>
              <Divider sx={{ borderColor: darkColorTokens.border.subtle }} />
            </>
          ) : null}
          <List
            component="div"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: navigationTokens.item.gap,
              paddingInline: 1.5,
              paddingBlock: 1.5,
            }}
          >
            {bottomItems.map((item) => (
              <NavigationItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                href={item.href}
                active={isNavigationItemActive(pathname, item.href)}
                collapsed={collapsed}
                locked={item.locked}
              />
            ))}
            <NavigationItem
              icon={LogoutOutlinedIcon}
              label={logoutLabel}
              onClick={onLogout}
              collapsed={collapsed}
            />
          </List>
        </div>
      </m.aside>
    </LazyMotion>
  );
}
