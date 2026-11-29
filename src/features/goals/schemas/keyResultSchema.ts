import * as z from '@/lib/validation/zod';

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

export const keyResultSchema = z.object({
  title: z.string().check(z.minLength(1, 'Informe um título')),
  type: z.enum(['numeric', 'binary']),
  baseline: z.number(),
  current: z.number(),
  target: z.number(),
  unit: z.enum(goalUnitValues),
  weight: z.optional(z.number().check(z.gte(0)).check(z.lte(100))),
});

export type KeyResultFormValues = z.infer<typeof keyResultSchema>;

export const keyResultFormDefaultValues: KeyResultFormValues = {
  title: '',
  type: 'numeric',
  baseline: 0,
  current: 0,
  target: 0,
  unit: 'units',
};
