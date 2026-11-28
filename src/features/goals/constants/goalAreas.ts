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

import type { GoalArea } from '../types';

export interface GoalAreaDefinition {
  id: GoalArea;
  label: string;
  description: string;
  icon: ComponentType<SvgIconProps>;
}

/**
 * The single source of truth for area label/icon/description — icons are reused from
 * `features/navigation/config/navigationItems.ts` wherever a Kokyu module already owns that
 * concept, per the spec's own "reutilizar os ícones já utilizados no menu principal".
 */
export const goalAreaDefinitions: GoalAreaDefinition[] = [
  {
    id: 'work',
    label: 'Trabalho',
    description: 'Carreira, projetos e Missões.',
    icon: AssignmentOutlinedIcon,
  },
  {
    id: 'routine',
    label: 'Rotina',
    description: 'Organização do dia a dia e Ritmo Diário.',
    icon: CalendarMonthOutlinedIcon,
  },
  {
    id: 'training',
    label: 'Treinamento',
    description: 'Condicionamento físico e treinos.',
    icon: FitnessCenterOutlinedIcon,
  },
  {
    id: 'nutrition',
    label: 'Nutrição',
    description: 'Alimentação e planejamento de refeições.',
    icon: RestaurantOutlinedIcon,
  },
  {
    id: 'habits',
    label: 'Hábitos',
    description: 'Repetição e consistência.',
    icon: AutorenewOutlinedIcon,
  },
  {
    id: 'leisure',
    label: 'Tempo Livre',
    description: 'O que você quer aproveitar, assistir ou jogar.',
    icon: MovieOutlinedIcon,
  },
  {
    id: 'personal',
    label: 'Pessoal',
    description: 'Desenvolvimento pessoal e bem-estar.',
    icon: PersonOutlinedIcon,
  },
  {
    id: 'other',
    label: 'Outra',
    description: 'Não se encaixa nas áreas acima.',
    icon: MoreHorizRoundedIcon,
  },
];

export function getGoalAreaDefinition(area: GoalArea): GoalAreaDefinition {
  return (
    goalAreaDefinitions.find((definition) => definition.id === area) ??
    goalAreaDefinitions[goalAreaDefinitions.length - 1]!
  );
}

export function getGoalAreaLabel(area: GoalArea): string {
  return getGoalAreaDefinition(area).label;
}
