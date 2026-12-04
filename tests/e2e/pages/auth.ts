import { expect, type Locator, type Page } from '@playwright/test';

import { el } from '../support/seletores';

export interface MedicaoTransicao {
  /** Most `#auth-heading` elements seen at once during the window. */
  titulos: number;
  /** Most `<form>` elements seen at once during the window. */
  formularios: number;
  /** Whether the document scrolled horizontally at any point. */
  overflow: boolean;
  /** How many view transitions the browser started. */
  viewTransitions: number;
  /** Most `kokyu-vt-*` animations running at once on view-transition pseudo-elements. */
  animacoes: number;
}

/**
 * Clicks `link` and samples the DOM on every frame until the URL changes,
 * then for `janelaMs` more (the whole swap animation), to catch anything
 * that only exists while the screens are swapping. Fails after `limiteMs`
 * if the navigation never happens.
 */
export async function medirTransicao(
  page: Page,
  link: Locator,
  janelaMs = 600,
  limiteMs = 10_000,
): Promise<MedicaoTransicao> {
  const alvo = await link.elementHandle();
  return page.evaluate(
    async ({ alvo, janelaMs, limiteMs }) => {
      let viewTransitions = 0;
      const original = document.startViewTransition?.bind(document);
      if (original) {
        document.startViewTransition = ((...args: Parameters<typeof original>) => {
          viewTransitions += 1;
          return original(...args);
        }) as typeof original;
      }

      const medicao = {
        titulos: 0,
        formularios: 0,
        overflow: false,
        viewTransitions: 0,
        animacoes: 0,
      };
      const amostrar = () => {
        medicao.titulos = Math.max(
          medicao.titulos,
          document.querySelectorAll('#auth-heading').length,
        );
        medicao.formularios = Math.max(
          medicao.formularios,
          document.querySelectorAll('form').length,
        );
        medicao.animacoes = Math.max(
          medicao.animacoes,
          document
            .getAnimations()
            .filter(
              (animacao) =>
                animacao instanceof CSSAnimation && animacao.animationName.startsWith('kokyu-vt'),
            ).length,
        );
        medicao.overflow ||=
          document.documentElement.scrollWidth > document.documentElement.clientWidth;
      };

      const origem = location.pathname;
      const limite = performance.now() + limiteMs;
      let fim = Number.POSITIVE_INFINITY;
      (alvo as HTMLElement).click();
      await new Promise<void>((pronto, falha) => {
        const quadro = () => {
          amostrar();
          const agora = performance.now();
          if (fim === Number.POSITIVE_INFINITY && location.pathname !== origem) {
            fim = agora + janelaMs;
          }
          if (agora >= fim) pronto();
          else if (agora >= limite)
            falha(new Error(`navegação a partir de ${origem} não aconteceu`));
          else requestAnimationFrame(quadro);
        };
        requestAnimationFrame(quadro);
      });

      if (original) document.startViewTransition = original;
      return { ...medicao, viewTransitions };
    },
    { alvo, janelaMs, limiteMs },
  );
}

/** MUI date field: typing into the Day section advances through Month and Year. */
export async function digitarData(page: Page, dia: Locator, ddmmaaaa: string): Promise<void> {
  await dia.click();
  await page.keyboard.type(ddmmaaaa);
}

export class LoginPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'login.titulo');
  readonly email = () => el(this.page, 'login.email');
  readonly senha = () => el(this.page, 'login.senha');
  readonly entrar = () => el(this.page, 'login.entrar');
  readonly mostrarSenha = () => el(this.page, 'login.mostrar_senha');
  readonly google = () => el(this.page, 'login.google');
  readonly esqueci = () => el(this.page, 'login.esqueci');
  readonly criarConta = () => el(this.page, 'login.criar_conta');
  readonly credenciaisInvalidas = () => el(this.page, 'login.credenciais_invalidas');

  async abrir(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.titulo()).toBeVisible();
  }

  async entrarCom(email: string, senha: string): Promise<void> {
    await this.email().fill(email);
    await this.senha().fill(senha);
    await this.entrar().click();
  }
}

export class CadastroPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'cadastro.titulo');
  readonly email = () => el(this.page, 'cadastro.email');
  readonly nome = () => el(this.page, 'cadastro.nome');
  readonly sobrenome = () => el(this.page, 'cadastro.sobrenome');
  readonly username = () => el(this.page, 'cadastro.username');
  readonly dia = () => el(this.page, 'cadastro.dia');
  readonly senha = () => el(this.page, 'cadastro.senha');
  readonly confirmar = () => el(this.page, 'cadastro.confirmar');
  readonly criar = () => el(this.page, 'cadastro.criar');
  readonly entrar = () => el(this.page, 'cadastro.entrar');
  readonly requisitos = () => el(this.page, 'cadastro.requisitos');
  readonly sucesso = () => el(this.page, 'cadastro.sucesso');
  readonly usernameDisponivel = () => el(this.page, 'cadastro.username_disponivel');
  readonly usernameEmUso = () => el(this.page, 'cadastro.username_em_uso');
  readonly menorDeIdade = () => el(this.page, 'cadastro.menor_de_idade');
  readonly senhaFraca = () => el(this.page, 'cadastro.senha_fraca');

  async preencher(dados: {
    email: string;
    nome: string;
    sobrenome: string;
    username: string;
    nascimento: string;
    senha: string;
  }): Promise<void> {
    await this.email().fill(dados.email);
    await this.nome().fill(dados.nome);
    await this.sobrenome().fill(dados.sobrenome);
    await this.username().fill(dados.username);
    await expect(this.usernameDisponivel()).toBeVisible();
    await digitarData(this.page, this.dia(), dados.nascimento);
    await this.senha().fill(dados.senha);
    await this.confirmar().fill(dados.senha);
  }
}

export class EsqueciSenhaPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'esqueci.titulo');
  readonly email = () => el(this.page, 'esqueci.email');
  readonly enviar = () => el(this.page, 'esqueci.enviar');
  readonly voltar = () => el(this.page, 'esqueci.voltar');
  readonly confirmacao = () => el(this.page, 'esqueci.confirmacao');
  readonly reenviar = () => el(this.page, 'esqueci.reenviar');
}

export class RedefinirSenhaPage {
  constructor(readonly page: Page) {}

  readonly senha = () => el(this.page, 'reset.senha');
  readonly confirmar = () => el(this.page, 'reset.confirmar');
  readonly salvar = () => el(this.page, 'reset.salvar');
  readonly naoCoincidem = () => el(this.page, 'reset.nao_coincidem');
  readonly sucesso = () => el(this.page, 'reset.sucesso');
  readonly linkInvalido = () => el(this.page, 'reset.link_invalido');
  readonly solicitarNovo = () => el(this.page, 'reset.solicitar');
}

export class OnboardingPage {
  constructor(readonly page: Page) {}

  readonly titulo = () => el(this.page, 'onb.titulo');
  readonly nome = () => el(this.page, 'onb.nome');
  readonly sobrenome = () => el(this.page, 'onb.sobrenome');
  readonly username = () => el(this.page, 'onb.username');
  readonly dia = () => el(this.page, 'onb.dia');
  readonly continuar = () => el(this.page, 'onb.continuar');
  readonly usernameDisponivel = () => el(this.page, 'cadastro.username_disponivel');
}
