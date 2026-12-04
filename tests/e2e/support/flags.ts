import { navigationFlags } from '../../../e2e/fixtures/flags';

/**
 * Whether the backend has the app section behind `flag` switched on
 * (`GET /feature-flags/navigation`, fetched once per worker). Tests that
 * depend on a section use it to skip, or to expect the section blocked.
 */
export async function secaoLiberada(flag: string): Promise<boolean> {
  const flags = await navigationFlags();
  return Boolean(flags[flag]);
}
