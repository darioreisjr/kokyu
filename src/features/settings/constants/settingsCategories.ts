import AccessibilityNewOutlinedIcon from '@mui/icons-material/AccessibilityNewOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import ExtensionOutlinedIcon from '@mui/icons-material/ExtensionOutlined';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import PrivacyTipOutlinedIcon from '@mui/icons-material/PrivacyTipOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';

import type { SettingsCategoryConfig } from '../components/SettingsNavigation/SettingsNavigation';

/**
 * The 14 Configurações categories, in the fixed order the whole feature
 * (`SettingsNavigation`, deep-link `?section=` values, the search
 * index) shares. "Sessões e dispositivos" is its own category rather
 * than a subsection of "Segurança" — keeps both content panels a
 * readable length instead of one long combined screen.
 */
export const settingsCategories: SettingsCategoryConfig[] = [
  { id: 'geral', label: 'Geral', icon: TuneOutlinedIcon },
  { id: 'aparencia', label: 'Aparência', icon: PaletteOutlinedIcon },
  { id: 'navegacao', label: 'Navegação', icon: ViewSidebarOutlinedIcon },
  { id: 'idioma-e-regiao', label: 'Idioma e região', icon: LanguageOutlinedIcon },
  { id: 'rotina', label: 'Rotina', icon: ScheduleOutlinedIcon },
  { id: 'notificacoes', label: 'Notificações', icon: NotificationsOutlinedIcon },
  { id: 'sons-e-feedback', label: 'Sons e feedback', icon: VolumeUpOutlinedIcon },
  { id: 'acessibilidade', label: 'Acessibilidade', icon: AccessibilityNewOutlinedIcon },
  { id: 'privacidade', label: 'Privacidade', icon: PrivacyTipOutlinedIcon },
  { id: 'seguranca', label: 'Segurança', icon: LockOutlinedIcon },
  { id: 'sessoes-e-dispositivos', label: 'Sessões e dispositivos', icon: DevicesOutlinedIcon },
  { id: 'dados', label: 'Dados', icon: StorageOutlinedIcon },
  { id: 'integracoes', label: 'Integrações', icon: ExtensionOutlinedIcon },
  { id: 'conta', label: 'Conta', icon: ManageAccountsOutlinedIcon },
];

export const DEFAULT_SETTINGS_CATEGORY = 'geral';
