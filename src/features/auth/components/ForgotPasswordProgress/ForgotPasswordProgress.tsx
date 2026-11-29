'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface ForgotPasswordProgress {
  /** The recovery email went out: the form shows its own "Voltar para entrar" button. */
  sent: boolean;
  markSent: () => void;
}

const NOT_PROVIDED: ForgotPasswordProgress = { sent: false, markSent: () => {} };

const ForgotPasswordProgressContext = createContext<ForgotPasswordProgress>(NOT_PROVIDED);

/**
 * Shares "the recovery email was sent" between `ForgotPasswordForm` and
 * `ForgotPasswordFooter`, which the page renders in different slots of the
 * card. Once sent, the success state has its own "Voltar para entrar"
 * button, so the footer hides its link instead of showing a second one.
 * Without the provider (stories, isolated tests) nothing changes.
 */
export function ForgotPasswordProgressProvider({ children }: { children: ReactNode }) {
  const [sent, setSent] = useState(false);
  return (
    <ForgotPasswordProgressContext value={{ sent, markSent: () => setSent(true) }}>
      {children}
    </ForgotPasswordProgressContext>
  );
}

export function useForgotPasswordProgress(): ForgotPasswordProgress {
  return useContext(ForgotPasswordProgressContext);
}
