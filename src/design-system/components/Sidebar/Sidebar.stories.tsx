import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import type { AppShellUser } from '../KokyuAppShell/AppShellUser';
import type { NavigationItemConfig } from '../NavigationItem/NavigationItem';
import { Sidebar } from './Sidebar';

const sampleUser: AppShellUser = { name: 'Dario Reis', initials: 'DR', avatarUrl: null };

const items: NavigationItemConfig[] = [
  { id: 'respiracao', label: 'Respiração', href: '/app', icon: HomeOutlinedIcon },
  { id: 'missoes', label: 'Missões', href: '/app/missoes', icon: AssignmentOutlinedIcon },
  {
    id: 'ritmo-diario',
    label: 'Ritmo Diário',
    href: '/app/ritmo-diario',
    icon: CalendarMonthOutlinedIcon,
  },
  {
    id: 'treinamento',
    label: 'Treinamento',
    href: '/app/treinamento',
    icon: FitnessCenterOutlinedIcon,
  },
  { id: 'habitos', label: 'Hábitos', href: '/app/habitos', icon: AutorenewOutlinedIcon },
];

const bottomItems: NavigationItemConfig[] = [
  { id: 'perfil', label: 'Perfil', href: '/app/perfil', icon: PersonOutlinedIcon },
  {
    id: 'configuracoes',
    label: 'Configurações',
    href: '/app/configuracoes',
    icon: SettingsOutlinedIcon,
  },
];

const meta = {
  title: 'Kokyu Components/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  args: {
    items,
    bottomItems,
    pathname: '/app/treinamento',
    collapsed: false,
    onToggleCollapse: fn(),
    onLogout: fn(),
  },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};

export const Collapsed: Story = {
  args: { collapsed: true },
};

export const WithUser: Story = {
  args: { user: sampleUser },
};

export const CollapsedWithUser: Story = {
  args: { collapsed: true, user: sampleUser },
};
