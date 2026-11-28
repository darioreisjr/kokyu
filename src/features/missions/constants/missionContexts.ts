import type { MissionContext } from '../types';

/** Seed contexts (spec examples) — stored as regular data in `missionMockDb`, so nothing stops a user from adding more later. */
export const defaultMissionContexts: MissionContext[] = [
  { id: 'context-computer', label: 'Computador', icon: 'ComputerOutlined' },
  { id: 'context-phone', label: 'Celular', icon: 'SmartphoneOutlined' },
  { id: 'context-home', label: 'Casa', icon: 'HomeOutlined' },
  { id: 'context-work', label: 'Trabalho', icon: 'BusinessCenterOutlined' },
  { id: 'context-errands', label: 'Rua', icon: 'DirectionsWalkOutlined' },
  { id: 'context-online', label: 'Internet', icon: 'WifiOutlined' },
  { id: 'context-offline', label: 'Offline', icon: 'WifiOffOutlined' },
];
