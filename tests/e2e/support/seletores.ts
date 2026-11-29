import type { Locator, Page } from '@playwright/test';

import seletores from '../../../e2e/seletores.json';

/**
 * Selectors discovered by rendering each route (`e2e/reconhecimento.py`) and
 * curated into `e2e/seletores.json`. Both the Python harness and this suite
 * read the same aliases, so a renamed label is fixed in one place.
 */
export type Alias = keyof typeof seletores.aliases;

type Role = Parameters<Page['getByRole']>[0];

interface Definicao {
  role?: string;
  name?: string;
  exact?: boolean;
  regex?: boolean;
  level?: number;
  nth?: number;
  text?: string;
  label?: string;
}

export function el(scope: Page | Locator, alias: Alias): Locator {
  const s = seletores.aliases[alias] as Definicao;
  let locator: Locator;
  if (s.role) {
    const name = s.name === undefined ? undefined : s.regex ? new RegExp(s.name, 'i') : s.name;
    locator = scope.getByRole(s.role as Role, {
      name,
      exact: s.regex || s.name === undefined ? undefined : (s.exact ?? true),
      level: s.level,
    });
  } else if (s.text !== undefined) {
    locator = scope.getByText(s.regex ? new RegExp(s.text, 'i') : s.text, {
      exact: s.exact ?? false,
    });
  } else if (s.label !== undefined) {
    locator = scope.getByLabel(s.label, { exact: s.exact ?? true });
  } else {
    throw new Error(`alias ${alias} has no selector strategy`);
  }
  return s.nth === undefined ? locator : locator.nth(s.nth);
}
