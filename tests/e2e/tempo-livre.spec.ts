import { randomUUID } from 'node:crypto';

import { expect, test } from './fixtures';
import { sufixo } from './support/contas';
import { escaparRegex } from './support/texto';

// Starts signed in (project storageState = tests/e2e/.auth/completo.json). Fluxos
// que dependem de a conta estar vazia entram com uma conta nova.

/** Tomorrow in São Paulo (the suite's timezoneId), plus whether it falls in next week. */
function amanha(): { iso: string; proximaSemana: boolean } {
  const hoje = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const dia = new Date(hoje);
  dia.setDate(hoje.getDate() + 1);
  const iso = [
    dia.getFullYear(),
    String(dia.getMonth() + 1).padStart(2, '0'),
    String(dia.getDate()).padStart(2, '0'),
  ].join('-');
  // A semana do planejamento começa na segunda: amanhã cai na próxima se hoje é domingo.
  return { iso, proximaSemana: hoje.getDay() === 0 };
}

test.describe('Tempo Livre: O que cabe agora?', () => {
  test('conta nova: CTA do estado vazio, filtros, início da sugestão e tempo personalizado', async ({
    page,
    login,
    tempoLivre,
    contaNova,
  }) => {
    // Conta nova, login e três hobbies: passa do limite padrão de 30 s.
    test.setTimeout(90_000);
    await page.context().clearCookies();
    const conta = await contaNova({ completo: true });
    await login.abrir();
    await login.entrarCom(conta.email, conta.senha);
    await expect(page).toHaveURL(/\/app$/, { timeout: 20_000 });

    // Sem nada salvo, o CTA leva a guardar algo para depois.
    await page.goto('/app/tempo-livre');
    await tempoLivre.vazioEncontrar().click();
    await expect(tempoLivre.dialogoGuardar()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tempoLivre.dialogoGuardar()).toBeHidden();

    const s = sufixo();
    const fora = `Fora ${s}`;
    const casa = `Casa ${s}`;
    const longo = `Longo ${s}`;
    const calmo = `Calmo ${s}`;
    await tempoLivre.criarHobby(fora, 18, ['fora-de-casa']);
    await tempoLivre.criarHobby(casa, 20);
    await tempoLivre.criarHobby(calmo, 15, ['relaxar']);
    await tempoLivre.criarHobby(longo, 50);
    // Todos os cartões desta conta levam o sufixo; antes de começar algo, são só sugestões.
    const sugestoes = page.getByRole('link', { name: new RegExp(escaparRegex(s)) });

    // 30 min: cabem os curtos, não o de 50.
    await tempoLivre.tempo('30 min').click();
    await expect(tempoLivre.tempo('30 min')).toHaveAttribute('aria-pressed', 'true');
    await expect(tempoLivre.cartao(fora)).toBeVisible();
    await expect(tempoLivre.cartao(casa)).toBeVisible();
    await expect(tempoLivre.cartao(calmo)).toBeVisible();
    await expect(tempoLivre.cartao(longo)).toBeHidden();

    // 1 hora: o de 50 passa a caber.
    await tempoLivre.tempo('1 hora').click();
    await expect(tempoLivre.cartao(longo)).toBeVisible();
    await tempoLivre.tempo('30 min').click();
    await expect(tempoLivre.cartao(longo)).toBeHidden();

    // Em casa: some o que é marcado como fora de casa.
    await tempoLivre.contexto('Em casa').click();
    await expect(tempoLivre.cartao(fora)).toBeHidden();
    await expect(tempoLivre.cartao(casa)).toBeVisible();

    // Sem humor, o mais longo que cabe vem primeiro; "Relaxar" sobe o item com a tag
    // `relaxar` sem esconder os outros.
    await expect(sugestoes.first()).toHaveAccessibleName(new RegExp(`^${escaparRegex(casa)}\\b`));
    await tempoLivre.humor('Relaxar').click();
    await expect(sugestoes.first()).toHaveAccessibleName(new RegExp(`^${escaparRegex(calmo)}\\b`));
    await expect(tempoLivre.cartao(casa)).toBeVisible();

    await tempoLivre.comecar(casa).click();
    await expect(tempoLivre.toastIniciada()).toBeVisible();
    // Hobby em andamento aparece como "Praticando", na seção "Em andamento" de Hoje.
    const praticando = page.getByRole('link', {
      name: new RegExp(`^${escaparRegex(casa)}.*Praticando$`),
    });
    // Logo depois de começar, o cartão pode aparecer na sugestão e na seção Em andamento.
    await expect(praticando.first()).toBeVisible();
    await page.reload();
    // Sem tempo escolhido não há sugestões: o único cartão é o da seção Em andamento.
    await expect(praticando).toHaveCount(1);

    // Tempo personalizado curto demais para tudo o que está salvo.
    await tempoLivre.tempo('Personalizado').click();
    await tempoLivre.minutosDisponiveis().fill('10');
    await expect(tempoLivre.nadaCabe()).toBeVisible();
  });
});

