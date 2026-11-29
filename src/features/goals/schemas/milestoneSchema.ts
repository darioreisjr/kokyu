import * as z from '@/lib/validation/zod';

export const milestoneSchema = z.object({
  title: z.string().check(z.minLength(1, 'Informe um título')),
  description: z.optional(z.string()),
  targetDate: z.optional(z.string()),
});

export type MilestoneFormValues = z.infer<typeof milestoneSchema>;

export const milestoneFormDefaultValues: MilestoneFormValues = {
  title: '',
  description: '',
  targetDate: '',
};
