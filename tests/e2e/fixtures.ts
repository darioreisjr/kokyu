import { test as base } from '@playwright/test';

import {
  AppShell,
  HomePage,
  ItemPage,
  NaoEncontradoPage,
  NotasPage,
  PerfilPage,
  PlanejamentoPage,
  TempoLivrePage,
} from './pages/app';
import {
  CadastroPage,
  EsqueciSenhaPage,
  LoginPage,
  OnboardingPage,
  RedefinirSenhaPage,
} from './pages/auth';
import { TreinamentoPage } from './pages/treinamento';
import { criarConta, type Conta } from './support/contas';

/** `test.use(DESLOGADO)` for specs that must start without a session. */
export const DESLOGADO = { storageState: { cookies: [], origins: [] } };

/** Known defects from the E2E report: kept as `test.fail` until fixed (then they alert). */
export const DEFEITO = (id: string, resumo: string) => ({
  type: 'defeito-conhecido',
  description: `${id}: ${resumo} (e2e/reports/<data>/relatorio.md)`,
});

interface Fixtures {
  login: LoginPage;
  cadastro: CadastroPage;
  esqueci: EsqueciSenhaPage;
  redefinir: RedefinirSenhaPage;
  onboarding: OnboardingPage;
  shell: AppShell;
  home: HomePage;
  perfil: PerfilPage;
  tempoLivre: TempoLivrePage;
  notas: NotasPage;
  item: ItemPage;
  planejamento: PlanejamentoPage;
  treinamento: TreinamentoPage;
  naoEncontrado: NaoEncontradoPage;
  /** A fresh account for specs that change or revoke it (logout, recovery, onboarding). */
  contaNova: (opcoes: { completo: boolean }) => Promise<Conta>;
}

export const test = base.extend<Fixtures>({
  login: async ({ page }, fornecer) => fornecer(new LoginPage(page)),
  cadastro: async ({ page }, fornecer) => fornecer(new CadastroPage(page)),
  esqueci: async ({ page }, fornecer) => fornecer(new EsqueciSenhaPage(page)),
  redefinir: async ({ page }, fornecer) => fornecer(new RedefinirSenhaPage(page)),
  onboarding: async ({ page }, fornecer) => fornecer(new OnboardingPage(page)),
  shell: async ({ page }, fornecer) => fornecer(new AppShell(page)),
  home: async ({ page }, fornecer) => fornecer(new HomePage(page)),
  perfil: async ({ page }, fornecer) => fornecer(new PerfilPage(page)),
  tempoLivre: async ({ page }, fornecer) => fornecer(new TempoLivrePage(page)),
  notas: async ({ page }, fornecer) => fornecer(new NotasPage(page)),
  item: async ({ page }, fornecer) => fornecer(new ItemPage(page)),
  planejamento: async ({ page }, fornecer) => fornecer(new PlanejamentoPage(page)),
  treinamento: async ({ page }, fornecer) => fornecer(new TreinamentoPage(page)),
  naoEncontrado: async ({ page }, fornecer) => fornecer(new NaoEncontradoPage(page)),

  // Playwright exige o padrão desestruturado no primeiro argumento.
  contaNova: async ({}, fornecer) => fornecer(criarConta),
});

export { expect } from '@playwright/test';
