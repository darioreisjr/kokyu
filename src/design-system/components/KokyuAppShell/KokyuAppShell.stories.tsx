import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Typography from '@mui/material/Typography';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import type { NavigationItemConfig } from '../NavigationItem/NavigationItem';
import type { AppShellUser } from './AppShellUser';
import { KokyuAppShell } from './KokyuAppShell';

const sampleUser: AppShellUser = { name: 'Dario Reis', initials: 'DR', avatarUrl: null };

const items: NavigationItemConfig[] = [
  { id: 'respiracao', label: 'Respiração', href: '/app', icon: HomeOutlinedIcon },
  { id: 'missoes', label: 'Missões', href: '/app/missoes', icon: AssignmentOutlinedIcon },
  {
    id: 'treinamento',
    label: 'Treinamento',
    href: '/app/treinamento',
    icon: FitnessCenterOutlinedIcon,
  },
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
  title: 'Kokyu Components/KokyuAppShell',
  component: KokyuAppShell,
  tags: ['autodocs'],
  args: {
    items,
    bottomItems,
    onLogout: fn(),
    children: (
      <Typography variant="displaySmall" component="h1">
        Respiração
      </Typography>
    ),
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/app' } },
  },
} satisfies Meta<typeof KokyuAppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop' } },
};

export const Tablet: Story = {
  globals: { viewport: { value: 'tablet' } },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};

export const DesktopWithUser: Story = {
  args: { user: sampleUser },
  globals: { viewport: { value: 'desktop' } },
};

export const MobileWithUser: Story = {
  args: { user: sampleUser },
  globals: { viewport: { value: 'mobile' } },
};
