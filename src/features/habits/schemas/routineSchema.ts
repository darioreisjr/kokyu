import * as z from '@/lib/validation/zod';

export const routineSchema = z.object({
  name: z
    .string()
    .check(z.minLength(1, 'O nome da rotina é obrigatório'))
    .check(z.maxLength(100, 'Máximo de 100 caracteres')),
  description: z.optional(z.string().check(z.maxLength(300, 'Máximo de 300 caracteres'))),
  timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'anytime']),
  preferredTime: z.optional(z.string()),
  estimatedDurationMinutes: z.optional(z.number().check(z.gte(1))),
  habitIds: z.array(z.string()).check(z.minLength(1, 'A rotina precisa de pelo menos 1 hábito')),
  reminder: z.optional(z.string()),
  colorToken: z.optional(z.string()),
  icon: z.optional(z.string()),
});

export type RoutineFormValues = z.infer<typeof routineSchema>;

export const routineFormDefaultValues: RoutineFormValues = {
  name: '',
  description: '',
  timeOfDay: 'morning',
  habitIds: [],
};
