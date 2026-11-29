import { unico } from './pages/auth';
import { DEFEITO, DESLOGADO, expect, test } from './fixtures';
import { idsMailpit, linkMailpit, novaSenha, sufixo } from './support/contas';

test.use(DESLOGADO);

test.describe('Proteção de rotas (deslogado)', () => {
  for (const rota of ['/', '/app', '/app/tempo-livre/notas', '/app/perfil', '/perfil/completar']) {
    test(`${rota} redireciona para /login`, async ({ page, login }) => {
      await page.goto(rota);
      await expect(page).toHaveURL(/\/login$/);
      await expect(login.titulo()).toBeVisible();
    });
  }

  test('callback com código inválido volta ao login com erro', async ({ page }) => {
    await page.goto('/auth/callback?code=invalido');
    await expect(page).toHaveURL(/\/login\?error=auth_callback_failed/);
  });

  test('/reset-password sem sessão mostra link inválido', async ({ page, redefinir }) => {
    await page.goto('/reset-password');
    await expect(redefinir.linkInvalido()).toBeVisible();
    await expect(redefinir.solicitarNovo()).toBeVisible();
  });
});

test.describe('Login', () => {
  test('valida campos vazios e e-mail inválido', async ({ page, login }) => {
    await login.abrir();
    await login.entrar().click();
    await expect(page.getByText('Informe seu e-mail', { exact: true })).toBeVisible();
    await expect(page.getByText('Informe sua senha', { exact: true })).toBeVisible();
    await login.entrarCom('nao-e-um-email', 'qualquer');
    await expect(page.getByText('Informe um e-mail válido', { exact: true })).toBeVisible();
  });

  test('senha errada mostra erro genérico', async ({ page, login, contaNova }) => {
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, 'SenhaErrada!2026');
    await expect(login.credenciaisInvalidas()).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('mostrar senha alterna o tipo do campo', async ({ login }) => {
    await login.abrir();
    await expect(login.senha()).toHaveAttribute('type', 'password');
    await login.mostrarSenha().click();
    await expect(login.senha()).toHaveAttribute('type', 'text');
  });

  test('entra, mantém a sessão no reload e abre deep link', async ({
    page,
    login,
    home,
    perfil,
    contaNova,
  }) => {
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
    await expect(home.titulo()).toBeVisible();
    await page.reload();
    await expect(home.titulo()).toBeVisible();
    await page.goto('/app/perfil');
    await expect(perfil.titulo()).toBeVisible();
  });

  test('voltar do navegador depois do login não reabre o formulário', async ({
    page,
    login,
    home,
    contaNova,
  }) => {
    test
      .info()
      .annotations.push(
        DEFEITO('F02', 'login faz router.push; o Voltar reabre /login do cache do router'),
      );
    test.fail();
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(home.titulo()).toBeVisible({ timeout: 20_000 });
    await page.goBack();
    // Com sessão, /login deveria terminar em /app (como faz o proxy num reload).
    await expect(page).toHaveURL(/\/app$/);
    await expect(home.titulo()).toBeVisible();
    await expect(login.email()).toBeHidden();
  });
});

test.describe('Cadastro', () => {
  test('valida vazio, senha fraca, username em uso e menor de idade', async ({
    page,
    login,
    cadastro,
  }) => {
    await login.abrir();
    await login.criarConta().click();
    await expect(await unico(cadastro.titulo())).toBeVisible();
    await cadastro.criar().click();
    for (const campo of [
      cadastro.email(),
      cadastro.nome(),
      cadastro.senha(),
      cadastro.confirmar(),
    ]) {
      await expect(campo).toHaveAttribute('aria-invalid', 'true');
    }
    await cadastro.senha().fill('abc');
    await expect(cadastro.requisitos()).toBeVisible();
    await expect(cadastro.senhaFraca()).toBeVisible();
    await cadastro.username().fill('pw_completo');
    await cadastro.dia().click();
    await page.keyboard.type('01012015');
    await cadastro.criar().click();
    await expect(cadastro.usernameEmUso()).toBeVisible();
    await expect(cadastro.menorDeIdade()).toBeVisible();
  });

  test('cria a conta, confirma pelo e-mail e conclui o onboarding', async ({
    page,
    login,
    cadastro,
    onboarding,
    home,
  }) => {
    const s = sufixo();
    const dados = {
      email: `pw-cad-${s}@example.com`,
      nome: 'Nova',
      sobrenome: 'Pessoa',
      username: `pw_cad_${s}`,
      nascimento: '15031992',
      senha: novaSenha(),
    };
    await page.goto('/create-account');
    await cadastro.preencher(dados);
    const antes = await idsMailpit(dados.email);
    await cadastro.criar().click();
    await expect(cadastro.sucesso()).toBeVisible({ timeout: 15_000 });

    const link = await linkMailpit(dados.email, '/auth/v1/verify', antes);
    expect(link, 'e-mail de confirmação no Mailpit').toBeTruthy();
    await page.goto(link!);

    // Defeito F03: o link volta para a raiz (sem /auth/callback), então não há
    // sessão nem aviso de conta confirmada; o usuário precisa entrar manualmente.
    await login.abrir();
    await login.entrarCom(dados.email, dados.senha);
    await expect(page).toHaveURL(/\/perfil\/completar$/, { timeout: 20_000 });
    await expect(onboarding.nome()).toHaveValue('Nova');
    await expect(onboarding.username()).toHaveValue(dados.username);
    await onboarding.continuar().click();
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(home.titulo()).toBeVisible();
    await page.goto('/perfil/completar');
    await expect(page).toHaveURL(/\/app$/);
  });

  test('o link de confirmação abre a sessão via /auth/callback', async ({
    page,
    cadastro,
    onboarding,
  }) => {
    test
      .info()
      .annotations.push(DEFEITO('F03', 'signUp sem emailRedirectTo; o link cai em /?code='));
    test.fail();
    const s = sufixo();
    const dados = {
      email: `pw-cb-${s}@example.com`,
      nome: 'Call',
      sobrenome: 'Back',
      username: `pw_cb_${s}`,
      nascimento: '15031992',
      senha: novaSenha(),
    };
    await page.goto('/create-account');
    await cadastro.preencher(dados);
    const antes = await idsMailpit(dados.email);
    await cadastro.criar().click();
    await expect(cadastro.sucesso()).toBeVisible({ timeout: 15_000 });
    const link = await linkMailpit(dados.email, '/auth/v1/verify', antes);
    await page.goto(link!);
    await expect(onboarding.titulo()).toBeVisible();
  });
});

test.describe('Perfil incompleto', () => {
  test('bloqueia rota de negócio e volta ao returnTo depois do onboarding', async ({
    page,
    login,
    onboarding,
    notas,
    contaNova,
  }) => {
    const conta = await contaNova({ completo: false });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/perfil\/completar$/, { timeout: 20_000 });
    await expect(onboarding.continuar()).toBeDisabled();

    await page.goto('/app/tempo-livre/notas');
    await expect(page).toHaveURL(/\/perfil\/completar\?returnTo=%2Fapp%2Ftempo-livre%2Fnotas$/);
    await onboarding.nome().fill('Incompleto');
    await onboarding.sobrenome().fill('Teste');
    await onboarding.username().fill(`pw_inc_${sufixo()}`);
    await expect(page.getByText('Username disponível', { exact: true })).toBeVisible();
    await onboarding.dia().click();
    await page.keyboard.type('20061988');
    // O form valida no blur (mode onBlur): o usuário sai do campo de data.
    await page.keyboard.press('Tab');
    await expect(onboarding.continuar()).toBeEnabled();
    await onboarding.continuar().click();
    await expect(page).toHaveURL(/\/app\/tempo-livre\/notas$/, { timeout: 15_000 });
    await expect(notas.titulo()).toBeVisible();
  });
});

