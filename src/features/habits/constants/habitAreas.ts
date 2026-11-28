import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlined';
import type { HabitArea } from '../types/habit.types';

export interface HabitAreaDefinition {
  id: HabitArea;
  label: string;
  description: string;
  icon: ComponentType<SvgIconProps>;
}

export const habitAreaDefinitions: HabitAreaDefinition[] = [
  {
    id: 'routine',
    label: 'Rotina & Produtividade',
    description: 'Organização do dia, blocos de foco e rotinas diárias.',
    icon: TrackChangesOutlinedIcon,
  },
  {
    id: 'work',
    label: 'Trabalho & Foco',
    description: 'Deep work, encerramento do expediente e organização profissional.',
    icon: WorkOutlinedIcon,
  },
  {
    id: 'training',
    label: 'Treinamento & Movimento',
    description: 'Atividade física, mobilidade, passos e exercícios.',
    icon: FitnessCenterOutlinedIcon,
  },
  {
    id: 'nutrition',
    label: 'Nutrição & Hidratação',
    description: 'Consumo de água, preparo de refeições e alimentação consciente.',
    icon: RestaurantOutlinedIcon,
  },
  {
    id: 'habits',
    label: 'Hábitos gerais',
    description: 'Hábitos fundamentais e práticas consistentes.',
    icon: PsychologyOutlinedIcon,
  },
  {
    id: 'leisure',
    label: 'Tempo Livre & Leitura',
    description: 'Leitura de livros, hobbies, descanso e cultura.',
    icon: MenuBookOutlinedIcon,
  },
  {
    id: 'personal',
    label: 'Vida Pessoal & Bem-estar',
    description: 'Autocuidado, sono, journaling e presença.',
    icon: PersonOutlinedIcon,
  },
  {
    id: 'other',
    label: 'Outros',
    description: 'Hábitos gerais e comportamentos diversos.',
    icon: MoreHorizRoundedIcon,
  },
];

export function getHabitAreaDefinition(area: HabitArea): HabitAreaDefinition {
  return (
    habitAreaDefinitions.find((def) => def.id === area) ?? {
      id: 'other',
      label: 'Outros',
      description: 'Geral',
      icon: MoreHorizRoundedIcon,
    }
  );
}

export function getHabitAreaLabel(area: HabitArea): string {
  return getHabitAreaDefinition(area).label;
}
