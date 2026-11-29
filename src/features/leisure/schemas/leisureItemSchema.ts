import * as z from '@/lib/validation/zod';

import { optionalHttpLinkSchema } from '@/shared/links/httpLink';

const leisureItemTypeValues = [
  'movie',
  'tvShow',
  'book',
  'audiobook',
  'game',
  'podcast',
  'music',
  'video',
  'article',
  'website',
  'place',
  'event',
  'activity',
  'hobby',
  'custom',
] as const;

const durationTypeValues = ['fixed', 'flexible', 'unknown'] as const;
const priorityValues = ['low', 'medium', 'high'] as const;

/**
 * One flat schema for every type, rather than a Zod discriminated
 * union per type — `LeisureItemForm` only renders the fields relevant
 * to the chosen `type`, and only those are ever read back out at
 * submit time. Keeps the form itself simple while the stored
 * `LeisureItem` stays a proper discriminated union (built by the page
 * component, not by this schema).
 */
export const leisureItemSchema = z.object({
  title: z.string().check(z.minLength(1, 'Informe um título')),
  type: z.enum(leisureItemTypeValues, { message: 'Selecione um tipo' }),
  description: z.optional(z.string()),
  status: z.string().check(z.minLength(1, 'Selecione um status')),
  tags: z.array(z.string()),
  priority: z.optional(z.enum(priorityValues)),
  durationType: z.enum(durationTypeValues),
  estimatedDuration: z.optional(z.number().check(z.gte(0))),
  minimumUsefulDuration: z.optional(z.number().check(z.gte(0))),
  coverImage: z.optional(optionalHttpLinkSchema),
  sourceUrl: z.optional(optionalHttpLinkSchema),
  recommendedBy: z.optional(z.string()),
  // Type-specific, all optional — only the ones for the chosen `type` are shown/used.
  author: z.optional(z.string()),
  pages: z.optional(z.number().check(z.gte(0))),
  platform: z.optional(z.string()),
  category: z.optional(z.string()),
  address: z.optional(z.string()),
  city: z.optional(z.string()),
});

export type LeisureItemFormValues = z.infer<typeof leisureItemSchema>;

export const leisureItemFormDefaultValues: LeisureItemFormValues = {
  title: '',
  type: 'movie',
  description: '',
  status: 'backlog',
  tags: [],
  durationType: 'unknown',
  coverImage: '',
  sourceUrl: '',
  recommendedBy: '',
  author: '',
  platform: '',
  category: '',
  address: '',
  city: '',
};
