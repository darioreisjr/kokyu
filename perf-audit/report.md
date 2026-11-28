# Relatório final: auditoria de performance (`vercel-react-best-practices`)

Branch `perf/react-best-practices`, 17 commits sobre `develop` (`d6b5358`). Medições em 2026-11-28, mesma máquina e
mesmo método do `baseline.md`. Detalhe de cada achado em `findings.md`.

## 1. Antes × depois

### Bundle (JS do cliente, gzip nível 9)

| Métrica                                   |                                  Antes |                       Depois |       Variação |
| ----------------------------------------- | -------------------------------------: | ---------------------------: | -------------: |
| First Load JS, mediana das 96 rotas       |                               580,8 KB |                     466,1 KB |    **−19,7 %** |
| First Load JS, rota mais pesada           | 637,1 KB (`/app/ritmo-diario/revisao`) | 575,1 KB (`/app/metas/[id]`) |         −9,7 % |
| Layout raiz (`/`, `/_not-found`)          |                               377,9 KB |                     262,3 KB |        −30,6 % |
| `/app` (Respiração)                       |                               624,6 KB |                     446,9 KB |        −28,4 % |
| `/app/habitos`                            |                               587,8 KB |                     420,7 KB |        −28,4 % |
| `/app/treinamento`                        |                               582,7 KB |                     417,5 KB |        −28,3 % |
| `/app/ritmo-diario`                       |                               635,2 KB |                     516,3 KB |        −18,7 % |
| `/login`                                  |                               559,0 KB |                     474,3 KB |        −15,2 % |
| `/perfil/completar`                       |                               584,0 KB |                     526,8 KB |         −9,8 % |
| `/app/perfil`                             |                               582,5 KB |                     545,2 KB |         −6,4 % |
| Compartilhado por todas (`rootMainFiles`) |                               127,3 KB |                     127,3 KB |              0 |
| Maior chunk                               |           123,3 KB gzip / 403,8 KB raw |  82,7 KB gzip / 364,0 KB raw | −32,9 % (gzip) |
| **Soma de todos os chunks**               |               1489,1 KB (132 arquivos) |     2015,5 KB (191 arquivos) |    **+35,4 %** |

Nenhuma rota ficou maior. A soma de todos os chunks cresceu porque, sem os reexports inúteis, o Turbopack divide o
código em mais chunks específicos e duplica alguns módulos entre eles. O usuário baixa só os chunks da rota que abre,
então o número que pesa no carregamento é o First Load JS por rota. Quem navega por muitas seções numa mesma sessão
baixa um pouco mais no total (os chunks compartilhados continuam em cache).

### Lighthouse (mobile, mediana de 3 execuções)

| Rota               | Nota        | LCP               | TBT              | CLS             | TTI               |
| ------------------ | ----------- | ----------------- | ---------------- | --------------- | ----------------- |
| `/login`           | 70 → **76** | 5,28 → **4,69 s** | 401 → **286 ms** | 0,004 → 0,034 ¹ | 6,01 → **4,69 s** |
| `/create-account`  | 71 → 71     | 5,32 → 5,29 s     | 349 → 321 ms     | 0,000 → 0,000   | 5,97 → **5,29 s** |
| `/forgot-password` | 74 → **77** | 5,12 → **4,67 s** | 307 → **274 ms** | 0,000 → 0,020 ¹ | 5,49 → **4,67 s** |
| `/app`             | não medido  | não medido        | não medido       | não medido      | não medido        |
| `/app/habitos`     | não medido  | não medido        | não medido       | não medido      | não medido        |
| `/app/treinamento` | não medido  | não medido        | não medido       | não medido      | não medido        |

¹ O CLS extra vem do widget Turnstile (Cloudflare), inserido sem espaço reservado, que empurra o card centralizado.
Com o domínio da Cloudflare bloqueado no Lighthouse, o CLS de `/login` volta a 0,004 (2 execuções), igual ao baseline.
O deslocamento já existia (`/forgot-password` teve 0,020 numa das execuções do baseline). Com o JS menor, a hidratação
termina antes, o widget carrega antes e entra na janela que o Lighthouse mede. Correção proposta em `findings.md` (RD3);
ela muda o visual inicial, então aguarda decisão.

