# Mapa de fluxos — Kokyu (frontend)

Gerado na Fase 1 do reconhecimento (2026-11-29). Fonte: `src/app/**`, `src/proxy.ts`,
`src/app/app/layout.tsx`, `GET /api/v1/feature-flags/navigation` do backend local.

## Stack e ambiente

| Item              | Valor                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | Next.js 16.3 (App Router, Turbopack), React 19, MUI 9, react-hook-form + zod/mini, SWR                                                        |
| Auth              | Supabase Auth via `@supabase/ssr` (cookies), Google OAuth + e-mail/senha, Turnstile (CAPTCHA)                                                 |
| Backend           | `kokyu-sam` (NestJS) em `../kokyu-sam`, prefixo `/api/v1`                                                                                     |
| Portas            | front `3001` (`pnpm dev`) ou `3100` (`next start`, usado pela suíte); API `3000`; Supabase `54321`; Mailpit `54324`                           |
| Roteamento        | App Router. `src/proxy.ts` (middleware) faz os redirects de sessão; `src/app/app/layout.tsx` faz o gate de perfil completo e de feature flags |
| Testes existentes | Vitest (unit), Playwright TS em `e2e/*.spec.ts` (18 specs, 94 testes), job `e2e` no CI                                                        |

Variáveis: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL`,
`NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Para automação o build usa a chave de teste do Turnstile que
sempre passa (`1x00000000000000000000AA`), igual ao CI; o Supabase local não exige captcha.

## Regras de roteamento (do código)

1. `/` → `/app` com sessão, `/login` sem sessão (proxy).
2. `/app/**` sem sessão → `/login` (proxy + layout).
3. `/login`, `/create-account`, `/forgot-password` com sessão → `/app` (`/reset-password` é exceção).
4. `/app/**` com perfil incompleto → `/perfil/completar?returnTo=<rota>`.
5. `/perfil/completar` com perfil completo → `/app`; sem sessão → `/login`.
6. Seção com feature flag desligada → `/app` (server-side).
7. Falha do backend em `/me` → tela `SessionCheckError` (sem redirect).
8. `/auth/callback?code=…` troca o código pela sessão; erro → `/login?error=auth_callback_failed`.

## Feature flags no backend local

`respiracao`, `tempo-livre` e `perfil` estão **ligadas**. `missoes`, `ritmo-diario`,
`nutricao`, `habitos`, `metas` e `configuracoes` estão **desligadas** (constante
`NAVIGATION_FEATURE_FLAGS` no backend). Os módulos desligados usam mocks em memória no front e
não são alcançáveis pela UI nem por URL: só dá para testar o redirect de bloqueio.

`treinamento` está ligada na branch `feat/liberar-treinamento` do kokyu-sam e desligada na
`develop`. Os testes leem a flag do backend (`GET /feature-flags/navigation`): com ela ligada
rodam `tests/e2e/treinamento.spec.ts` e o F16; com ela desligada, o redirect de bloqueio. O
módulo ainda lê um mock em memória no navegador (o que se cria some no reload), e a home não
mostra treinos reais: os dois ficam pendentes até a feature usar a API.

## Rotas

Legenda de acesso: **P** pública, **A** só deslogado (com sessão redireciona), **L** exige login e
perfil completo, **O** exige login com perfil incompleto, **F** bloqueada por flag (redireciona).

| Rota                                        | Acesso | Observação                                                                        |
| ------------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| `/`                                         | P      | redirect                                                                          |
| `/login`                                    | A      | e-mail/senha, Google, link de recuperação e de cadastro                           |
| `/create-account`                           | A      | cadastro com nome, usuário, nascimento, e-mail, senha, Turnstile                  |
| `/forgot-password`                          | A      | envio de e-mail de recuperação, cooldown de reenvio                               |
| `/reset-password`                           | P*     | precisa de sessão de recuperação (vinda de `/auth/callback`)                      |
| `/auth/callback`                            | P      | route handler (PKCE)                                                              |
| `/perfil/completar`                         | O      | onboarding                                                                        |
| `/app`                                      | L      | Respiração (home)                                                                 |
| `/app/perfil`                               | L      | perfil, avatar (upload + recorte)                                                 |
| `/app/tempo-livre`                          | L      | visão geral, captura rápida, "O que cabe agora?"                                  |
| `/app/tempo-livre/para-depois`              | L      | caixa de entrada de itens                                                         |
| `/app/tempo-livre/biblioteca`               | L      | itens organizados                                                                 |
| `/app/tempo-livre/planejamento`             | L      | planos                                                                            |
| `/app/tempo-livre/planejamento/nova`        | L      | novo plano                                                                        |
| `/app/tempo-livre/planejamento/[id]/editar` | L      | dinâmica                                                                          |
| `/app/tempo-livre/historico`                | L      |                                                                                   |
| `/app/tempo-livre/hobbies`                  | L      |                                                                                   |
| `/app/tempo-livre/hobbies/novo`             | L      |                                                                                   |
| `/app/tempo-livre/lugares`                  | L      |                                                                                   |
| `/app/tempo-livre/notas`                    | L      |                                                                                   |
| `/app/tempo-livre/notas/nova`               | L      |                                                                                   |
| `/app/tempo-livre/notas/[id]/editar`        | L      | dinâmica                                                                          |
| `/app/tempo-livre/item/[id]`                | L      | dinâmica (id inexistente = caso de erro)                                          |
| `/app/tempo-livre/item/[id]/editar`         | L      | dinâmica                                                                          |
| `/app/missoes/**` (13 rotas)                | F      | inbox, próximas, aguardando, backlog, concluídas, revisão, projetos, nova, `[id]` |
| `/app/ritmo-diario/**` (7 rotas)            | F      | calendário, foco, inbox, revisão, rotinas, semana                                 |
| `/app/treinamento/**` (17 rotas)            | F/L    | programas, treinos, exercícios, sessão, histórico, progresso, recuperação         |
| `/app/nutricao/**` (8 rotas)                | F      | receitas, planejamento, compras, despensa                                         |
| `/app/habitos/**` (13 rotas)                | F      | rotinas, calendário, progresso, revisões, arquivados                              |
| `/app/metas/**` (9 rotas)                   | F      | check-ins, concluídas, em andamento, histórico, planejamento                      |
| `/app/configuracoes`                        | F      | (inclui tema/idioma, por isso troca de tema não é testável)                       |
| qualquer rota desconhecida                  | P      | 404 "Respiração Perdida"                                                          |

