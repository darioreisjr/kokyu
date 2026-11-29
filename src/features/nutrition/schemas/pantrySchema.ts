import * as z from '@/lib/validation/zod';

export const pantryItemSchema = z.object({
  ingredientId: z.string().check(z.minLength(1, 'Selecione um ingrediente')),
  quantity: z.coerce.number().check(z.gte(0, 'Informe uma quantidade válida')),
  unit: z.string().check(z.minLength(1, 'Selecione uma unidade')),
  storageLocationId: z.string().check(z.minLength(1, 'Selecione um local')),
  purchaseDate: z.optional(z.string()),
  expirationDate: z.optional(z.string()),
  minimumStock: z.optional(z.coerce.number().check(z.gte(0))),
  notes: z.optional(z.string()),
});

export type PantryItemFormValues = z.infer<typeof pantryItemSchema>;

export const pantryItemFormDefaultValues: PantryItemFormValues = {
  ingredientId: '',
  quantity: 1,
  unit: 'unidade',
  storageLocationId: 'despensa',
  purchaseDate: '',
  expirationDate: '',
  notes: '',
};
