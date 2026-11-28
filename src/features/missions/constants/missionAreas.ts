import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';

import type { MissionArea } from '../types';

export interface MissionAreaDefinition {
  id: MissionArea;
  label: string;
  icon: ComponentType<SvgIconProps>;
}

/** Same area vocabulary as `goalAreaDefinitions`/`HabitAreaIcon` — see `MissionArea`'s doc comment for why it isn't a shared import. */
export const missionAreaDefinitions: MissionAreaDefinition[] = [
  { id: 'work', label: 'Trabalho', icon: AssignmentOutlinedIcon },
  { id: 'routine', label: 'Rotina', icon: CalendarMonthOutlinedIcon },
  { id: 'training', label: 'Treinamento', icon: FitnessCenterOutlinedIcon },
  { id: 'nutrition', label: 'Nutrição', icon: RestaurantOutlinedIcon },
  { id: 'habits', label: 'Hábitos', icon: AutorenewOutlinedIcon },
  { id: 'leisure', label: 'Tempo Livre', icon: MovieOutlinedIcon },
  { id: 'personal', label: 'Pessoal', icon: PersonOutlinedIcon },
  { id: 'other', label: 'Outra', icon: MoreHorizRoundedIcon },
];

export function getMissionAreaDefinition(area: MissionArea): MissionAreaDefinition {
  return (
    missionAreaDefinitions.find((definition) => definition.id === area) ??
    missionAreaDefinitions[missionAreaDefinitions.length - 1]!
  );
}

export function getMissionAreaLabel(area: MissionArea): string {
  return getMissionAreaDefinition(area).label;
}
