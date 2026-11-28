import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TrackChangesOutlinedIcon from '@mui/icons-material/TrackChangesOutlined';

import type { NavigationItemConfig } from '@/design-system/components';

/**
 * The single source of truth for every authenticated route: `Sidebar`,
 * `NavigationDrawer` and `KokyuAppShell` (for the mobile top bar title
 * and active-item detection) all read from these two arrays instead of
 * each hardcoding its own copy of the menu.
 */
export const navigationItems: NavigationItemConfig[] = [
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
  { id: 'nutricao', label: 'Nutrição', href: '/app/nutricao', icon: RestaurantOutlinedIcon },
  { id: 'habitos', label: 'Hábitos', href: '/app/habitos', icon: AutorenewOutlinedIcon },
  { id: 'metas', label: 'Metas', href: '/app/metas', icon: TrackChangesOutlinedIcon },
  { id: 'tempo-livre', label: 'Tempo Livre', href: '/app/tempo-livre', icon: MovieOutlinedIcon },
];

/** The lower section — "Sair" isn't here since it has no route (see `Sidebar`/`NavigationDrawer`). */
export const bottomNavigationItems: NavigationItemConfig[] = [
  { id: 'perfil', label: 'Perfil', href: '/app/perfil', icon: PersonOutlinedIcon },
  {
    id: 'configuracoes',
    label: 'Configurações',
    href: '/app/configuracoes',
    icon: SettingsOutlinedIcon,
  },
];
