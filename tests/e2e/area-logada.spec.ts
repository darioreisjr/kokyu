import { randomUUID } from 'node:crypto';

import { DESLOGADO, expect, test } from './fixtures';
import { aguardarHidratacao } from './pages/app';
import { unico } from './pages/auth';
import { COMPLETO_USERNAME, sufixo } from './support/contas';
import { secaoLiberada } from './support/flags';

// Starts signed in (project storageState = tests/e2e/.auth/completo.json).

test.describe('Respiração (home)', () => {
  test('esconde e mostra a saudação, e a preferência sobrevive ao reload', async ({
    page,
    home,
  }) => {
    await page.goto('/app');
    await expect(home.saudacao()).toBeVisible();
    await home.personalizar().click();
    await expect(home.dialogoPersonalizar()).toBeVisible();
    await home.switchSaudacao().click();
    await expect(home.switchSaudacao()).not.toBeChecked();
    await home.fecharDialogo().click();
    await expect(home.saudacao()).toBeHidden();
    await page.reload();
    await expect(home.titulo()).toBeVisible();
    await expect(home.saudacao()).toBeHidden();

    await home.personalizar().click();
    await expect(home.dialogoPersonalizar()).toBeVisible();
    await home.switchSaudacao().click();
    await expect(home.switchSaudacao()).toBeChecked();
    await home.fecharDialogo().click();
    await expect(home.saudacao()).toBeVisible();
  });

  test('conta nova só vê primeiros passos de seções liberadas', async ({
    page,
    login,
    home,
    contaNova,
  }) => {
    await page.context().clearCookies();
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(home.titulo()).toBeVisible({ timeout: 20_000 });
    // Missões e Hábitos estão bloqueados: nada de botão para eles nem dados de exemplo.
    // Treinamento depende da flag do backend.
    await expect(home.vazioGuardar()).toBeVisible();
    await expect(home.vazioCriarMissao()).toBeHidden();
    if (await secaoLiberada('treinamento')) await expect(home.vazioPlanejarTreino()).toBeVisible();
    else await expect(home.vazioPlanejarTreino()).toBeHidden();
    await home.vazioGuardar().click();
    await expect(page).toHaveURL(/\/app\/tempo-livre\/para-depois$/, { timeout: 15_000 });
  });

  test('atalho para módulo liberado navega', async ({ page, home, tempoLivre }) => {
    // Com algo em andamento em Tempo Livre a home mostra o card da área.
    const titulo = `Em andamento PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo);
    await tempoLivre.iniciar(titulo);

    await page.goto('/app');
    await aguardarHidratacao(home.abrirTempoLivre());
    await home.abrirTempoLivre().click();
    // A navegação client-side renderiza o layout de /app no servidor (/me + flags):
    // com vários workers ela passa de 5s, então o prazo aqui é maior.
    await expect(page).toHaveURL(/\/app\/tempo-livre$/, { timeout: 15_000 });
    await expect(tempoLivre.titulo()).toBeVisible();
  });
});

test.describe('Módulos bloqueados por feature flag', () => {
  for (const rota of [
    '/app/missoes',
    '/app/ritmo-diario/semana',
    '/app/metas/nova',
    '/app/configuracoes',
  ]) {
    test(`deep link ${rota} volta para /app`, async ({ page, home }) => {
      await page.goto(rota);
      await expect(page).toHaveURL(/\/app$/);
      await expect(home.titulo()).toBeVisible();
    });
  }

  test('deep link /app/treinamento/programas/novo volta para /app com a flag desligada', async ({
    page,
    home,
  }) => {
    test.skip(
      await secaoLiberada('treinamento'),
      'Treinamento está liberado (treinamento.spec.ts).',
    );
    await page.goto('/app/treinamento/programas/novo');
    await expect(page).toHaveURL(/\/app$/);
    await expect(home.titulo()).toBeVisible();
  });

  test('a home não oferece atalho para módulo bloqueado', async ({ page, home }) => {
    // Os cards e o 'Ver dia completo' de seções bloqueadas não aparecem; ainda
    // assim, se alguém chegar lá por navegação client-side, o layout da própria
    // seção (requireUnlockedSection) devolve para /app.
    await page.goto('/app');
    await expect(home.titulo()).toBeVisible();
    await expect(home.abrirMissoes()).toHaveCount(0);
    await expect(home.abrirMetas()).toHaveCount(0);
    await expect(home.verDiaCompleto()).toHaveCount(0);
  });
});

test.describe('Perfil', () => {
  test.describe.configure({ mode: 'serial' });

  test('carrega os dados, descarta e recusa menor de idade', async ({ page, perfil }) => {
    await page.goto('/app/perfil');
    await expect(perfil.username()).toHaveValue(COMPLETO_USERNAME);
    const original = await perfil.nome().inputValue();
    await perfil.nome().fill('Descartável');
    await perfil.descartar().click();
    await expect(perfil.nome()).toHaveValue(original);
    await perfil.ano().click();
    await page.keyboard.type('2015');
    await perfil.salvar().click();
    await expect(page.getByText(/18 anos/)).toBeVisible();
  });

  test('salva o nome e ele persiste após o reload', async ({ page, perfil }) => {
    const novo = `Teste${sufixo()}`;
    await page.goto('/app/perfil');
    await perfil.nome().fill(novo);
    await perfil.salvar().click();
    await expect(perfil.sucesso()).toBeVisible();
    await page.reload();
    await expect(perfil.nome()).toHaveValue(novo);
  });
});

test.describe('Tempo Livre', () => {
  test('guardar para depois: valida, salva, persiste e aparece na lista', async ({
    page,
    tempoLivre,
  }) => {
    const titulo = `Ideia PW ${sufixo()}`;
    await page.goto('/app/tempo-livre');
    await tempoLivre.abaParaDepois().click();
    await expect(page).toHaveURL(/\/para-depois$/);
    await tempoLivre.guardar().click();
    await tempoLivre.salvar(tempoLivre.dialogoGuardar()).click();
    await expect(tempoLivre.informeTitulo()).toBeVisible();
    await tempoLivre.campoTitulo(tempoLivre.dialogoGuardar()).fill(titulo);
    await tempoLivre.salvar(tempoLivre.dialogoGuardar()).click();
    await expect(tempoLivre.toastGuardado()).toBeVisible();
    await expect(tempoLivre.item(titulo)).toBeVisible();
    await page.reload();
    await expect(tempoLivre.item(titulo)).toBeVisible();
  });

  test('item com tipo guardado em Para depois avisa que foi para a Biblioteca', async ({
    page,
    tempoLivre,
  }) => {
    // Regressão do A6: com tipo, o item vai direto para a seção dele, e o aviso
    // diz isso (antes dizia "Adicionado para depois." e a lista não o mostrava).
    const titulo = `Filme PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo, 'Filme');
    await expect(tempoLivre.toastBiblioteca()).toBeVisible();
    await expect(tempoLivre.toastGuardado()).toBeHidden();
    await tempoLivre.abaBiblioteca().click();
    await tempoLivre.busca().fill(titulo);
    await expect(page.getByRole('link', { name: new RegExp(titulo) })).toBeVisible();
  });

  test('biblioteca: busca, detalhe, deep link e voltar', async ({ page, tempoLivre }) => {
    const titulo = `Filme PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo, 'Filme');
    await tempoLivre.abaBiblioteca().click();
    await tempoLivre.busca().fill(titulo);
    const cartao = page.getByRole('link', { name: new RegExp(titulo) });
    await cartao.click();
    await expect(page).toHaveURL(/\/app\/tempo-livre\/item\/[0-9a-f-]{36}$/);
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    await page.goBack();
    await expect(tempoLivre.bibliotecaTitulo()).toBeVisible();
  });

  test('item inexistente mostra estado de não encontrado', async ({ page }) => {
    await page.goto(`/app/tempo-livre/item/${randomUUID()}`);
    await expect(page.getByText(/não encontrad|não existe/i)).toBeVisible();
  });

  test('arquivar tira o item de Para depois', async ({ page, tempoLivre }) => {
    // Regressão do A4: o item arquivado continuava na lista, até depois do reload.
    const titulo = `Arquivar PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo);
    await expect(tempoLivre.item(titulo)).toBeVisible();
    await tempoLivre.arquivar(titulo);
    await expect(tempoLivre.item(titulo)).toBeHidden();
    await page.reload();
    await expect(tempoLivre.paraDepoisTitulo()).toBeVisible();
    await expect(tempoLivre.item(titulo)).toBeHidden();
  });

  test('cria um hobby e ele aparece em Hobbies', async ({ page, tempoLivre }) => {
    const titulo = `Hobby PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/hobbies');
    await tempoLivre.adicionarHobby().click();
    await expect(page).toHaveURL(/\/hobbies\/novo$/);
    await tempoLivre.campoTitulo().fill(titulo);
    await tempoLivre.salvar().click();
    await expect(page).toHaveURL(/\/hobbies$/);
    await expect(tempoLivre.item(titulo)).toBeVisible();
  });

  test('"Adicionar" em Lugares cria um item que aparece em Lugares', async ({
    page,
    tempoLivre,
  }) => {
    // Regressão do A5: o diálogo abria como Filme e o item ia para a Biblioteca.
    const titulo = `Lugar PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/lugares');
    await tempoLivre.adicionarLugar().click();
    const dialogo = tempoLivre.dialogoNovoItem();
    await tempoLivre.campoTitulo(dialogo).fill(titulo);
    // Sem categoria o form avisa (a API exige uma para lugares).
    await tempoLivre.salvar(dialogo).click();
    await expect(dialogo.getByText('Escolha uma categoria', { exact: true })).toBeVisible();
    await tempoLivre.categoria(dialogo).click();
    await page.getByRole('option', { name: 'Parque', exact: true }).click();
    await tempoLivre.salvar(dialogo).click();
    await expect(dialogo).toBeHidden();
    await expect(tempoLivre.item(titulo)).toBeVisible({ timeout: 5_000 });
  });
});

