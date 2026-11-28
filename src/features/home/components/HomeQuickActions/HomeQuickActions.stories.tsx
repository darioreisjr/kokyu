import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { HomeQuickAction } from '@/shared/home/types';
import { HomeQuickActions } from './HomeQuickActions';

const actions: HomeQuickAction[] = [
  { id: 'new-mission', label: 'Nova missão', icon: 'AssignmentOutlined', href: '/app/missoes' },
  { id: 'log-habit', label: 'Registrar hábito', icon: 'AutorenewOutlined', href: '/app/habitos' },
  {
    id: 'plan-training',
    label: 'Planejar treino',
    icon: 'FitnessCenterOutlined',
    href: '/app/treinamento',
  },
  {
    id: 'add-meal',
    label: 'Adicionar refeição',
    icon: 'RestaurantOutlined',
    href: '/app/nutricao',
  },
  {
    id: 'save-for-later',
    label: 'Guardar para depois',
    icon: 'MovieOutlined',
    href: '/app/tempo-livre',
  },
  { id: 'new-goal', label: 'Nova meta', icon: 'TrackChangesOutlined', href: '/app/metas' },
  { id: 'new-entry', label: 'Novo compromisso', icon: 'EventOutlined', href: '/app/ritmo-diario' },
];

const meta = {
  title: 'Home/HomeQuickActions',
  component: HomeQuickActions,
  args: { actions, onSelect: () => {} },
} satisfies Meta<typeof HomeQuickActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
