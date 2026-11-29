import * as z from '@/lib/validation/zod';

/** For the "adicionar manualmente" flow — a free-text item (e.g. "Guardanapo") never needs `ingredientId`. */
export const shoppingItemSchema = z
  .object({
    name: z.optional(z.string()),
    ingredientId: z.optional(z.string()),
    quantity: z.coerce.number().check(z.positive('Informe uma quantidade válida')),
    unit: z.string().check(z.minLength(1, 'Selecione uma unidade')),
    category: z.string().check(z.minLength(1, 'Selecione uma categoria')),
  })
  .check(
    z.refine((data) => Boolean(data.name?.trim()) || Boolean(data.ingredientId), {
      message: 'Informe um item',
      path: ['name'],
    }),
  );

export type ShoppingItemFormValues = z.infer<typeof shoppingItemSchema>;

export const shoppingItemFormDefaultValues: ShoppingItemFormValues = {
  name: '',
  ingredientId: undefined,
  quantity: 1,
  unit: 'unidade',
  category: 'outros',
};
