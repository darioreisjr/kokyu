import { HabitFormPage } from '@/features/habits/components/HabitFormPage/HabitFormPage';

export const metadata = {
  title: 'Novo hábito | Kokyu',
  description: 'Crie um novo hábito no Kokyu com agendamento flexível e metas.',
};

export default function NovoHabitoPage() {
  return <HabitFormPage />;
}
