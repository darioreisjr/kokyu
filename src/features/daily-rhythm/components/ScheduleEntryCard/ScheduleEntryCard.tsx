'use client';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import CenterFocusStrongOutlinedIcon from '@mui/icons-material/CenterFocusStrongOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import DirectionsWalkOutlinedIcon from '@mui/icons-material/DirectionsWalkOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import { themePalette } from '@/design-system/theme/useThemePalette';
import {
  SCHEDULE_SOURCE_METAS,
  SCHEDULE_STATUS_METAS,
} from '@/shared/scheduling/constants/schedulingConstants';
import type { ScheduleEntry, ScheduleSourceType } from '@/shared/scheduling/types';
import { formatDurationDisplay } from '@/shared/scheduling/utils/timeHelpers';
import { createScheduleEntryActionProvider } from '../../adapters/actionProviders';

export interface ScheduleEntryCardProps {
  entry: ScheduleEntry;
  onComplete?: (entry: ScheduleEntry) => Promise<void>;
  onStartFocus?: (entry: ScheduleEntry) => void;
  onReschedule?: (entry: ScheduleEntry) => void;
  onEdit?: (entry: ScheduleEntry) => void;
  onDelete?: (entry: ScheduleEntry) => Promise<void>;
  onNavigate?: (href: string) => void;
  compact?: boolean;
  /** Narrow board column (Semana): title + start time only, no icon or badge. */
  tile?: boolean;
}

const SOURCE_ICONS: Record<
  ScheduleSourceType,
  React.ComponentType<{ fontSize?: 'small' | 'inherit' }>
> = {
  mission: AssignmentOutlinedIcon,
  habit: AutorenewOutlinedIcon,
  training: FitnessCenterOutlinedIcon,
  nutrition: RestaurantOutlinedIcon,
  leisure: MovieOutlinedIcon,
  goal: TrackChangesOutlinedIcon,
  routine: WbSunnyOutlinedIcon,
  calendar: EventOutlinedIcon,
  manual: ScheduleOutlinedIcon,
  focus: CenterFocusStrongOutlinedIcon,
  break: CoffeeOutlinedIcon,
  travel: DirectionsWalkOutlinedIcon,
  blockedTime: BlockOutlinedIcon,
};

export function ScheduleEntryCard({
  entry,
  onComplete,
  onStartFocus,
  onReschedule,
  onEdit,
  onDelete,
  onNavigate,
  compact = false,
  tile = false,
}: ScheduleEntryCardProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const meta = SCHEDULE_SOURCE_METAS[entry.sourceType] ?? SCHEDULE_SOURCE_METAS.manual;
  const statusMeta = SCHEDULE_STATUS_METAS[entry.status] ?? SCHEDULE_STATUS_METAS.planned;
  const IconComponent = SOURCE_ICONS[entry.sourceType] ?? ScheduleOutlinedIcon;

  const actionProvider = createScheduleEntryActionProvider({
    onComplete,
    onStartFocus,
    onReschedule,
    onEdit,
    onDelete,
    onNavigate,
  });

  const actions = actionProvider.getActionsForEntry(entry);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const timeRangeText = entry.startAt
    ? `${entry.startAt}${entry.endAt ? ` - ${entry.endAt}` : ''}`
    : 'Sem horário';

  const ariaLabelText = `${meta.label}: ${entry.title}, ${timeRangeText}, duração ${formatDurationDisplay(entry.duration)}, status ${statusMeta.label}.`;

  const isCompleted = entry.status === 'completed';

  return (
    <Box
      role="article"
      aria-label={ariaLabelText}
      tabIndex={0}
      sx={(theme) => {
        const palette = themePalette(theme);

        return {
          position: 'relative',
          paddingBlock: compact ? 2 : 2.5,
          paddingInline: tile ? 2 : 3,
          borderRadius: 2,
          backgroundColor: isCompleted ? 'transparent' : palette.kokyu.surface.primary,
          border: `1px solid ${palette.kokyu.border.default}`,
          opacity: isCompleted ? 0.7 : 1,
          transition: 'border-color 150ms cubic-bezier(0.22, 1, 0.36, 1)',
          '&:hover': {
            borderColor: palette.kokyu.border.strong,
          },
          '&:focus-visible': {
            outline: `2px solid ${palette.kokyu.border.focus}`,
            outlineOffset: 2,
          },
        };
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={3} sx={{ alignItems: 'center', minWidth: 0, flex: 1 }}>
          {tile ? null : (
            <Box
              sx={(theme) => ({
                color: themePalette(theme).kokyu.text.muted,
                display: 'flex',
                alignItems: 'center',
              })}
            >
              <IconComponent fontSize="small" />
            </Box>
          )}

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="subtitle2"
              noWrap
              sx={{
                fontWeight: 500,
                textDecoration: isCompleted ? 'line-through' : 'none',
              }}
            >
              {entry.title}
            </Typography>

            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.25 }}>
              <Typography
                variant="caption"
                sx={(theme) => ({
                  color: themePalette(theme).kokyu.text.secondary,
                  fontFamily: 'var(--font-kokyu-mono)',
                  fontVariantNumeric: 'tabular-nums',
                })}
              >
                {tile
                  ? (entry.startAt ?? timeRangeText)
                  : `${timeRangeText} · ${formatDurationDisplay(entry.duration)}`}
              </Typography>

              {tile ? null : (
                <Chip label={meta.badgeLabel} size="small" variant="outlined" sx={{ height: 20 }} />
              )}

              {entry.locked && (
                <Box
                  component="span"
                  title="Compromisso fixo"
                  sx={(theme) => ({
                    display: 'inline-flex',
                    color: themePalette(theme).kokyu.text.muted,
                  })}
                >
                  <LockOutlinedIcon sx={{ fontSize: 13 }} />
                </Box>
              )}

              {entry.energyRequirement && (
                <Chip
                  icon={<BoltOutlinedIcon sx={{ fontSize: '10px !important' }} />}
                  label={entry.energyRequirement}
                  size="small"
                  sx={{ height: 16, fontSize: '0.6rem' }}
                />
              )}
            </Stack>
          </Box>
        </Stack>

        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          {entry.status !== 'completed' && onComplete && (
            <IconButton
              size="small"
              aria-label={`Concluir ${entry.title}`}
              onClick={(e) => {
                e.stopPropagation();
                onComplete(entry);
              }}
              sx={(theme) => ({
                color: themePalette(theme).kokyu.text.muted,
                '&:hover': { color: themePalette(theme).kokyu.feedback.success },
              })}
            >
              <CheckCircleOutlinedIcon fontSize="small" />
            </IconButton>
          )}

          <IconButton
            size="small"
            aria-label={`Ações para ${entry.title}`}
            aria-haspopup="true"
            aria-expanded={menuOpen ? 'true' : undefined}
            onClick={handleMenuOpen}
          >
            <MoreVertRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {actions.map((act) => (
          <MenuItem
            key={act.id}
            onClick={async () => {
              handleMenuClose();
              await act.perform(entry);
            }}
          >
            <ListItemText>{act.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}
