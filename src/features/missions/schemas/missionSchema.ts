import * as z from '@/lib/validation/zod';

/**
 * Quick Capture only ever needs `title` — every other field here is optional so the same schema
 * backs both the one-field quick-add flow and the full progressive-disclosure form (spec
 * "CAMPOS MÍNIMOS"/"NÃO MOSTRAR 20 CAMPOS DE UMA VEZ").
 */
export const missionSchema = z.object({
  title: z
    .string()
    .check(z.minLength(1, 'O título da missão é obrigatório'))
    .check(z.maxLength(200, 'Máximo de 200 caracteres')),
  description: z.optional(z.string().check(z.maxLength(2000, 'Máximo de 2000 caracteres'))),
  projectId: z.optional(z.string()),
  sectionId: z.optional(z.string()),
  areaId: z.optional(
    z.enum(['work', 'routine', 'training', 'nutrition', 'habits', 'leisure', 'personal', 'other']),
  ),
  priority: z.optional(z.enum(['none', 'low', 'medium', 'high', 'critical'])),
  importance: z.optional(z.enum(['low', 'high'])),

  availableFrom: z.optional(z.string()),
  plannedDate: z.optional(z.string()),
  deadline: z.optional(z.string()),

  estimatedDuration: z.optional(z.number().check(z.gte(1))),
  preferredDuration: z.optional(z.number().check(z.gte(1))),
  splittable: z.optional(z.boolean()),
  minimumChunkDuration: z.optional(z.number().check(z.gte(1))),
  energyRequirement: z.optional(z.enum(['low', 'medium', 'high'])),

  contextIds: z.optional(z.array(z.string())),
  tagIds: z.optional(z.array(z.string())),
  goalIds: z.optional(z.array(z.string())),

  waitingFor: z.optional(z.string().check(z.maxLength(300))),
  followUpAt: z.optional(z.string()),

  recurrenceFrequency: z.optional(
    z.enum([
      'daily',
      'weekdays',
      'weekly',
      'monthly',
      'yearly',
      'specificWeekdays',
      'customInterval',
    ]),
  ),
  recurrenceIntervalDays: z.optional(z.number().check(z.gte(1))),
  recurrenceWeekdays: z.optional(z.array(z.number().check(z.gte(0)).check(z.lte(6)))),
  recurrenceBasis: z.optional(z.enum(['scheduledDate', 'completionDate'])),
});

export type MissionFormValues = z.infer<typeof missionSchema>;

export const missionFormDefaultValues: MissionFormValues = {
  title: '',
  priority: 'none',
  splittable: false,
  contextIds: [],
  tagIds: [],
  goalIds: [],
};

export const quickMissionCaptureSchema = z.pick(missionSchema, { title: true });
export type QuickMissionCaptureValues = z.infer<typeof quickMissionCaptureSchema>;
