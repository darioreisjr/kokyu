import * as z from '@/lib/validation/zod';

import { emailSchema } from './emailSchema';

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().check(z.minLength(1, 'Informe sua senha')),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const loginDefaultValues: LoginFormValues = {
  email: '',
  password: '',
};
