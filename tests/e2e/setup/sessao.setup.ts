import { expect, test as setup } from '@playwright/test';

import { LoginPage } from '../pages/auth';
import { contaCompleta, SESSAO_COMPLETA } from '../support/contas';

/**
 * Logs the shared complete-profile account in through the real form once and
 * saves the session; every signed-in spec starts from it (`storageState`).
 * Specs that sign out or change the account use their own (`contaNova`).
 */
setup('sessão da conta com perfil completo', async ({ page }) => {
  const conta = await contaCompleta();
  const login = new LoginPage(page);
  await login.abrir();
  await login.entrarCom(conta.email, conta.senha);
  await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
  await page.context().storageState({ path: SESSAO_COMPLETA });
});
