import * as z from '@/lib/validation/zod';

export const habitLogContextSchema = z.object({
  mood: z.optional(z.enum(['great', 'good', 'neutral', 'difficult', 'bad'])),
  energyLevel: z.optional(z.enum(['high', 'medium', 'low'])),
  difficulty: z.optional(z.enum(['easy', 'moderate', 'hard'])),
  whatHelped: z.optional(z.string().check(z.maxLength(200))),
  whatHindered: z.optional(z.string().check(z.maxLength(200))),
  trigger: z.optional(z.string().check(z.maxLength(200))),
  tags: z.optional(z.array(z.string())),
});

export const habitLogSchema = z.object({
  habitId: z.string().check(z.minLength(1)),
  date: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de data inválido (AAAA-MM-DD)')),
  value: z.number().check(z.gte(0)),
  status: z.enum(['completed', 'partial', 'skipped']),
  note: z.optional(z.string().check(z.maxLength(500))),
  context: z.optional(habitLogContextSchema),
});

export const plannedPauseSchema = z.object({
  startDate: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de início inválida')),
  endDate: z.optional(z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de término inválida'))),
  reason: z.optional(z.string().check(z.maxLength(200))),
});
