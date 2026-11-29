import * as z from '@/lib/validation/zod';

const goalAreaValues = [
  'work',
  'routine',
  'training',
  'nutrition',
  'habits',
  'leisure',
  'personal',
  'other',
] as const;
const goalTypeValues = [
  'numeric',
  'binary',
  'milestone',
  'consistency',
  'average',
  'keyResult',
] as const;
const goalPriorityValues = ['low', 'medium', 'high', 'focus'] as const;
const goalDirectionValues = ['increase', 'decrease'] as const;
const goalUnitValues = [
  'times',
  'books',
  'workouts',
  'hours',
  'minutes',
  'days',
  'pages',
  'recipes',
  'missions',
  'percentage',
  'km',
  'units',
] as const;
const progressModeValues = ['manual', 'automatic'] as const;
const checkInFrequencyValues = ['none', 'weekly', 'biweekly', 'monthly', 'custom'] as const;
const numericLikeTypes = ['numeric', 'consistency', 'average'];

/**
 * One flat schema for every `GoalType`, same reasoning as `leisureItemSchema` — `GoalFormPage`
 * only renders/reads the measurement fields relevant to the chosen type; the stored `Goal` builds
 * its proper `GoalMeasurement` discriminated union at submit time, not this schema.
 */
export const goalSchema = z
  .object({
    title: z.string().check(z.minLength(1, 'Informe um título')),
    description: z.optional(z.string()),
    area: z.enum(goalAreaValues, { message: 'Selecione uma área' }),
    type: z.enum(goalTypeValues, { message: 'Selecione como medir' }),
    priority: z.enum(goalPriorityValues),
    // Measurement — only some are read back, depending on `type`.
    direction: z.optional(z.enum(goalDirectionValues)),
    unit: z.optional(z.enum(goalUnitValues)),
    baseline: z.optional(z.number()),
    currentValue: z.optional(z.number()),
    targetValue: z.optional(z.number()),
    periodDays: z.optional(z.number().check(z.gte(1))),
    allowOverachievement: z.optional(z.boolean()),
    startDate: z.string().check(z.minLength(1, 'Informe a data inicial')),
    targetDate: z.optional(z.string()),
    progressMode: z.enum(progressModeValues),
    sourceModule: z.optional(z.string()),
    sourceMetricId: z.optional(z.string()),
    tags: z.array(z.string()),
    motivation: z.optional(z.string()),
    successCriteria: z.optional(z.string()),
    checkInFrequency: z.enum(checkInFrequencyValues),
  })
  .check(
    z.refine(
      (data) =>
        data.progressMode !== 'automatic' || Boolean(data.sourceModule && data.sourceMetricId),
      {
        message: 'Selecione uma fonte automática',
        path: ['sourceMetricId'],
      },
    ),
  )
  .check(
    z.refine(
      (data) => !numericLikeTypes.includes(data.type) || typeof data.targetValue === 'number',
      {
        message: 'Informe um alvo',
        path: ['targetValue'],
      },
    ),
  );

export type GoalFormValues = z.infer<typeof goalSchema>;

export const goalFormDefaultValues: GoalFormValues = {
  title: '',
  description: '',
  area: 'personal',
  type: 'numeric',
  priority: 'medium',
  direction: 'increase',
  unit: 'units',
  baseline: 0,
  currentValue: 0,
  targetValue: undefined,
  allowOverachievement: false,
  startDate: '',
  targetDate: '',
  progressMode: 'manual',
  sourceModule: '',
  sourceMetricId: '',
  tags: [],
  motivation: '',
  successCriteria: '',
  checkInFrequency: 'none',
};