test.describe('Notas', () => {
  test('cria, edita, persiste e arquiva', async ({ page, notas }) => {
    const s = sufixo();
    const titulo = `Nota PW ${s}`;
    await page.goto('/app/tempo-livre/notas');
    await notas.nova().click();
    await expect(notas.salvar()).toBeDisabled();
    await notas.tituloInput().fill(titulo);
    await notas.conteudo().fill(`conteúdo ${s}`);
    await notas.salvar().click();
    await expect(notas.toast()).toBeVisible();
    await expect(notas.nota(titulo)).toBeVisible();

    await notas.nota(titulo).click();
    await notas.editar().click();
    await expect(notas.formEditar()).toBeVisible();
    await notas.conteudo().fill(`editado ${s}`);
    await notas.salvar().click();
    await expect(page).toHaveURL(/\/notas$/);
    await page.reload();
    await expect(notas.nota(`editado ${s}`)).toBeVisible();

    await notas.nota(titulo).click();
    await notas.editar().click();
    await notas.arquivar().click();
    await notas.confirmarArquivamento();
    await expect(page).toHaveURL(/\/notas$/);
    await expect(notas.nota(titulo)).toBeHidden();
    await notas.arquivadas().click();
    await expect(notas.nota(titulo)).toBeVisible();
  });

  test('nota só com título é salva (o conteúdo é opcional)', async ({ page, notas }) => {
    // A7: o rótulo agora diz "(opcional)", condizente com o que o form aceita.
    const titulo = `Só título ${sufixo()}`;
    await page.goto('/app/tempo-livre/notas/nova');
    await expect(notas.conteudo()).toBeVisible();
    await notas.tituloInput().fill(titulo);
    await notas.salvar().click();
    await expect(notas.toast()).toBeVisible();
    await expect(notas.nota(titulo)).toBeVisible();
  });
});

