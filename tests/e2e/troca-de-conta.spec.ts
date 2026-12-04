import type { Page } from '@playwright/test';

import { aguardarHidratacao } from './pages/app';
import { expect, test } from './fixtures';

// Começa logado como a conta compartilhada (storageState do projeto).

/** Marks the current document: the mark only survives client-side navigations. */
async function marcarDocumento(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as { __kokyuDocumento?: boolean }).__kokyuDocumento = true;
  });
}

async function mesmoDocumento(page: Page): Promise<boolean> {
  return page.evaluate(
    () => (window as unknown as { __kokyuDocumento?: boolean }).__kokyuDocumento === true,
  );
}

test.describe('Troca de conta na mesma aba', () => {
  test('depois de a sessão expirar, quem entra começa num documento novo', async ({
    page,
    login,
    tempoLivre,
    contaNova,
  }) => {
    test.setTimeout(90_000);
    const outra = await contaNova({ completo: true });

    // A conta A abre Tempo Livre: a lista dela fica no cache do SWR desta aba.
    await page.goto('/app/tempo-livre/biblioteca');
    await expect(tempoLivre.bibliotecaTitulo()).toBeVisible();
    await aguardarHidratacao(tempoLivre.abaParaDepois());
    await marcarDocumento(page);

    // A sessão expira; a próxima navegação client-side é mandada para /login
    // sem recarregar a página: o cache da conta A continua na memória.
    await page.context().clearCookies();
    await tempoLivre.abaParaDepois().click();
    await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
    expect(await mesmoDocumento(page)).toBe(true);

    // A conta B entra: o app abre como documento novo, sem nada da conta A.
    await aguardarHidratacao(login.entrar());
    await login.entrarCom(outra.email, outra.senha);
    await expect(page).toHaveURL(/\/app/, { timeout: 20_000 });
    expect(await mesmoDocumento(page)).toBe(false);
  });
});
