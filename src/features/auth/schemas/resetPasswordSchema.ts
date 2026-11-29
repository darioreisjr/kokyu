import * as z from '@/lib/validation/zod';

import { meetsAllPasswordRequirements } from '../utils/passwordRequirements';

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .check(z.minLength(1, 'Informe sua nova senha'))
      .check(z.refine(meetsAllPasswordRequirements, 'A senha não atende aos requisitos mínimos')),
    confirmPassword: z.string().check(z.minLength(1, 'Confirme sua nova senha')),
  })
  .check(
    z.refine((data) => data.password === data.confirmPassword, {
      message: 'As senhas não coincidem',
      path: ['confirmPassword'],
    }),
  );

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const resetPasswordDefaultValues: ResetPasswordFormValues = {
  password: '',
  confirmPassword: '',
};