As rotas `/app/**` continuam sem medição: exigem o backend `kokyu-sam` e o Supabase locais, que não estavam rodando.

### Build

| Métrica                          |  Antes | Depois |
| -------------------------------- | -----: | -----: |
| `pnpm build` com `.next` apagado | 46,9 s | 42,1 s |

Uma execução de cada lado, então a diferença está dentro do ruído e não deve ser lida como ganho.

### Verificações

| Verificação                         | Antes                         | Depois                                                                                                                                                       |
| ----------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm typecheck`                    | ✅                            | ✅                                                                                                                                                           |
| `pnpm lint` (com as 3 regras novas) | ✅ 0 avisos                   | ✅ 0 avisos                                                                                                                                                  |
| `pnpm test`                         | ✅ 386 arquivos / 1813 testes | ✅ 387 arquivos / 1816 testes (+3 testes novos do `useScheduleShortcuts`)                                                                                    |
| `pnpm build`                        | ✅                            | ✅                                                                                                                                                           |
| Orçamento de bundle (`--budget`)    | —                             | ✅                                                                                                                                                           |
| `pnpm test:e2e`                     | não executado (sem backend)   | não executado (sem backend). O job `e2e` do CI roda contra o stack real ao abrir o PR                                                                        |
| `pnpm format:check`                 | não registrado no baseline    | Só falha em arquivos que não são desta branch: `e2e/.auth/user.json` (versionado e já fora do padrão antes) e `.agents/` (a skill instalada, não versionada) |

**Smoke visual** (`perf-audit/smoke-visual.mjs`, Playwright, desktop 1366×900 e mobile 390×844, incluindo a abertura do
DatePicker): as 12 screenshots das rotas públicas foram comparadas entre o build original e o final.
10 idênticas byte a byte. Em `desktop-create-account` aparecem 4 px que variam entre execuções do **mesmo** build
(ruído). Em `desktop-login` há 19 px de antialiasing na borda esquerda dos campos com diferença de 1/255 por canal.
Nenhum erro de console ou de página novo. A mudança de `sideEffects` sozinha deu 12/12 idênticas.
As páginas `/app/**` não puderam ser verificadas no navegador (sem backend). Ficam cobertas pelos testes unitários e
pelo job `e2e` do CI.

## 2. Achados por categoria

| Categoria    |    Encontrados |                                         Corrigidos |                                                                                             Adiados |
| ------------ | -------------: | -------------------------------------------------: | --------------------------------------------------------------------------------------------------: |
| `async-`     |              6 |                                          5 (A1–A5) |                                           1: A6, streaming do shell exige redesenhar o gate de auth |
| `bundle-`    |              5 | 3 (B1 `sideEffects`, B2 crop dialog lazy, B5 lint) |              2: B3 `motion`→`LazyMotion` (troca de API em 11 arquivos), B6 `zod` (troca de lib/API) |
| `server-`    |              0 |                                                  — |                                                                                                   — |
| `client-`    |              4 |                      2 (C1 listener, C2 try/catch) |       2: C3 versionar a chave do foco (perderia sessão em andamento), C4 SWR/React Query (lib nova) |
| `rerender-`  |              2 |                                         2 (R1, R2) |                                                                                                   — |
| `rendering-` |              3 |                                 1 (RD2 preconnect) | 2: RD1 script anti-flicker de preferências e RD3 espaço do Turnstile (ambos mudam o primeiro paint) |
| `js-`        |              2 |                                         2 (J1, J2) |                                                                                                   — |
| `advanced-`  | coberto por C1 |                                                  — |                                                                                                   — |
| **Total**    |         **22** |                                             **15** |                                                                                               **7** |

B4 (`date-fns` pela raiz) foi verificado e não precisa de ação: o Next 16 já aplica `optimizePackageImports` nele.

Nenhum `useMemo`/`useCallback`/`memo` novo foi adicionado. Nenhuma dependência nova foi instalada: o orçamento de bundle
usa um script próprio em vez de `size-limit` (que mede arquivos por glob e não sabe montar o First Load JS por rota do
Turbopack no Next 16), e o Lighthouse rodou via `npx`, sem entrar no `package.json`.

## 3. Regras N/A

| Regra                    | Motivo                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| `server-auth-actions`    | Não há Server Actions (`'use server'` não aparece no código)                                              |
| `server-cache-lru`       | Não há banco no servidor Next. Todo dado vem do backend por usuário, com `cache: 'no-store'` de propósito |
| `server-hoist-static-io` | Nenhum I/O de arquivo estático no servidor (fontes via `next/font`)                                       |

As outras 67 regras foram classificadas como APLICÁVEL ou ADAPTÁVEL. Lista completa com notas em `findings.md`.

## 4. Commits

| Commit    | Mensagem                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| `611d539` | docs(perf): baseline e achados da auditoria vercel-react-best-practices                                      |
| `56a36a0` | perf(async): busca as feature flags de navegação em paralelo com /me no layout de /app                       |
| `ecd3e78` | perf(async): carrega os 7 dias da semana em paralelo com Promise.all                                         |
| `0d598a1` | perf(async): busca o calendário externo junto com os adapters no getDaySchedule                              |
| `61ecde6` | perf(async): paraleliza leituras independentes nos adapters de hábitos e nutrição                            |
| `e307f79` | perf(bundle): declara sideEffects para o Turbopack descartar reexports não usados dos barrels internos       |
| `51f891c` | test(perf): smoke visual das rotas públicas para comparar builds                                             |
| `15a93c0` | perf(bundle): carrega o diálogo de recorte de avatar sob demanda com next/dynamic                            |
| `83d81df` | perf(client): registra o listener de atalhos da agenda uma vez com useEffectEvent                            |
| `e7ab991` | fix(client): protege o acesso ao localStorage do KokyuAppShell com try/catch                                 |
| `85b028e` | perf(rerender): default estável para excludeIds e Set no filtro do ExercisePickerDialog                      |
| `c15be68` | perf(rerender): inicialização lazy de estados derivados de new Date()                                        |
| `5d6b080` | perf(rendering): preconnect à origem da API no layout de /app                                                |
| `47cabfc` | fix(js): ordena cópias em vez de mutar o estado e o mock DB da inbox                                         |
| `0465c7a` | chore(lint): bloqueia imports de barrel do MUI e torna exhaustive-deps e no-unstable-nested-components erros |
| `ab63504` | ci: verifica o orçamento de tamanho do bundle após o build                                                   |
| `ba1a84c` | docs: seção Performance no AGENTS.md com as regras aplicáveis ao projeto                                     |

(mais o commit deste relatório)

## 5. Próximos passos que dependem de decisão

1. **Medir e validar `/app/**` com o stack real.** É onde está o produto e onde está a maior parte do ganho de bundle
   (−28 % em `/app`, `/app/habitos`, `/app/treinamento`), mas nada disso foi medido no Lighthouse nem visto no navegador.
   Abrir o PR dispara o job `e2e` do CI contra backend e Supabase reais. Vale também rodar o `run-lighthouse.mjs` com
   uma sessão logada.
2. **`zod` (B6).** É o maior bloco de código de aplicação no bundle das rotas com formulário. Opções: `zod/mini`
   (API funcional, menor, exige reescrever todos os schemas) ou carregar os schemas só nas telas de formulário.
3. **`motion` no shell (B3).** `LazyMotion` + `m` + `domAnimation` tira o `motion` completo do shell de toda página
   `/app` (o projeto não usa `layout` nem `drag`). Troca `motion.div` por `m.div` em 11 arquivos.
4. **Primeiro paint sem salto (RD1 + RD3).** Um script inline que aplica accent/contraste/tamanho de texto salvos antes
   da hidratação, e altura reservada para o Turnstile. Os dois mudam o que o usuário vê no primeiro frame (para melhor),
   por isso não entraram numa refatoração "sem mudança visual".
5. **Arquitetura de dados de `/app` (A6 + C4).** Hoje o shell inteiro espera `/me`, e as páginas buscam dados em
   `useEffect` sem cache. Quando os mocks virarem API real, adotar SWR ou React Query (dedup e cache) e mover o gate de
   perfil para permitir streaming com Suspense passam a valer a pena.

Ponto de atenção na mudança de `sideEffects`: ela vale para o projeto inteiro. Se algum dia um módulo precisar ser
importado só pelo efeito colateral (registrar algo, polyfill), ele precisa entrar na lista do `package.json`, senão o
Turbopack pode descartá-lo. Isso está documentado no `AGENTS.md`.