test.describe('App shell', () => {
  test('navega pela barra lateral, marca o item ativo e recolhe', async ({
    page,
    isMobile,
    shell,
    perfil,
    home,
  }) => {
    test.skip(isMobile, 'barra lateral só no desktop');
    await page.goto('/app');
    await shell.linkPerfil().click();
    await expect(perfil.titulo()).toBeVisible();
    await expect(shell.linkPerfil()).toHaveAttribute('aria-current', 'page');
    await shell.linkRespiracao().click();
    await expect(home.titulo()).toBeVisible();
    await page.goBack();
    await expect(perfil.titulo()).toBeVisible();
    // Por último: o tooltip do botão de recolher pode cobrir o primeiro item do menu.
    await shell.recolher().click();
    await expect(shell.expandir()).toBeVisible();
    await shell.expandir().click();
    await expect(shell.recolher()).toBeVisible();
  });

  test('drawer abre, navega e fecha com Escape', async ({ page, isMobile, shell, tempoLivre }) => {
    test.skip(!isMobile, 'drawer só no mobile');
    await page.goto('/app');
    await shell.abrirMenu().click();
    await expect(shell.nav()).toBeVisible();
    await shell.linkTempoLivre().click();
    await expect(tempoLivre.titulo()).toBeVisible();
    await expect(shell.nav()).toBeHidden();
    await shell.abrirMenu().click();
    await page.keyboard.press('Escape');
    await expect(shell.nav()).toBeHidden();
  });
});

test.describe('404', () => {
  test.use(DESLOGADO);

  test('rota desconhecida mostra a página 404 e o CTA leva ao login', async ({
    page,
    naoEncontrado,
    login,
  }) => {
    await page.goto('/rota-inexistente');
    await expect(naoEncontrado.titulo()).toBeVisible();
    await naoEncontrado.voltar().click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(await unico(login.titulo())).toBeVisible();
  });
});
