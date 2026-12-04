import { DESLOGADO, expect, test } from './fixtures';
import { aguardarHidratacao } from './pages/app';
import { medirTransicao } from './pages/auth';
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
    // Regressão do A11: o login substitui /login no histórico (router.replace),
    // então o Voltar sai do app em vez de mostrar o formulário a quem está logado.
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(home.titulo()).toBeVisible({ timeout: 20_000 });
    await page.goBack();
    await expect(page).not.toHaveURL(/\/login/);
    await expect(login.email()).toBeHidden();
  });
});

test.describe('Login: transição entre telas de auth', () => {
  // Regressão da #41: a transição antiga mantinha as duas telas no DOM por ~400 ms
  // (dois formulários, dois #auth-heading e overflow horizontal).
  for (const movimento of ['no-preference', 'reduce'] as const) {
    test(`uma tela só durante a troca (movimento ${movimento})`, async ({
      page,
      login,
      cadastro,
      esqueci,
    }) => {
      await page.emulateMedia({ reducedMotion: movimento });
      await login.abrir();

      const passos = [
        { link: login.criarConta(), destino: cadastro.titulo(), url: /\/create-account$/ },
        { link: cadastro.entrar(), destino: login.titulo(), url: /\/login$/ },
        { link: login.esqueci(), destino: esqueci.titulo(), url: /\/forgot-password$/ },
      ];
      for (const { link, destino, url } of passos) {
        await aguardarHidratacao(link);
        const medicao = await medirTransicao(page, link);
        await expect(page).toHaveURL(url);
        expect(medicao.titulos).toBe(1);
        expect(medicao.formularios).toBe(1);
        expect(medicao.overflow).toBe(false);
        // Com menos movimento a troca é instantânea, como promete a configuração
        // "Transições entre páginas".
        const contexto = `${String(url)}: ${JSON.stringify(medicao)}`;
        if (movimento === 'reduce') expect(medicao.animacoes, contexto).toBe(0);
        else expect(medicao.animacoes, contexto).toBeGreaterThan(0);
        await expect(destino).toBeVisible();
        await expect(page.locator('#auth-heading')).toBeFocused();
      }
    });
  }
});

test.describe('Cadastro', () => {
  test('valida vazio, senha fraca, username em uso e menor de idade', async ({
    page,
    login,
    cadastro,
  }) => {
    await login.abrir();
    await login.criarConta().click();
    await expect(cadastro.titulo()).toBeVisible();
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
    expect(decodeURIComponent(link!), 'o link volta por /auth/callback').toContain(
      '/auth/callback',
    );
    // O link passa por /auth/callback, que abre a sessão e segue para o onboarding.
    await page.goto(link!);
    await expect(page).toHaveURL(/\/perfil\/completar$/, { timeout: 20_000 });
    await expect(onboarding.nome()).toHaveValue('Nova');
    await expect(onboarding.username()).toHaveValue(dados.username);
    await onboarding.continuar().click();
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 });
    await expect(home.titulo()).toBeVisible();
    await page.goto('/perfil/completar');
    await expect(page).toHaveURL(/\/app$/);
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
    perfil,
    contaNova,
  }) => {
    // Regressão do A2: depois de visitar várias páginas de /app, sair e voltar
    // não pode reabrir nenhuma delas a partir do cache do router.
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(home.titulo()).toBeVisible({ timeout: 20_000 });
    await page.goto('/app/perfil');
    await expect(perfil.titulo()).toBeVisible();
    await shell.logout();
    await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
    for (let i = 0; i < 2; i++) {
      await page.goBack();
      await expect(home.titulo()).toBeHidden();
      await expect(perfil.titulo()).toBeHidden();
    }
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
    await expect(esqueci.titulo()).toBeVisible();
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
