'use client';

import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import CenterFocusStrongOutlinedIcon from '@mui/icons-material/CenterFocusStrongOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ComponentType } from 'react';
import { KokyuButton, KokyuEmber } from '@/design-system/components';
import { themePalette } from '@/design-system/theme/useThemePalette';
import { createScheduleEntryActionProvider } from '@/features/daily-rhythm/adapters/actionProviders';
import { SCHEDULE_SOURCE_METAS } from '@/shared/scheduling/constants/schedulingConstants';
import type { FreeTimeSlot, ScheduleEntry, ScheduleSourceType } from '@/shared/scheduling/types';
import { formatDurationDisplay, timeToMinutes } from '@/shared/scheduling/utils/timeHelpers';
import { HomeSectionCard } from '../HomeSectionCard/HomeSectionCard';

const SOURCE_ICONS: Record<
  ScheduleSourceType,
  ComponentType<{ fontSize?: 'small' | 'inherit' | 'medium' | 'large' }>
> = {
  mission: AssignmentOutlinedIcon,
  habit: AutorenewOutlinedIcon,
  training: FitnessCenterOutlinedIcon,
  nutrition: RestaurantOutlinedIcon,
  leisure: MovieOutlinedIcon,
  goal: TrackChangesOutlinedIcon,
  routine: SelfImprovementOutlinedIcon,
  calendar: EventOutlinedIcon,
  manual: ScheduleOutlinedIcon,
  focus: CenterFocusStrongOutlinedIcon,
  break: CoffeeOutlinedIcon,
  travel: ScheduleOutlinedIcon,
  blockedTime: ScheduleOutlinedIcon,
};

export interface HomeNowCardProps {
  currentEntry: ScheduleEntry | null;
  freeSlot: FreeTimeSlot | null;
  now: Date;
  isLoading?: boolean;
  /** Overrides the primary action's label to "Continuar treino" when a session is already open — see spec's "Continuar treino"/"Iniciar treino". */
  trainingHasActiveSession?: boolean;
  onComplete: (entry: ScheduleEntry) => Promise<void>;
  onStartFocus: (entry: ScheduleEntry) => void;
  onNavigate: (href: string) => void;
  onOpenFreeTime: (slot: FreeTimeSlot) => void;
}

/**
 * "Agora" — the most important section of Respiração. Reuses the exact
 * per-source action mapping `ScheduleEntryCard` uses
 * (`createScheduleEntryActionProvider`) for the primary CTA's label
 * ("Iniciar treino", "Registrar conclusão", "Focar agora", ...) instead
 * of a second copy of that mapping.
 */
export function HomeNowCard({
  currentEntry,
  freeSlot,
  now,
  isLoading = false,
  trainingHasActiveSession = false,
  onComplete,
  onStartFocus,
  onNavigate,
  onOpenFreeTime,
}: HomeNowCardProps) {
  if (isLoading) {
    // Same shape as the "free time" state below (the most common one
    // while nothing is scheduled): each Skeleton sizes itself from an
    // invisible copy of the real content, so the text wraps exactly like
    // the loaded card at any width and the sections below don't jump
    // when the data arrives.
    return (
      <HomeSectionCard>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 3 }}>
          <Skeleton variant="circular" width={8} height={8} />
          <Typography variant="h6" component="span" aria-hidden="true">
            <Skeleton>
              <span>Agora</span>
            </Skeleton>
          </Typography>
        </Stack>
        <Typography variant="body1" component="div" aria-hidden="true">
          <Skeleton variant="rounded" sx={{ maxWidth: 'none' }}>
            <span>Nenhuma atividade planejada agora. Você tem 1h 25min livres.</span>
          </Skeleton>
        </Typography>
        <Skeleton variant="rounded" sx={{ mt: 2 }} aria-hidden="true">
          <KokyuButton size="medium" variant="outlined" tabIndex={-1}>
            Ver o que cabe aqui
          </KokyuButton>
        </Skeleton>
      </HomeSectionCard>
    );
  }

  if (!currentEntry) {
    const minutesFree = freeSlot ? freeSlot.duration : null;

    return (
      <HomeSectionCard>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 3 }}>
          <KokyuEmber size={8} />
          <Typography variant="h6" component="h2">
            Agora
          </Typography>
        </Stack>
        <Typography
          variant="body1"
          sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
        >
          {minutesFree
            ? `Nenhuma atividade planejada agora. Você tem ${formatDurationDisplay(minutesFree)} livres.`
            : 'Nenhuma atividade planejada agora.'}
        </Typography>
        {freeSlot ? (
          <KokyuButton
            size="medium"
            variant="outlined"
            sx={{ mt: 2 }}
            onClick={() => onOpenFreeTime(freeSlot)}
          >
            Ver o que cabe aqui
          </KokyuButton>
        ) : null}
      </HomeSectionCard>
    );
  }

  const meta = SCHEDULE_SOURCE_METAS[currentEntry.sourceType] ?? SCHEDULE_SOURCE_METAS.manual;
  const Icon = SOURCE_ICONS[currentEntry.sourceType] ?? ScheduleOutlinedIcon;

  const actionProvider = createScheduleEntryActionProvider({
    onComplete,
    onStartFocus,
    onNavigate,
  });
  const actions = actionProvider.getActionsForEntry(currentEntry);
  const primaryAction = actions[0];
  const primaryLabel =
    currentEntry.sourceType === 'training' &&
    trainingHasActiveSession &&
    primaryAction?.id === 'start-training'
      ? 'Continuar treino'
      : primaryAction?.label;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const endMinutes = currentEntry.endAt ? timeToMinutes(currentEntry.endAt) : null;
  const remainingMinutes = endMinutes !== null ? Math.max(0, endMinutes - nowMinutes) : null;

  const timeRangeText = currentEntry.startAt
    ? `${currentEntry.startAt}${currentEntry.endAt ? ` - ${currentEntry.endAt}` : ''}`
    : 'Sem horário definido';

  return (
    <HomeSectionCard>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 3 }}>
        <KokyuEmber size={8} />
        <Typography variant="h6" component="h2">
          Agora
        </Typography>
      </Stack>

      <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Box
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 2,
            flexShrink: 0,
            backgroundColor: themePalette(theme).kokyu.background.subtle,
            color: themePalette(theme).kokyu.text.primary,
          })}
        >
          <Icon fontSize="small" />
        </Box>

        <Stack spacing={0.5} sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="caption"
            sx={(theme) => ({ color: themePalette(theme).kokyu.text.secondary })}
          >
            {meta.label}
          </Typography>
          <Typography variant="h3" component="p">
            {currentEntry.title}
          </Typography>
          <Typography
            variant="body2"
            sx={(theme) => ({
              color: themePalette(theme).kokyu.text.secondary,
              fontFamily: 'var(--font-kokyu-mono)',
              fontVariantNumeric: 'tabular-nums',
            })}
          >
            {timeRangeText}
            {remainingMinutes !== null
              ? ` • ${formatDurationDisplay(remainingMinutes)} restantes`
              : ''}
          </Typography>

          {primaryLabel ? (
            <KokyuButton
              size="medium"
              variant="contained"
              sx={{ mt: 3, alignSelf: 'flex-start' }}
              onClick={() => primaryAction!.perform(currentEntry)}
            >
              {primaryLabel}
            </KokyuButton>
          ) : null}
        </Stack>
      </Stack>
    </HomeSectionCard>
  );
}
