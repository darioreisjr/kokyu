import * as z from '@/lib/validation/zod';

const setPrescriptionFormSchema = z.object({
  id: z.string(),
  order: z.number(),
  setType: z.enum(['warmup', 'working', 'drop', 'backoff', 'amrap', 'failure', 'timed']),
  targetReps: z.optional(z.number().check(z.gte(0))),
  targetRepsMax: z.optional(z.number().check(z.gte(0))),
  targetLoadKg: z.optional(z.number().check(z.gte(0))),
  targetDurationSeconds: z.optional(z.number().check(z.gte(0))),
  restSeconds: z.number().check(z.gte(0)),
  targetRpe: z.optional(z.number().check(z.gte(1)).check(z.lte(10))),
  targetRir: z.optional(z.number().check(z.gte(0)).check(z.lte(10))),
  tempo: z.optional(z.string()),
  notes: z.optional(z.string()),
});

/**
 * Flattens `ProgressionConfig`'s discriminated union into optional sibling fields — much easier
 * for `react-hook-form` to manage than a nested union per row. `utils/routineFormMapper.ts` is the
 * only place that folds this back into the real `ProgressionConfig` shape.
 */
const routineExerciseFormSchema = z.object({
  id: z.string(),
  exerciseId: z.string().check(z.minLength(1, 'Selecione um exercício')),
  order: z.number(),
  sets: z.array(setPrescriptionFormSchema).check(z.minLength(1, 'Adicione ao menos uma série')),
  groupId: z.optional(z.string()),
  progressionStrategy: z.enum(['manual', 'linear', 'doubleProgression', 'percentOfTrainingMax']),
  incrementKg: z.optional(z.number().check(z.gte(0))),
  incrementAfterSuccesses: z.optional(z.number().check(z.gte(1))),
  repRangeMin: z.optional(z.number().check(z.gte(1))),
  repRangeMax: z.optional(z.number().check(z.gte(1))),
  trainingMaxKg: z.optional(z.number().check(z.gte(0))),
  percentOfMax: z.optional(z.number().check(z.gte(1)).check(z.lte(100))),
  notes: z.optional(z.string()),
});

export const routineFormSchema = z.object({
  name: z.string().check(z.minLength(1, 'Informe um nome')),
  description: z.optional(z.string()),
  goal: z.optional(
    z.enum(['strength', 'hypertrophy', 'conditioning', 'muscularEndurance', 'general', 'custom']),
  ),
  estimatedDurationMinutes: z.optional(z.number().check(z.gte(0))),
  locationId: z.optional(z.string()),
  exercises: z
    .array(routineExerciseFormSchema)
    .check(z.minLength(1, 'Adicione ao menos um exercício')),
});

export type RoutineExerciseFormValues = z.infer<typeof routineExerciseFormSchema>;
export type SetPrescriptionFormValues = z.infer<typeof setPrescriptionFormSchema>;
export type RoutineFormValues = z.infer<typeof routineFormSchema>;

export const routineFormDefaultValues: RoutineFormValues = {
  name: '',
  description: '',
  exercises: [],
};
