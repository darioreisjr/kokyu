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
  /** Whether the action's section is unlocked: locked ones show disabled, marked "Em breve". */
  isAvailable?: (href: string) => boolean;
}

const ALWAYS_AVAILABLE = () => true;

// Keyed by the `icon` names `homeSnapshotService` gives each action (they
// used to be "...Rounded" here and no chip ever got its icon).
const ICONS: Record<string, ComponentType<{ fontSize?: 'small' }>> = {
  AssignmentOutlined: AssignmentOutlinedIcon,
  AutorenewOutlined: AutorenewOutlinedIcon,
  FitnessCenterOutlined: FitnessCenterOutlinedIcon,
  RestaurantOutlined: RestaurantOutlinedIcon,
  MovieOutlined: MovieOutlinedIcon,
  TrackChangesOutlined: TrackChangesOutlinedIcon,
  EventOutlined: EventOutlinedIcon,
};

/**
 * "Adicionar" — each chip opens the source feature's own creation flow
 * (via `onSelect`/navigation); no logic is duplicated here (see spec's
 * "Não implementar lógica duplicada").
 */
export function HomeQuickActions({
  actions,
  onSelect,
  isAvailable = ALWAYS_AVAILABLE,
}: HomeQuickActionsProps) {
  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" component="h2">
        Adicionar
      </Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
        {actions.map((action) => {
          const Icon = ICONS[action.icon];
          const available = isAvailable(action.href);
          return (
            <Chip
              key={action.id}
              icon={Icon ? <Icon fontSize="small" /> : undefined}
              label={available ? action.label : `${action.label} · Em breve`}
              disabled={!available}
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
