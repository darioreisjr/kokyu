'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { usePreferences } from '@/features/settings/providers/PreferencesProvider';
import { replaceLocation } from '@/lib/navigation/replaceLocation';

import { authText } from '../constants/authText';
import { loginDefaultValues, loginSchema, type LoginFormValues } from '../schemas/loginSchema';
import { authService } from '../services/authService';
import { resolvePostAuthDestinationClient } from '../utils/resolvePostAuthDestination';

export interface UseLoginFormResult {
  form: ReturnType<typeof useForm<LoginFormValues>>;
  isSubmitting: boolean;
  isGoogleLoading: boolean;
  submitError: string | null;
  onSubmit: () => void;
  onGoogleSignIn: () => void;
  onCaptchaVerify: (token: string) => void;
  onCaptchaExpire: () => void;
}

/**
 * Owns the login form's validation, submission and Google sign-in
 * flow. Talks to `authService` only through the `AuthService`
 * contract, so this hook is unaffected by which real provider gets
 * wired in later.
 */
export function useLoginForm(): UseLoginFormResult {
  const { preferences } = usePreferences();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
    mode: 'onBlur',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Google OAuth never needs this — Attack Protection's CAPTCHA only
  // applies to email/password flows, see docs/security.md.
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  // Settings → Geral → "Continuar de onde parei" takes priority over
  // "Página inicial" when there's actually somewhere to resume —
  // `AuthenticatedShell` is what keeps `lastVisitedPage` up to date.
  const destination =
    preferences.general.resumeLastPage && preferences.general.lastVisitedPage
      ? preferences.general.lastVisitedPage
      : preferences.general.homePage;

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const result = await authService.signInWithCredentials(values, captchaToken ?? undefined);
      if (result.success) {
        // Profile-incomplete users always land on `/perfil/completar`,
        // regardless of `destination` — see `resolvePostAuthDestination`'s
        // own doc comment for why this is the single place that decides.
        const target = await resolvePostAuthDestinationClient(destination);
        // A new document, so nothing a previous user left in this tab (SWR
        // cache, in-memory stores) survives into this session; replace, not
        // push: /login must not stay in the history behind the app, or Back
        // shows the sign-in form to a signed-in visitor.
        replaceLocation(target);
      } else {
        setSubmitError(result.error || authText.login.genericError);
      }
    } finally {
      setIsSubmitting(false);
    }
  });

  const onGoogleSignIn = () => {
    setSubmitError(null);
    setIsGoogleLoading(true);
    authService
      .signInWithGoogle()
      .then(async (result) => {
        if (result.success) {
          const target = await resolvePostAuthDestinationClient(destination);
          replaceLocation(target);
        } else {
          setSubmitError(result.error || authText.login.genericError);
        }
      })
      .finally(() => setIsGoogleLoading(false));
  };

  return {
    form,
    isSubmitting,
    isGoogleLoading,
    submitError,
    onSubmit,
    onGoogleSignIn,
    onCaptchaVerify: setCaptchaToken,
    onCaptchaExpire: () => setCaptchaToken(null),
  };
}
