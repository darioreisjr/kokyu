import { execSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';

/**
 * Test accounts, created in the LOCAL Supabase only (the backend seed is
 * empty on purpose). Keys come from the environment (CI exports them from
 * `supabase status`); locally they are read from `supabase status` in the
 * kokyu-sam repo (KOKYU_BACKEND_DIR, default ../kokyu-sam). Any URL that
 * isn't 127.0.0.1/localhost is refused.
 *
 * Every spec that changes or revokes an account (logout signs out every
 * session, recovery changes the password, onboarding completes the profile)
 * creates its own with `criarConta()`, so specs stay independent and can run
 * in parallel. Admin password updates also revoke sessions — never reset the
 * shared account while other specs are running.
 */
export const SUPABASE_URL = process.env.E2E_SUPABASE_URL ?? 'http://127.0.0.1:54321';
export const API_URL = process.env.E2E_API_URL ?? 'http://localhost:3000/api/v1';
export const MAILPIT_URL = process.env.E2E_MAILPIT_URL ?? 'http://127.0.0.1:54324';

/** Signed-in session of the shared complete-profile account (git-ignored). */
export const SESSAO_COMPLETA = 'tests/e2e/.auth/completo.json';
export const COMPLETO_USERNAME = 'pw_completo';

export interface Conta {
  email: string;
  senha: string;
  username: string | null;
}

function garantirLocal(url: string): void {
  const host = new URL(url).hostname;
  if (host !== '127.0.0.1' && host !== 'localhost') {
    throw new Error(`e2e accounts only run against a local Supabase, got ${url}`);
  }
}

let chavesCache: { anon: string; service: string } | null = null;

function chaves(): { anon: string; service: string } {
  if (chavesCache) return chavesCache;
  garantirLocal(SUPABASE_URL);
  const anon = process.env.E2E_SUPABASE_ANON_KEY;
  const service = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY;
  if (anon && service) {
    chavesCache = { anon, service };
    return chavesCache;
  }
  const backend = process.env.KOKYU_BACKEND_DIR ?? path.resolve('..', 'kokyu-sam');
  const saida = execSync('pnpm exec supabase status -o json', {
    cwd: backend,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  const status = JSON.parse(saida.slice(saida.indexOf('{'), saida.lastIndexOf('}') + 1)) as {
    API_URL: string;
    ANON_KEY: string;
    SERVICE_ROLE_KEY: string;
  };
  garantirLocal(status.API_URL);
  chavesCache = { anon: status.ANON_KEY, service: status.SERVICE_ROLE_KEY };
  return chavesCache;
}

async function req(
  metodo: string,
  url: string,
  chave: string,
  corpo?: unknown,
  bearer?: string,
): Promise<{ status: number; json: Record<string, unknown> }> {
  const resposta = await fetch(url, {
    method: metodo,
    headers: {
      apikey: chave,
      Authorization: `Bearer ${bearer ?? chave}`,
      'Content-Type': 'application/json',
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  return { status: resposta.status, json: texto ? JSON.parse(texto) : {} };
}

/** Local Supabase policy: 12+ chars with lower, upper, digit and symbol. */
export function novaSenha(): string {
  return `Aa1!${randomBytes(9).toString('base64url')}`;
}

export function sufixo(): string {
  return `${Date.now().toString(36)}${randomBytes(2).toString('hex')}`;
}

async function completarPerfil(email: string, senha: string, username: string): Promise<void> {
  const { anon } = chaves();
  const sessao = await req('POST', `${SUPABASE_URL}/auth/v1/token?grant_type=password`, anon, {
    email,
    password: senha,
  });
  if (sessao.status !== 200) throw new Error(`sign-in ${email}: ${sessao.status}`);
  const perfil = await req(
    'POST',
    `${API_URL}/profile/complete`,
    anon,
    { firstName: 'Teste', lastName: 'E2E', username, birthDate: '1990-01-01' },
    sessao.json.access_token as string,
  );
  // 201 on first completion; 409 when the profile was already complete.
  if (perfil.status !== 201 && perfil.status !== 409) {
    throw new Error(`profile ${email}: ${perfil.status}`);
  }
}

/** A brand-new confirmed account, with or without a completed profile. */
export async function criarConta({ completo }: { completo: boolean }): Promise<Conta> {
  const { service } = chaves();
  const s = sufixo();
  const conta: Conta = {
    email: `pw-${s}@example.com`,
    senha: novaSenha(),
    username: completo ? `pw_${s}` : null,
  };
  const r = await req('POST', `${SUPABASE_URL}/auth/v1/admin/users`, service, {
    email: conta.email,
    password: conta.senha,
    email_confirm: true,
  });
  if (r.status !== 200 && r.status !== 201) throw new Error(`create ${conta.email}: ${r.status}`);
  if (conta.username) await completarPerfil(conta.email, conta.senha, conta.username);
  return conta;
}

/**
 * The shared complete-profile account used through `SESSAO_COMPLETA`. Created
 * once; its password is reset only when it no longer works (the reset revokes
 * every session of the account).
 */
export async function contaCompleta(senhaConhecida?: string): Promise<Conta> {
  const { anon, service } = chaves();
  const email = 'pw-completo@example.com';
  const lista = await req('GET', `${SUPABASE_URL}/auth/v1/admin/users?per_page=1000`, service);
  const usuarios = (lista.json.users ?? []) as Array<{ id: string; email: string }>;
  const existente = usuarios.find((u) => u.email === email);
  let senha = senhaConhecida ?? novaSenha();
  if (!existente) {
    await req('POST', `${SUPABASE_URL}/auth/v1/admin/users`, service, {
      email,
      password: senha,
      email_confirm: true,
    });
  } else {
    const teste = await req('POST', `${SUPABASE_URL}/auth/v1/token?grant_type=password`, anon, {
      email,
      password: senha,
    });
    if (teste.status !== 200) {
      senha = novaSenha();
      await req('PUT', `${SUPABASE_URL}/auth/v1/admin/users/${existente.id}`, service, {
        password: senha,
        email_confirm: true,
      });
    }
  }
  await completarPerfil(email, senha, COMPLETO_USERNAME);
  return { email, senha, username: COMPLETO_USERNAME };
}

interface MensagemMailpit {
  ID: string;
}

async function mensagens(email: string): Promise<MensagemMailpit[]> {
  const r = await fetch(
    `${MAILPIT_URL}/api/v1/search?query=to:${encodeURIComponent(email)}&limit=10`,
  );
  return ((await r.json()) as { messages: MensagemMailpit[] }).messages;
}

/** Ids already in the mailbox — call BEFORE the action (the Docker VM clock may drift). */
export async function idsMailpit(email: string): Promise<Set<string>> {
  try {
    return new Set((await mensagens(email)).map((m) => m.ID));
  } catch {
    return new Set();
  }
}

/** Link from the newest message to `email` (not in `ignorar`) that contains `contem`. */
export async function linkMailpit(
  email: string,
  contem: string,
  ignorar: Set<string>,
  timeoutMs = 20_000,
): Promise<string | null> {
  const fim = Date.now() + timeoutMs;
  while (Date.now() < fim) {
    try {
      for (const m of await mensagens(email)) {
        if (ignorar.has(m.ID)) continue;
        const r = await fetch(`${MAILPIT_URL}/api/v1/message/${m.ID}`);
        const corpo = (await r.json()) as { HTML?: string; Text?: string };
        const links = (corpo.HTML ?? corpo.Text ?? '').match(/https?:\/\/[^\s"'<>]+/g) ?? [];
        const link = links.map((l) => l.replaceAll('&amp;', '&')).find((l) => l.includes(contem));
        if (link) return link;
      }
    } catch {
      // Mailpit doesn't have the message yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return null;
}
