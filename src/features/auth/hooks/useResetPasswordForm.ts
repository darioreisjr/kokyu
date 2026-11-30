'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { authText } from '../constants/authText';
import {
  resetPasswordDefaultValues,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../schemas/resetPasswordSchema';
import { passwordRecoveryService } from '../services/passwordRecoveryService';
import type { PasswordRecoveryErrorReason } from '../types/passwordRecovery.types';

export interface UseResetPasswordFormResult {
  form: ReturnType<typeof useForm<ResetPasswordFormValues>>;
  isSubmitting: boolean;
  isSuccess: boolean;
  isFormFilled: boolean;
  submitError: string | null;
  submitErrorReason: PasswordRecoveryErrorReason | null;
  onSubmit: () => void;
}

/**
 * Owns the reset-password form's validation and submission. Talks to
 * `passwordRecoveryService` only through its contract — same shape as
 * `useLoginForm`/`useCreateAccountForm`. Assumes the caller has already
 * confirmed a valid recovery session exists (see `ResetPasswordForm`'s
 * `hasValidSession` prop) — `updatePassword` operates on whatever
 * session is currently active.
 */
export function useResetPasswordForm(): UseResetPasswordFormResult {
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: resetPasswordDefaultValues,
    mode: 'onBlur',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorReason, setSubmitErrorReason] = useState<PasswordRecoveryErrorReason | null>(
    null,
  );

  const watchedValues = useWatch({
    control: form.control,
    name: ['password', 'confirmPassword'],
  });
  const [passwordValue, confirmPasswordValue] = watchedValues ?? [];
  const isFormFilled = Boolean(passwordValue?.trim() && confirmPasswordValue?.trim());

  const onSubmit = form.handleSubmit(async ({ password }) => {
    setSubmitError(null);
    setSubmitErrorReason(null);
    setIsSubmitting(true);
    try {
      const result = await passwordRecoveryService.updatePassword(password);
      if (result.success) {
        setIsSuccess(true);
      } else {
        if (result.reason === 'same_password') {
          form.setError('password', {
            type: 'manual',
            message: authText.resetPassword.samePasswordError,
          });
          form.setFocus('password');
        } else {
          setSubmitError(result.error || authText.resetPassword.genericError);
        }
        setSubmitErrorReason(result.reason ?? 'generic');
      }
    } finally {
      setIsSubmitting(false);
    }
  });

  return {
    form,
    isSubmitting,
    isSuccess,
    isFormFilled,
    submitError,
    submitErrorReason,
    onSubmit,
  };
}