test.describe('Tempo Livre: edição de planejamento', () => {
  test('salvar só habilita com mudança, a edição persiste e o plano é arquivado', async ({
    page,
    planejamento,
  }) => {
    const s = sufixo();
    const titulo = `Plano PW ${s}`;
    const editado = `Plano editado PW ${s}`;
    const { iso, proximaSemana } = amanha();
    const abrirSemana = async () => {
      await expect(planejamento.titulo()).toBeVisible();
      if (proximaSemana) await planejamento.proximaSemana().click();
    };

    await page.goto(`/app/tempo-livre/planejamento/nova?date=${iso}`);
    await planejamento.campoTitulo().fill(titulo);
    await planejamento.inicio().fill('19:00');
    await planejamento.fim().fill('20:00');
    await planejamento.salvar().click();
    await expect(planejamento.toastCriado()).toBeVisible();
    await expect(page).toHaveURL(/\/planejamento$/);
    await abrirSemana();

    await planejamento.abrirEdicao(titulo);
    await expect(page).toHaveURL(/\/planejamento\/[0-9a-f-]{36}\/editar$/);
    await expect(planejamento.salvar()).toBeDisabled();
    await planejamento.campoTitulo().fill(editado);
    await planejamento.inicio().fill('19:30');
    await planejamento.fim().fill('20:30');
    await expect(planejamento.salvar()).toBeEnabled();
    await planejamento.salvar().click();
    await expect(planejamento.toastAtualizado()).toBeVisible();
    await expect(page).toHaveURL(/\/planejamento$/);

    await page.reload();
    await abrirSemana();
    await expect(planejamento.entrada(editado)).toContainText('19:30');
    await expect(planejamento.entrada(titulo)).toBeHidden();

    await planejamento.abrirEdicao(editado);
    await planejamento.arquivar().click();
    await expect(planejamento.toastArquivado()).toBeVisible();
    await abrirSemana();
    await expect(planejamento.entrada(editado)).toBeHidden();
    await planejamento.arquivados().click();
    await expect(page.getByText(editado, { exact: true })).toBeVisible();
  });
});

test.describe('Tempo Livre: edição de item', () => {
  test('muda status, duração e tags, e o detalhe mostra o resultado', async ({
    page,
    tempoLivre,
    item,
  }) => {
    const titulo = `Edição PW ${sufixo()}`;
    const tag = `tag-${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo, 'Filme');
    await tempoLivre.abaBiblioteca().click();
    await tempoLivre.busca().fill(titulo);
    await tempoLivre.cartao(titulo).click();
    await expect(item.titulo(titulo)).toBeVisible();

    await item.editar().click();
    await expect(item.formEditar()).toBeVisible();
    await item.escolher(item.status(), 'Em andamento');
    await item.escolher(item.duracao(), 'Fixa');
    await item.duracaoMin().fill('95');
    await item.tags().fill(tag);
    await page.keyboard.press('Enter');
    await item.salvar().click();
    await expect(item.toastAtualizado()).toBeVisible();

    await expect(page).toHaveURL(/\/item\/[0-9a-f-]{36}$/);
    await expect(item.subtitulo('Filme · Em andamento · 1h35')).toBeVisible();
    await expect(item.tagsDoDetalhe()).toContainText(tag);
    await page.reload();
    await expect(item.subtitulo('Filme · Em andamento · 1h35')).toBeVisible();
    await item.editar().click();
    await expect(item.status()).toHaveText('Em andamento');
    await expect(item.duracaoMin()).toHaveValue('95');
    await expect(page.getByRole('button', { name: tag })).toBeVisible();
  });

  test('editar um item inexistente mostra que não foi encontrado', async ({ page, item }) => {
    await page.goto(`/app/tempo-livre/item/${randomUUID()}/editar`);
    await expect(item.naoEncontrado()).toBeVisible();
  });
});

test.describe('Tempo Livre: avaliação e histórico', () => {
  test('concluir com nota registra o item no histórico', async ({ page, tempoLivre, item }) => {
    const titulo = `Concluído PW ${sufixo()}`;
    await page.goto('/app/tempo-livre/para-depois');
    await tempoLivre.guardarParaDepois(titulo, 'Filme');
    await tempoLivre.abaBiblioteca().click();
    await tempoLivre.busca().fill(titulo);
    await tempoLivre.cartao(titulo).click();
    await expect(item.titulo(titulo)).toBeVisible();

    await item.concluir().click();
    await expect(item.dialogoRegistrar()).toBeVisible();
    await item.avaliar(5);
    await item.registrar().click();
    await expect(item.toastConcluido()).toBeVisible();

    await tempoLivre.abaHistorico().click();
    await expect(page).toHaveURL(/\/historico$/);
    await expect(tempoLivre.entradaHistoricoComNota5(titulo)).toBeVisible();
    await page.reload();
    await expect(tempoLivre.entradaHistoricoComNota5(titulo)).toBeVisible();
  });
});
