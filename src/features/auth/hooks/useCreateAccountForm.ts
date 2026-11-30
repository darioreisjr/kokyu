'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { authText } from '../constants/authText';
import { createAccountSchema, type CreateAccountFormValues } from '../schemas/createAccountSchema';
import { createAccountService, mapFormDataToPayload } from '../services/createAccountService';
import type { CreateAccountErrorReason } from '../types/createAccount.types';
import { useUsernameAvailability } from './useUsernameAvailability';

export interface UseCreateAccountFormResult {
  form: ReturnType<typeof useForm<CreateAccountFormValues>>;
  isSubmitting: boolean;
  isSuccess: boolean;
  isFormFilled: boolean;
  submitError: string | null;
  submitErrorReason: CreateAccountErrorReason | null;
  usernameAvailability: ReturnType<typeof useUsernameAvailability>;
  onSubmit: () => void;
  onCaptchaVerify: (token: string) => void;
  onCaptchaExpire: () => void;
}

/**
 * Owns create-account validation, the debounced username-availability
 * check and submission. Talks to `createAccountService` only through
 * the `CreateAccountService` contract — same shape as `useLoginForm`.
 */
export function useCreateAccountForm(): UseCreateAccountFormResult {
  const form = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountSchema),
    // `birthDate` starts unset (the date field renders it as `null`);
    // the schema — not this default — is what makes it required.
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onBlur',
  });

  const watchedValues = useWatch({
    control: form.control,
    name: [
      'email',
      'firstName',
      'lastName',
      'username',
      'birthDate',
      'password',
      'confirmPassword',
    ],
  });
  const [email, firstName, lastName, username, birthDate, password, confirmPassword] =
    watchedValues ?? [];

  const usernameAvailability = useUsernameAvailability(username);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorReason, setSubmitErrorReason] = useState<CreateAccountErrorReason | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const hasTurnstileKey = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const isCaptchaSatisfied = !hasTurnstileKey || Boolean(captchaToken);

  const isFormFilled = Boolean(
    email?.trim() &&
    firstName?.trim() &&
    lastName?.trim() &&
    username?.trim() &&
    usernameAvailability !== 'unavailable' &&
    birthDate &&
    password &&
    confirmPassword &&
    isCaptchaSatisfied,
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    setSubmitErrorReason(null);

    if (usernameAvailability === 'unavailable') {
      form.setError('username', { message: authText.username.unavailable });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = mapFormDataToPayload(values);
      const result = await createAccountService.createAccount(payload, captchaToken ?? undefined);
      if (result.success) {
        setIsSuccess(true);
      } else {
        if (result.reason === 'email_already_exists') {
          form.setError('email', {
            type: 'manual',
            message: authText.createAccount.emailAlreadyExistsError,
          });
          form.setFocus('email');
        }
        setSubmitError(result.error || authText.createAccount.genericError);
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
    usernameAvailability,
    onSubmit,
    onCaptchaVerify: setCaptchaToken,
    onCaptchaExpire: () => setCaptchaToken(null),
  };
}
