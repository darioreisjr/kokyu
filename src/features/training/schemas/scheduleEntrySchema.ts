import * as z from '@/lib/validation/zod';

export const scheduleEntryFormSchema = z.object({
  routineId: z.string().check(z.minLength(1, 'Selecione uma rotina')),
  date: z.date(),
  time: z.string(),
  estimatedDurationMinutes: z.optional(z.number().check(z.gte(0))),
  recurrence: z.enum(['once', 'weekly']),
  reminder: z.boolean(),
});

export type ScheduleEntryFormValues = z.infer<typeof scheduleEntryFormSchema>;

export const scheduleEntryFormDefaultValues: ScheduleEntryFormValues = {
  routineId: '',
  date: new Date(),
  time: '',
  recurrence: 'once',
  reminder: false,
};
