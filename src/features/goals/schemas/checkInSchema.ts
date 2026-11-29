import * as z from '@/lib/validation/zod';

const perceivedStatusValues = ['onTrack', 'attention', 'atRisk'] as const;

/** Backs both the quick and the full check-in — every field beyond `perceivedStatus` is optional, never a mandatory gate. */
export const checkInSchema = z.object({
  perceivedStatus: z.enum(perceivedStatusValues, { message: 'Selecione como está a meta' }),
  confidence: z.optional(z.number().check(z.gte(1)).check(z.lte(5))),
  whatMovedForward: z.optional(z.string()),
  whatIsBlocking: z.optional(z.string()),
  nextStep: z.optional(z.string()),
  note: z.optional(z.string()),
});

export type CheckInFormValues = z.infer<typeof checkInSchema>;

export const checkInFormDefaultValues: CheckInFormValues = {
  perceivedStatus: 'onTrack',
  whatMovedForward: '',
  whatIsBlocking: '',
  nextStep: '',
  note: '',
};