## Fluxos

| #   | Fluxo                                                   | Prioridade | Pré-condições                 | O que cobre                                                                                                                                                     |
| --- | ------------------------------------------------------- | ---------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01 | Proteção de rotas e redirects                           | crítico    | deslogado e logado            | regras 1, 2, 3, 6; deep link protegido                                                                                                                          |
| F02 | Login                                                   | crítico    | usuário completo              | caminho feliz, vazio, e-mail inválido, senha errada, mostrar senha, persistência após reload, voltar/avançar                                                    |
| F03 | Cadastro + confirmação por e-mail + onboarding          | crítico    | Mailpit acessível             | validações (vazio, <18 anos, senha fraca), cadastro, link do e-mail, `/perfil/completar`, chegada em `/app`                                                     |
| F04 | Gate de perfil incompleto                               | crítico    | usuário com perfil incompleto | deep link `/app/tempo-livre` → `/perfil/completar?returnTo=…` → volta à rota pedida                                                                             |
| F05 | Logout                                                  | crítico    | usuário dedicado              | sair, sessão destruída, `/app` volta a exigir login, botão voltar não reabre a área logada                                                                      |
| F06 | Recuperação de senha                                    | crítico    | Mailpit                       | validações, envio, e-mail recebido, link, `/reset-password`, nova senha, login com ela                                                                          |
| F07 | Respiração (home)                                       | alto       | logado                        | renderização, seções, personalização                                                                                                                            |
| F08 | Perfil                                                  | alto       | logado                        | carregar, editar nome, validar idade, persistência após reload, descartar, avatar (recortar, cancelar, salvar e remover com persistência; também no onboarding) |
| F09 | Tempo Livre — captura e organização                     | alto       | logado                        | captura rápida, Para depois, organizar, Biblioteca, detalhe do item, edição do item (status, duração, tags), item inexistente                                   |
| F10 | Tempo Livre — Notas (CRUD)                              | alto       | logado                        | criar, validar vazio, editar, persistir, arquivar                                                                                                               |
| F11 | Tempo Livre — Planejamento, Hobbies, Lugares, Histórico | médio      | logado                        | criação e listagem em cada sub-rota; edição e arquivamento de plano; "O que cabe agora?" com filtros; nota e Histórico                                          |
| F12 | Navegação do app shell                                  | médio      | logado                        | sidebar desktop, drawer mobile, item ativo, módulos bloqueados                                                                                                  |
| F13 | 404                                                     | médio      | nenhum                        | rota desconhecida, CTA de volta                                                                                                                                 |
| F14 | Responsivo (overflow horizontal)                        | médio      | logado e deslogado            | todas as rotas acessíveis em 390×844                                                                                                                            |
| F15 | Flags na navegação client-side                          | alto       | logado                        | home sem atalho para módulo bloqueado, sidebar com módulos bloqueados desabilitados                                                                             |
| F16 | Treinamento                                             | alto       | logado; flag `treinamento`    | sidebar, biblioteca de exercícios, deep link de novo programa, home mostra o treino planejado (sem reload: dados em memória); com a flag desligada, o redirect  |

Fluxos críticos (F01–F06) rodam em desktop 1440×900 e mobile 390×844.

Na suíte `tests/e2e`, F08 (avatar) e F09/F11 (edição e sugestões, #42) ficam em `perfil-avatar.spec.ts` e `tempo-livre.spec.ts`; o avatar roda também no mobile.

### Fora do alcance

- Login com Google (OAuth real de terceiros, sem provedor local).
- Módulos bloqueados por flag: só o redirect é testável.
- Treinamento: persistência e home com dados reais (o módulo ainda usa mock em memória).
- Treinamento em Firefox, WebKit e tablet: o antigo `e2e/training.spec.ts` rodava nesses projetos;
  `tests/e2e/treinamento.spec.ts` roda só em `e2e-desktop` (o caso mobile emula 390×844 no Chromium).
- Troca de tema e idioma: ficam em `/app/configuracoes`, que está bloqueada.
- PWA/offline: não há service worker nem manifest de PWA no projeto.