test.describe('Logout', () => {
  test('sai e a rota protegida volta a exigir login', async ({ page, login, shell, contaNova }) => {
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
    await shell.logout();
    await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
    await page.goto('/app/perfil');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('voltar do navegador depois de sair não mostra a área logada', async ({
    page,
    login,
    shell,
    home,
    contaNova,
  }) => {
    test
      .info()
      .annotations.push(DEFEITO('F05', 'logout faz router.push sem limpar o cache do router'));
    test.fail();
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(home.titulo()).toBeVisible({ timeout: 20_000 });
    await shell.logout();
    await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
    await page.goBack();
    await expect(home.titulo()).toBeHidden({ timeout: 5_000 });
  });
});

test.describe('Recuperação de senha', () => {
  test('valida, envia o e-mail, redefine e entra com a nova senha', async ({
    page,
    login,
    esqueci,
    redefinir,
    contaNova,
  }) => {
    const conta = await contaNova({ completo: true });
    const nova = novaSenha();
    await login.abrir();
    await login.esqueci().click();
    await expect(await unico(esqueci.titulo())).toBeVisible();
    await esqueci.enviar().click();
    await expect(page.getByText('Informe seu e-mail', { exact: true })).toBeVisible();

    const antes = await idsMailpit(conta.email);
    await esqueci.email().fill(conta.email);
    await esqueci.enviar().click();
    await expect(esqueci.confirmacao()).toBeVisible();
    await expect(esqueci.reenviar()).toBeDisabled();

    const link = await linkMailpit(conta.email, '/auth/v1/verify', antes);
    expect(link, 'e-mail de recuperação no Mailpit').toBeTruthy();
    await page.goto(link!);
    await expect(page).toHaveURL(/\/reset-password$/, { timeout: 15_000 });
    await redefinir.senha().fill(nova);
    await redefinir.confirmar().fill(`${nova}x`);
    await redefinir.salvar().click();
    await expect(redefinir.naoCoincidem()).toBeVisible();
    await redefinir.confirmar().fill(nova);
    await redefinir.salvar().click();
    await expect(redefinir.sucesso()).toBeVisible({ timeout: 15_000 });

    await page.context().clearCookies();
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(login.credenciaisInvalidas()).toBeVisible();
    await login.senha().fill(nova);
    await login.entrar().click();
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });
  });
});
