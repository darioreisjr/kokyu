import * as z from '@/lib/validation/zod';

export const missionProjectSchema = z.object({
  name: z
    .string()
    .check(z.minLength(1, 'O nome do projeto é obrigatório'))
    .check(z.maxLength(150, 'Máximo de 150 caracteres')),
  description: z.optional(z.string().check(z.maxLength(1000, 'Máximo de 1000 caracteres'))),
  areaId: z.optional(
    z.enum(['work', 'routine', 'training', 'nutrition', 'habits', 'leisure', 'personal', 'other']),
  ),
  startDate: z.optional(z.string()),
  targetDate: z.optional(z.string()),
  colorToken: z.optional(z.string()),
  icon: z.optional(z.string()),
  goalIds: z.optional(z.array(z.string())),
  tags: z.optional(z.array(z.string())),
});

export type MissionProjectFormValues = z.infer<typeof missionProjectSchema>;

export const missionProjectFormDefaultValues: MissionProjectFormValues = {
  name: '',
  goalIds: [],
  tags: [],
};
