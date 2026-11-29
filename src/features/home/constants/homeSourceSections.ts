import type { HomeSourceType } from '@/shared/home/types';

/** The `/app` section each home source belongs to: its data shows only while that section is unlocked. */
export const HOME_SOURCE_SECTIONS: Record<HomeSourceType, string> = {
  mission: '/app/missoes',
  habit: '/app/habitos',
  training: '/app/treinamento',
  nutrition: '/app/nutricao',
  goal: '/app/metas',
  leisure: '/app/tempo-livre',
  dailyRhythm: '/app/ritmo-diario',
};

export const HOME_SOURCE_TYPES = Object.keys(HOME_SOURCE_SECTIONS) as HomeSourceType[];
