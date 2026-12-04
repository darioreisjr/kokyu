import path from 'node:path';

import { expect, test } from './fixtures';
import { sufixo } from './support/contas';

// Cada teste entra com uma conta nova: trocar o avatar da conta compartilhada
// (pw_completo) afetaria os outros testes que rodam em paralelo.

const IMAGEM = path.resolve('e2e/fixtures/test-avatar.png');

test.describe('Avatar no perfil', () => {
  test('cancelar não muda nada; recortar e salvar persiste; remover volta às iniciais', async ({
    page,
    login,
    perfil,
    contaNova,
  }) => {
    test.setTimeout(90_000);
    await page.context().clearCookies();
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });

    // As contas novas são criadas com nome "Teste E2E" (support/contas.ts).
    const avatar = perfil.imagemAvatar('Teste E2E');
    await page.goto('/app/perfil');
    await expect(perfil.titulo()).toBeVisible();
    await expect(avatar).toBeHidden();

    await perfil.escolherFoto(IMAGEM);
    await perfil.cancelarFoto().click();
    await expect(perfil.dialogoFoto()).toBeHidden();
    await expect(avatar).toBeHidden();
    await expect(perfil.salvar()).toBeDisabled();

    await perfil.escolherFoto(IMAGEM);
    await perfil.usarFoto().click();
    await expect(perfil.dialogoFoto()).toBeHidden();
    await expect(avatar).toBeVisible();
    await perfil.salvar().click();
    await expect(perfil.sucesso()).toBeVisible();
    await page.reload();
    await expect(avatar).toBeVisible();

    await perfil.removerFoto().click();
    await expect(avatar).toBeHidden();
    await perfil.salvar().click();
    await expect(perfil.sucesso()).toBeVisible();
    await page.reload();
    await expect(perfil.titulo()).toBeVisible();
    await expect(avatar).toBeHidden();
    await expect(perfil.removerFoto()).toBeHidden();
  });
});

test.describe('Avatar no onboarding', () => {
  test('a foto escolhida ao completar o perfil aparece no Perfil', async ({
    page,
    login,
    onboarding,
    perfil,
    contaNova,
  }) => {
    test.setTimeout(90_000);
    await page.context().clearCookies();
    const conta = await contaNova({ completo: false });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/perfil\/completar$/, { timeout: 20_000 });

    await onboarding.nome().fill('Avatar');
    await onboarding.sobrenome().fill('Onboarding');
    await onboarding.username().fill(`pw_av_${sufixo()}`);
    await expect(page.getByText('Username disponível', { exact: true })).toBeVisible();
    await onboarding.dia().click();
    await page.keyboard.type('20061988');
    // O form valida no blur (mode onBlur): o usuário sai do campo de data.
    await page.keyboard.press('Tab');

    const avatar = perfil.imagemAvatar('Avatar Onboarding');
    await perfil.escolherFoto(IMAGEM);
    await perfil.usarFoto().click();
    await expect(avatar).toBeVisible();

    await expect(onboarding.continuar()).toBeEnabled();
    await onboarding.continuar().click();
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
    await page.goto('/app/perfil');
    await expect(avatar).toBeVisible();
  });
});
