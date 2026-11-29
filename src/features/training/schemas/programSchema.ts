import * as z from '@/lib/validation/zod';

const programWeekFormSchema = z.object({
  id: z.string(),
  order: z.number(),
  isDeload: z.boolean(),
  /** Index = weekday (0 Sunday .. 6 Saturday); `null` = no routine scheduled that day. Mapped to/from `ScheduledRoutineSlot[]` by `utils/programFormMapper.ts`. */
  weekdayRoutineIds: z.array(z.nullable(z.string())).check(z.length(7)),
});

const trainingBlockFormSchema = z.object({
  id: z.string(),
  name: z.string().check(z.minLength(1, 'Informe um nome para o bloco')),
  order: z.number(),
  type: z.enum(['base', 'accumulation', 'intensification', 'peak', 'deload', 'custom']),
  weeks: z.array(programWeekFormSchema).check(z.minLength(1, 'Adicione ao menos uma semana')),
});

export const programFormSchema = z.object({
  name: z.string().check(z.minLength(1, 'Informe um nome')),
  description: z.optional(z.string()),
  goal: z.optional(
    z.enum(['strength', 'hypertrophy', 'conditioning', 'muscularEndurance', 'general', 'custom']),
  ),
  experienceLevel: z.optional(z.enum(['beginner', 'intermediate', 'advanced'])),
  durationWeeks: z.number().check(z.gte(1, 'Informe a duração em semanas')),
  daysPerWeek: z.optional(z.number().check(z.gte(1)).check(z.lte(7))),
  blocks: z.array(trainingBlockFormSchema).check(z.minLength(1, 'Adicione ao menos um bloco')),
});

export type ProgramWeekFormValues = z.infer<typeof programWeekFormSchema>;
export type TrainingBlockFormValues = z.infer<typeof trainingBlockFormSchema>;
export type ProgramFormValues = z.infer<typeof programFormSchema>;

export const programFormDefaultValues: ProgramFormValues = {
  name: '',
  description: '',
  durationWeeks: 4,
  blocks: [],
};
