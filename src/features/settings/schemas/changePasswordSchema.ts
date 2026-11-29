import * as z from '@/lib/validation/zod';

import { meetsAllPasswordRequirements } from '@/features/auth';

/** Reuses the exact same password policy as account creation — one rule set, not two that can drift apart. */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().check(z.minLength(1, 'Informe sua senha atual')),
    newPassword: z
      .string()
      .check(z.minLength(1, 'Informe a nova senha'))
      .check(z.refine(meetsAllPasswordRequirements, 'A senha não atende aos requisitos mínimos')),
    confirmNewPassword: z.string().check(z.minLength(1, 'Confirme a nova senha')),
  })
  .check(
    z.refine((data) => data.newPassword === data.confirmNewPassword, {
      message: 'As senhas não coincidem',
      path: ['confirmNewPassword'],
    }),
  );

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const changePasswordDefaultValues: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
};
