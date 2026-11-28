import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ComponentType } from 'react';
import type { HomeQuickAction } from '@/shared/home/types';

export interface HomeQuickActionsProps {
  actions: HomeQuickAction[];
  onSelect: (action: HomeQuickAction) => void;
}

const ICONS: Record<string, ComponentType<{ fontSize?: 'small' }>> = {
  AssignmentRounded: AssignmentOutlinedIcon,
  AutorenewRounded: AutorenewOutlinedIcon,
  FitnessCenterRounded: FitnessCenterOutlinedIcon,
  RestaurantRounded: RestaurantOutlinedIcon,
  MovieRounded: MovieOutlinedIcon,
  TrackChangesRounded: TrackChangesOutlinedIcon,
  EventRounded: EventOutlinedIcon,
};

/**
 * "Adicionar" — each chip opens the source feature's own creation flow
 * (via `onSelect`/navigation); no logic is duplicated here (see spec's
 * "Não implementar lógica duplicada").
 */
export function HomeQuickActions({ actions, onSelect }: HomeQuickActionsProps) {
  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" component="h2">
        Adicionar
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
        {actions.map((action) => {
          const Icon = ICONS[action.icon];
          return (
            <Chip
              key={action.id}
              icon={Icon ? <Icon fontSize="small" /> : undefined}
              label={action.label}
              onClick={() => onSelect(action)}
              variant="outlined"
              size="medium"
              clickable
            />
          );
        })}
      </Stack>
    </Stack>
  );
}
