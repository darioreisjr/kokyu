import * as z from '@/lib/validation/zod';

/**
 * "Guardar para depois" — deliberately minimal, per the spec's own
 * "Não obrigar o usuário a preencher todos os metadados." A type left
 * blank saves as `unsorted` ("Ainda não sei"), organized later.
 */
export const quickCaptureSchema = z.object({
  title: z.string().check(z.minLength(1, 'Informe um título')),
  type: z.optional(z.string()),
  sourceUrl: z.optional(z.string()),
  notes: z.optional(z.string()),
});

export type QuickCaptureFormValues = z.infer<typeof quickCaptureSchema>;

export const quickCaptureDefaultValues: QuickCaptureFormValues = {
  title: '',
  type: '',
  sourceUrl: '',
  notes: '',
};
