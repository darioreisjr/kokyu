import * as z from '@/lib/validation/zod';

export const habitReviewSchema = z.object({
  type: z.enum(['weekly', 'monthly']),
  periodStart: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/)),
  periodEnd: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/)),
  whatWorked: z.optional(z.string().check(z.maxLength(500))),
  whatWasHard: z.optional(z.string().check(z.maxLength(500))),
  changesPlanned: z.optional(z.string().check(z.maxLength(500))),
  notes: z.optional(z.string().check(z.maxLength(500))),
});

export type HabitReviewFormValues = z.infer<typeof habitReviewSchema>;
