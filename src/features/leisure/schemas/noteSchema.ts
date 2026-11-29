import * as z from '@/lib/validation/zod';

const noteTypeValues = ['text', 'checklist', 'link', 'idea'] as const;

export const noteSchema = z.object({
  title: z.optional(z.string()),
  content: z.optional(z.string()),
  type: z.enum(noteTypeValues),
  linkUrl: z.optional(z.string()),
  tags: z.array(z.string()),
});

export type NoteFormValues = z.infer<typeof noteSchema>;

export const noteFormDefaultValues: NoteFormValues = {
  title: '',
  content: '',
  type: 'text',
  linkUrl: '',
  tags: [],
};
