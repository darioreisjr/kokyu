import * as z from '@/lib/validation/zod';

export const habitSchema = z.object({
  name: z
    .string()
    .check(z.minLength(1, 'O nome do hábito é obrigatório'))
    .check(z.maxLength(100, 'Máximo de 100 caracteres')),
  description: z.optional(z.string().check(z.maxLength(300, 'Máximo de 300 caracteres'))),
  area: z.enum([
    'routine',
    'work',
    'training',
    'nutrition',
    'habits',
    'leisure',
    'personal',
    'other',
  ]),
  direction: z.enum(['build', 'reduce', 'observe']),
  trackingType: z.enum(['binary', 'count', 'quantity', 'duration', 'limit', 'automatic']),

  // Target values
  targetValue: z.optional(z.number().check(z.gte(0))),
  targetMinutes: z.optional(z.number().check(z.gte(1))),
  minimumMinutes: z.optional(z.number().check(z.gte(1))),
  maxLimit: z.optional(z.number().check(z.gte(0))),
  unit: z.optional(
    z.enum([
      'pages',
      'times',
      'cups',
      'minutes',
      'hours',
      'km',
      'units',
      'words',
      'lessons',
      'custom',
    ]),
  ),
  customUnitLabel: z.optional(z.string().check(z.maxLength(30))),
  allowOverachievement: z.optional(z.boolean()),
  limitPeriod: z.optional(z.enum(['day', 'week', 'month'])),

  // Schedule
  frequencyType: z.enum([
    'daily',
    'specificDays',
    'flexibleWeekly',
    'flexibleMonthly',
    'interval',
    'weekdays',
    'weekends',
    'custom',
  ]),
  weekdays: z.optional(z.array(z.number().check(z.gte(0)).check(z.lte(6)))),
  timesPerPeriod: z.optional(z.number().check(z.gte(1))),
  intervalDays: z.optional(z.number().check(z.gte(1))),
  startDate: z.string().check(z.minLength(1, 'Data de início é obrigatória')),
  endDate: z.optional(z.string()),
  effectiveFrom: z.optional(z.string()),

  // Time & Details
  timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'anytime', 'specific']),
  preferredTime: z.optional(z.string()),
  priority: z.optional(z.enum(['low', 'medium', 'high', 'focus'])),
  icon: z.optional(z.string()),
  tags: z.optional(z.array(z.string())),

  // Motivations and Stacking
  motivation: z.optional(z.string().check(z.maxLength(500))),
  cue: z.optional(z.string().check(z.maxLength(200))),
  triggerHabitId: z.optional(z.string()),
  reward: z.optional(z.string().check(z.maxLength(200))),

  // Integrations
  source: z.enum([
    'manual',
    'training',
    'nutrition',
    'leisure',
    'missions',
    'schedule',
    'external',
  ]),
  sourceMetricId: z.optional(z.string()),
  goalIds: z.optional(z.array(z.string())),
  routineIds: z.optional(z.array(z.string())),

  // Reminders
  reminderEnabled: z.optional(z.boolean()),
  reminderTime: z.optional(z.string()),
});

export type HabitFormValues = z.infer<typeof habitSchema>;

export const habitFormDefaultValues: HabitFormValues = {
  name: '',
  description: '',
  area: 'routine',
  direction: 'build',
  trackingType: 'binary',
  frequencyType: 'daily',
  timeOfDay: 'anytime',
  startDate: new Date().toISOString().split('T')[0]!,
  source: 'manual',
  tags: [],
  goalIds: [],
  routineIds: [],
};
