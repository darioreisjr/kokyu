import type { HabitSourceAdapter } from '../../types/adapters.types';

export const scheduleHabitAdapter: HabitSourceAdapter = {
  module: 'schedule',
  label: 'Agenda',
  metrics: [
    {
      id: 'schedule.eventAttended',
      module: 'schedule',
      label: 'Compromisso realizado',
      unit: 'times',
      description: 'Evento da agenda concluído.',
    },
  ],
  async getAvailableEvents() {
    return [];
  },
};
