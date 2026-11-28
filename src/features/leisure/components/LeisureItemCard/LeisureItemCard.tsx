'use client';

import StarOutlinedIcon from '@mui/icons-material/StarOutlined';
import TheaterComedyOutlinedIcon from '@mui/icons-material/TheaterComedyOutlined';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

import { themePalette } from '@/design-system/theme/useThemePalette';
import { cardTokens } from '@/design-system/tokens/component';

import { getLeisureItemTypeLabel } from '../../constants/leisureItemTypes';
import { leisureRoutes } from '../../constants/leisureRoutes';
import type { LeisureItem } from '../../types/leisureItem.types';
import { formatDuration } from '../../utils/durationFormat';
import { getEffectiveDuration } from '../../utils/suggestionEngine';
import { getLeisureItemProgress } from '../../utils/progress';
import { StatusChip } from '../StatusChip/StatusChip';

export interface LeisureItemCardProps {
  item: LeisureItem;
  /** Compact grid card (default) vs a wider row for list view. */
  layout?: 'grid' | 'list';
}

/** One card shape shared by Biblioteca/Lugares/Hobbies — capa, título, tipo, status, progresso, duração, favorito; never all at once, only what the item actually has. */
export function LeisureItemCard({ item, layout = 'grid' }: LeisureItemCardProps) {
  const progress = getLeisureItemProgress(item);
  const duration = getEffectiveDuration(item);

  return (
    <Box
      component={NextLink}
      href={leisureRoutes.item(item.id)}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: layout === 'grid' ? 'column' : 'row',
        gap: layout === 'grid' ? 1.5 : 2,
        borderRadius: cardTokens.radius,
        border: `1px solid ${themePalette(theme).kokyu.border.subtle}`,
        backgroundColor: themePalette(theme).kokyu.surface.primary,
        padding: 2,
        textDecoration: 'none',
        color: 'inherit',
        minWidth: 0,
        // In a grid, fill the cell (Biblioteca) or the space above the
        // action buttons (Hobbies, Lugares) so every card is the same height.
        ...(layout === 'grid' ? { height: '100%', flex: '1 1 auto' } : {}),
      })}
    >
      <Box
        sx={(theme) => ({
          aspectRatio: layout === 'grid' ? '3 / 4' : undefined,
          width: layout === 'list' ? 64 : undefined,
          height: layout === 'list' ? 64 : undefined,
          flexShrink: 0,
          borderRadius: 1,
          backgroundColor: themePalette(theme).kokyu.background.subtle,
          backgroundImage: item.coverImage ? `url(${item.coverImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: layout === 'grid' && !item.coverImage ? 'flex-start' : 'center',
          justifyContent: layout === 'grid' && !item.coverImage ? 'space-between' : 'center',
          padding: layout === 'grid' && !item.coverImage ? 3 : 0,
          border: item.coverImage ? 'none' : `1px solid ${themePalette(theme).kokyu.border.subtle}`,
        })}
      >
        {!item.coverImage ? (
          <>
            <TheaterComedyOutlinedIcon
              aria-hidden="true"
              sx={(theme) => ({
                fontSize: layout === 'grid' ? 18 : 24,
                color: themePalette(theme).kokyu.text.muted,
              })}
            />
            {layout === 'grid' ? (
              // A typographic cover: the title set like a book jacket, so a
              // missing image still reads as a designed object, not a hole.
              <Box
                aria-hidden="true"
                data-title={item.title}
                sx={(theme) => ({
                  fontFamily: 'var(--font-kokyu-display)',
                  fontWeight: 500,
                  fontSize: '1.125rem',
                  lineHeight: 1.15,
                  letterSpacing: '-0.01em',
                  color: themePalette(theme).kokyu.text.secondary,
                  display: '-webkit-box',
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  '&::after': { content: 'attr(data-title)' },
                })}
              />
            ) : null}
          </>
        ) : null}
      </Box>

      <Stack spacing={0.75} sx={{ minWidth: 0, flex: 1 }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography variant="labelLarge" component="p" noWrap>
            {item.title}
          </Typography>
          {item.favorite ? (
            <StarOutlinedIcon
              aria-label="Favorito"
              fontSize="small"
              sx={(theme) => ({ color: themePalette(theme).kokyu.feedback.warning })}
            />
          ) : null}
        </Stack>
        <Typography
          variant="body2"
          sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
        >
          {getLeisureItemTypeLabel(item.type)}
          {duration ? ` · ${formatDuration(duration)}` : ''}
        </Typography>
        <StatusChip type={item.type} status={item.status} />
        {progress ? (
          <Stack spacing={0.25}>
            <LinearProgress
              variant="determinate"
              value={progress.percent}
              sx={(theme) => ({
                borderRadius: 999,
                backgroundColor: themePalette(theme).kokyu.background.subtle,
              })}
            />
            <Typography
              variant="labelSmall"
              sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
            >
              {progress.current} / {progress.total} ({progress.percent}%)
            </Typography>
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
}
