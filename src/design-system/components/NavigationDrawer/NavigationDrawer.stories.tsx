import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';

import type { AppShellUser } from '../KokyuAppShell/AppShellUser';
import type { NavigationItemConfig } from '../NavigationItem/NavigationItem';
import { NavigationDrawer } from './NavigationDrawer';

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
];

const meta = {
  title: 'Kokyu Components/MobileNavigation',
  component: NavigationDrawer,
  tags: ['autodocs'],
  args: {
    items,
    bottomItems,
    pathname: '/app',
    open: false,
    onClose: fn(),
    onLogout: fn(),
  },
  globals: { viewport: { value: 'mobile' } },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof NavigationDrawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  args: { open: true },
};

export const OpenWithUser: Story = {
  args: { open: true, user: sampleUser },
};
