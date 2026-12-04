import { expect, type Locator, type Page } from '@playwright/test';

import { el } from '../support/seletores';

/**
 * Navigating between auth screens renders the incoming screen twice for
 * ~400ms (AuthTransition's exit animation receives the new children), so
 * wait until a single copy is left before interacting.
 */
export async function unico(locator: Locator): Promise<Locator> {
  await expect(locator).toHaveCount(1);
  return locator;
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
    await expect(await unico(this.titulo())).toBeVisible();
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
