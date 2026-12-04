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

## 6. Segunda rodada (branch `perf/followups`)

Itens decididos depois do PR #19. Comparação contra o `develop` após o merge do #19.

### Bundle (First Load JS, gzip)

| Rota                                 | Depois do #19 | Depois da 2ª rodada | Variação |
| ------------------------------------ | ------------: | ------------------: | -------: |
| Mediana das 96 rotas                 |      466,1 KB |            451,1 KB |   −3,2 % |
| Rota mais pesada (`/app/metas/[id]`) |      575,1 KB |            560,0 KB |   −2,6 % |
| Layout raiz (`/`)                    |      262,3 KB |            247,1 KB |   −5,8 % |
| `/app`                               |      446,9 KB |            431,7 KB |   −3,4 % |
| `/app/habitos`                       |      420,7 KB |            405,5 KB |   −3,6 % |
| `/login`                             |      474,3 KB |            459,2 KB |   −3,2 % |
| Soma de todos os chunks              |     2015,5 KB |           2001,2 KB |   −0,7 % |

Nenhuma rota cresceu. Contra o baseline original (`d6b5358`), a mediana foi de 580,8 para 451,1 KB (−22,3 %).
Orçamento do CI recalibrado para a nova medição + 5 % (`bundle-budget.json`).

### Lighthouse (mobile, mediana de 3 execuções)

| Rota               | Nota | LCP    | TBT    | CLS               |
| ------------------ | ---- | ------ | ------ | ----------------- |
| `/login`           | 76   | 4,71 s | 295 ms | **0,034 → 0,005** |
| `/create-account`  | 72   | 5,28 s | 354 ms | 0,000             |
| `/forgot-password` | 76   | 4,83 s | 268 ms | **0,020 → 0,000** |

Dados em `lighthouse-followups.json`. Nota, LCP e TBT ficaram dentro da variação entre execuções em relação ao #19; o
ganho desta rodada nas rotas públicas é o CLS.

### Mudanças visuais intencionais

- **Turnstile:** o container reserva a altura final do widget (72,6 px) desde o primeiro paint. Com o widget carregado o
  layout é idêntico ao anterior (mesma altura medida local e em produção); antes do script chegar, aparece o espaço
  vazio onde ele vai entrar, em vez de o card crescer depois.
- **Preferências:** quem salvou tamanho de texto, densidade, sublinhado de links ou foco reforçado vê esses ajustes desde o
  primeiro paint (antes: padrão até a hidratação). Sem preferências salvas, nada muda. Accent e cores de contraste
  continuam aplicados na hidratação (vêm do tema MUI em JS).

### Validação

- Smoke visual (`smoke-visual.mjs`), com reduced motion e com animação completa (`SMOKE_MOTION=full`), incluindo a
  navegação `/login` → `/create-account`: a troca para `framer-motion` + `LazyMotion` não muda nenhum pixel acima do
  limiar (as diferenças de até 7 px na brasa animada da 404 aparecem também entre duas execuções do mesmo build).
- As telas com Turnstile mudam só pelo espaço reservado, como descrito acima; 404 e `/reset-password` idênticas.
- Script de preferências verificado no navegador: com "texto grande" salvo, `data-kokyu-text-size="large"` já está no
  `<html>` quando o `<body>` começa a ser lido (fonte raiz 18 px desde o primeiro paint), sem erro de hidratação.

### Commits

| Commit    | Mensagem                                                                                    |
| --------- | ------------------------------------------------------------------------------------------- |
| `ef18724` | perf(rendering): reserva a altura do widget Turnstile para eliminar o salto do card de auth |
| `478e5f6` | perf(bundle): troca motion por framer-motion e usa m + LazyMotion com domAnimation          |
| `96676e1` | chore(lint): bloqueia motion/react e o componente motion completo                           |
| `4d4695d` | test(perf): smoke cobre navegação entre telas de auth e modo com animação completa          |
| `17df49d` | perf(rendering): aplica as preferências visuais salvas no <html> antes do primeiro paint    |
| `ed1b615` | fix(client): versiona a sessão de foco salva e migra o formato antigo                       |
| `fc3b31f` | chore: versiona a skill vercel-react-best-practices usada na auditoria                      |

### Roadmap (adiado por decisão)

1. **`zod` → `zod/mini`** (B6): maior bloco restante nas telas com formulário; reescreve todos os schemas.
2. **SWR ou React Query** (C4): quando os mocks virarem API real.
3. **Streaming do shell de `/app`** (A6): exige redesenhar o gate de `/me` para decidir o redirect sem bloquear a UI.
4. **Accent e contraste antes do primeiro paint** (resto do RD1): gerar o tema MUI como CSS vars por atributo
   (`data-kokyu-accent`/`-contrast`) para o script de boot poder aplicá-los.

## 7. Produção

Release `54d4c11` (PR #21), servido em produção por **https://kokyu.darioreis.dev** desde 2026-11-28. Smoke no deploy do release: rotas públicas sem erros novos
de console ou de página, container do Turnstile com 72,59 px e preferências salvas aplicadas antes do primeiro paint.

### Lighthouse: deploy anterior × deploy do release (rotas públicas, mobile, mediana de 3 execuções)

Comparação feita nas URLs de deploy da Vercel, não no domínio de produção: "antes" é o deploy que estava em produção
antes do release (`kokyu-m08qx85bc.vercel.app`, imutável), "depois" é o deploy do release (`kokyu-9s2s2nizh.vercel.app`).
Mesmo código e infraestrutura que o domínio real, mas outro hostname: é a única forma de medir o "antes" depois que o
domínio passou a apontar para o release. As duas medições foram feitas na mesma sessão, da mesma máquina, pela internet.

| Rota               | Nota    | LCP               | TBT            | CLS               | TTI               |
| ------------------ | ------- | ----------------- | -------------- | ----------------- | ----------------- |
| `/login`           | 69 → 67 | 5,26 → **4,66 s** | 392 → 552 ms ¹ | 0,000 → 0,000     | 6,03 → **4,66 s** |
| `/create-account`  | 62 → 64 | 5,34 → **4,96 s** | 628 → 631 ms   | **0,037 → 0,000** | 6,03 → **4,96 s** |
| `/forgot-password` | 67 → 69 | 4,96 → **4,51 s** | 530 → 539 ms   | 0,000 → 0,000     | 5,97 → **4,51 s** |

¹ O TBT do `/login` sobe por causa do script do Turnstile (Cloudflare), que passa a executar dentro da janela medida
porque a página hidrata antes. Com o domínio da Cloudflare bloqueado, 5 execuções de cada lado: TBT mediano
**613 → 561 ms** e LCP **5,11 → 4,51 s**. O trabalho do próprio app diminuiu; o tempo até a página ficar
interativa (TTI) caiu em todas as rotas. O TBT varia bastante entre execuções (faixas de 361–663 ms antes e
483–642 ms depois), então diferenças pequenas não são conclusivas. Dados em `lighthouse-prod-before.json` e
`lighthouse-prod-after.json`.

### Lighthouse no domínio de produção (`kokyu.darioreis.dev`, depois do release)

| Rota               | Nota | LCP    | TBT    | CLS   | TTI    |
| ------------------ | ---- | ------ | ------ | ----- | ------ |
| `/login`           | 71   | 4,66 s | 420 ms | 0,005 | 4,66 s |
| `/create-account`  | 71   | 4,89 s | 407 ms | 0,000 | 4,90 s |
| `/forgot-password` | 75   | 4,51 s | 334 ms | 0,000 | 4,51 s |

Mediana de 3 execuções; dados em `lighthouse-prod-domain.json`. Os valores batem com os do deploy do release na tabela
anterior (LCP e CLS iguais; TBT dentro da variação entre execuções).

### Rotas `/app` em produção (`kokyu.darioreis.dev`, depois do release)

Medido com uma sessão real: o login foi feito à mão num Chrome comum (o Turnstile de produção mostra o desafio
interativo para navegador automatizado), e o Lighthouse se conectou a esse Chrome pela porta de depuração
(`LH_PORT` em `run-lighthouse.mjs`). O reset de storage do Lighthouse preserva os cookies da sessão, então cada
execução é a frio, mas autenticada; o script aborta se a rota terminar redirecionada.

| Rota                | Nota | LCP    | TBT    | CLS   | TTI    |
| ------------------- | ---- | ------ | ------ | ----- | ------ |
| `/app` (Respiração) | 68   | 5,26 s | 475 ms | 0,023 | 5,26 s |
| `/app/tempo-livre`  | 89   | 2,86 s | 263 ms | 0,000 | 4,65 s |
| `/app/perfil`       | 82   | 3,46 s | 304 ms | 0,000 | 5,27 s |

Mediana de 3 execuções; dados em `lighthouse-prod-app.json`. Foram medidas as seções liberadas em produção:
`/app/habitos` e `/app/treinamento` estão bloqueadas pelas feature flags e redirecionam para `/app`.

Não há "antes" para essas rotas no domínio real (ele já aponta para o release, e os deploys `*.vercel.app` não
servem para `/app`: o login e o backend só funcionam em `kokyu.darioreis.dev`). A comparação delas é a do bundle:
First Load JS de `/app` 624,6 → 431,7 KB gzip (−31 %).

**Achado novo:** `/app` tem um layout shift estável de 0,023 num bloco do conteúdo da Respiração
(`main > div > div.MuiStack-root > div.MuiBox-root`), provavelmente o conteúdo entrando no lugar do estado de
carregamento com outra altura. Não corrigido nesta rodada; entra no roadmap abaixo.

### Roadmap atualizado

1. **CLS da Respiração (`/app`):** reservar a altura do bloco que entra depois do carregamento (mesmo padrão do Turnstile).
2. **`zod` → `zod/mini`** (B6).
3. **SWR ou React Query** (C4), quando os mocks virarem API real.
4. **Streaming do shell de `/app`** (A6).
5. **Accent e contraste antes do primeiro paint** (resto do RD1).

## 8. Roadmap concluído (blocos 1 e 2)

Itens do roadmap da seção 7, decididos em 2026-11-28 e publicados em dois releases: bloco 1 (PR #24, release #25)
e bloco 2 (PR #26, release #27). Medições em produção (`kokyu.darioreis.dev`), Lighthouse mobile, mediana de 3
execuções; rotas `/app` com sessão real (login manual + `LH_PORT`).

### Status de cada item

| Item                              | Resultado                                                                                                                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fontes no build                   | **Feito.** `next/font/google` substituído pelas mesmas 48 regras `@font-face` e 25 arquivos servidos de `public/fonts` (cache imutável, mesmo preload). Screenshots idênticos pixel a pixel; o build não depende mais do Google Fonts (que derrubou 2 deploys)                      |
| CLS da Respiração                 | **Feito.** Skeleton do card Agora com a altura do conteúdo, e a lista de seções montada de novo quando os dados chegam. Corrigir só o card fez o CLS subir de 0,023 para 0,036 no release 1 (dois saltos opostos deixaram de se compensar); com a remontagem, **0,000** em produção |
| Accent e contraste antes do paint | **Feito.** Variáveis CSS de cada combinação accent × contraste × esquema geradas do próprio `createKokyuTheme` (1,1 KB gzip). Com os scripts do app bloqueados, a produção anterior pintava a cor padrão nas 5 combinações não padrão; agora as 6 testadas saem certas              |
| `zod` → `zod/mini`                | **Feito.** 33 schemas convertidos por codemod; mensagens de validação idênticas às do zod clássico (conferidas em login e cadastro). Rotas com formulário −67 KB gzip                                                                                                               |
| Cache de requisições              | **Feito com SWR** nos 11 hooks de Tempo Livre. Aba já visitada abre sem skeleton; escrita invalida tudo e não gera busca duplicada. Custo: +5,8 a 6,3 KB em Notas, Planejamento e Histórico (a biblioteca)                                                                          |
| Streaming do shell de `/app`      | **Encerrado com dados.** O gate (`/me` + flags, em paralelo) custa ~133–164 ms no servidor, renderização incluída; frontend e backend na mesma região (`iad1`). Ganho máximo de ~150 ms no primeiro byte, contra o risco de mostrar o shell a quem vai ser redirecionado            |
| Teste do `CustomDatesPicker`      | **Corrigido** (achado no caminho): falhava todo dia entre 21h e meia-noite no fuso do Brasil                                                                                                                                                                                        |

### Bundle (First Load JS, gzip)

|                      | Baseline (`d6b5358`) | Após #19/#20 |                Final |
| -------------------- | -------------------: | -----------: | -------------------: |
| Mediana das 96 rotas |             580,8 KB |     451,1 KB | **417,9 KB (−28 %)** |
| Rota mais pesada     |             637,1 KB |     560,0 KB | **503,1 KB (−21 %)** |
| `/login`             |             559,0 KB |     459,2 KB | **390,8 KB (−30 %)** |
| `/app`               |             624,6 KB |     431,7 KB | **432,0 KB (−31 %)** |
| `/app/perfil`        |             582,5 KB |     530,2 KB | **463,5 KB (−20 %)** |

Orçamento do CI recalibrado para a medição final + 5 % (`bundle-budget.json`).

### Lighthouse em produção

| Rota                | Antes do roadmap                 | Final                                |
| ------------------- | -------------------------------- | ------------------------------------ |
| `/app` (Respiração) | nota 68 · LCP 5,26 s · CLS 0,023 | **nota 85 · LCP 3,16 s · CLS 0,000** |
| `/app/tempo-livre`  | nota 89 · LCP 2,86 s · CLS 0     | nota 90 · LCP 2,86 s · CLS 0         |
| `/app/perfil`       | nota 82 · LCP 3,46 s · CLS 0     | nota 83 · LCP 3,76 s · CLS 0         |
| `/login`            | nota 71 · LCP 4,66 s · CLS 0,005 | **nota 79 · LCP 4,21 s** · CLS 0,005 |
| `/create-account`   | nota 71 · LCP 4,89 s             | **nota 74 · LCP 4,67 s**             |
| `/forgot-password`  | nota 75 · LCP 4,51 s             | **nota 79 · LCP 4,21 s**             |

"Antes do roadmap" é a produção depois do PR #21 (seção 7). O LCP de `/app/perfil` oscilou entre 3,46 e 3,91 s
nas duas rodadas; a diferença está dentro da variação entre execuções. Dados em `lighthouse-prod-app-b1.json`
(após o bloco 1), `lighthouse-prod-app-b2.json` e `lighthouse-prod-domain-b2.json` (finais).

### Roadmap

Nenhum item pendente. Fica como observação para o futuro: o LCP das rotas `/app` continua dominado pelo JS do
cliente e pelos dados buscados no navegador; o próximo passo natural, quando os mocks virarem API real, é levar a
busca inicial de dados para o servidor.

## 9. Dados iniciais no servidor: Tempo Livre (#30)

Primeira tela migrada da issue #30 (branch `perf/dados-iniciais-servidor`). Tempo Livre é a única feature de
`/app` que já lê a API real; as demais continuam com mocks em memória e seguem bloqueadas.

### O que mudou

- `app/app/tempo-livre/layout.tsx` busca `GET /leisure/items` no servidor
  (`initialLeisureData.server.ts`, via `apiFetchServer`) e entrega a lista ao SWR como `fallback`
  (`LeisureInitialData`). Para depois, Biblioteca, Lugares e Hobbies pintam os itens no HTML, sem skeleton; o
  SWR revalida depois da hidratação, como antes.
- **Chave e versão:** o `fallback` usa a mesma chave de `useLeisureSWR(leisureKeys.items)` com a versão inicial
  (`INITIAL_LEISURE_DATA_VERSION`, em `constants/leisureSwrKeys.ts`). Depois de qualquer escrita a versão muda e
  o dado do servidor não aparece mais.
- **Falha não quebra a página:** sem sessão, erro do backend ou mais de 1,5 s
  (`INITIAL_LEISURE_DATA_TIMEOUT_MS`), a lista vem `null` e as telas voltam a buscar no navegador.
- **Sem waterfall:** o layout de Tempo Livre renderiza em paralelo com o de `/app` (`/me` + flags). O token da
  sessão (`getServerAccessToken`) fica em `React.cache`, então os dois leem o cookie uma vez por requisição.
- **`await` com timeout, sem `<Suspense>`:** todas as telas abaixo do layout precisam da lista no primeiro paint.
  Com streaming, o HTML chegaria com o skeleton do mesmo jeito.

### Limites

- **Hoje** (`/app/tempo-livre`) também usa o plano do dia (`planForDate`), cuja chave depende da data no fuso do
  navegador. Buscá-lo no servidor arriscaria divergência na hidratação perto da meia-noite, então ele continua no
  cliente: Hoje mostra o skeleton até o plano chegar, mas a lista de itens já está em cache.
- **Navegação client-side:** entrar em Tempo Livre vindo de outra seção espera a lista no servidor (até 1,5 s)
  antes de trocar a tela, em vez de trocar na hora e mostrar o skeleton.
- **Perfil:** já resolvido antes desta mudança. O formulário recebe o usuário do `/me` que o layout de `/app` já
  buscou.

### Verificação

- `tests/e2e/tempo-livre-servidor.spec.ts`: com JavaScript desligado, a Biblioteca chega com o item no HTML e sem
  skeleton; com JavaScript e a busca do navegador segurada, a tela hidratada e a troca de aba não mostram
  skeleton nem erro de hidratação.
- Sem sessão, a busca no servidor nem chega ao backend (o layout de `/app` redireciona de qualquer jeito).
- Orçamento de bundle: mediana 422,9 KB / 439, rota mais pesada 499,7 KB / 529 (sem recalibrar).
- Medição em produção depois do deploy: seção 11.

## 10. Treinamento em produção (#31)

Treinamento foi liberado em produção (`treinamento: true`) e medido com o mesmo procedimento da seção 7: sessão
real num Chrome comum e Lighthouse conectado pela porta de depuração. O frontend em produção é a `main`
(`a7a33a6`), sem as mudanças da `develop`. Hábitos continua bloqueado (`habitos: false`) e fica para quando for
liberado.

| Rota                            | Nota | LCP    | LCP observado | TBT    | CLS   | TTI    |
| ------------------------------- | ---- | ------ | ------------- | ------ | ----- | ------ |
| `/app/treinamento`              | 87   | 3,51 s | 1,55 s        | 182 ms | 0,000 | 3,86 s |
| `/app/treinamento/calendario`   | 87   | 3,62 s | 1,05 s        | 293 ms | 0,000 | 4,31 s |
| `/app/treinamento/exercicios`   | 87   | 3,17 s | 0,87 s        | 262 ms | 0,000 | 3,67 s |
| `/app/treinamento/treinos/novo` | 88   | 2,41 s | 0,88 s        | 268 ms | 0,000 | 4,08 s |

Mediana de 3 execuções (mobile, throttling simulado); dados em `lighthouse-prod-treinamento.json`. "LCP" é o
valor simulado que entra na nota; "LCP observado" é o da execução real, sem estrangulamento. A sessão
(`/sessao/[id]`) ficou de fora: o mock não tem id persistente.

**CLS:** 0 em todas as rotas e execuções.

**LCP acima de 3,5 s** (critério da #31), nas duas rotas no limite:

- **`/app/treinamento`:** o elemento de LCP é o estado vazio ("Você ainda não possui rotinas…"), que não vem no
  HTML do servidor. O servidor manda o `Skeleton` (`status === 'loading'`) e o texto só aparece depois que o
  cliente carrega os dados. É o mesmo caso que a seção 9 resolveu em Tempo Livre; vale repetir quando o módulo
  ler a API real (#43). Com mocks em memória, não há o que buscar no servidor.
- **`/app/treinamento/calendario`:** o elemento de LCP é o subtítulo ("Treinos planejados, concluídos…"), que
  já vem no HTML. As miniaturas do Lighthouse mostram a tela completa em 1,5 s e não há erro de hidratação no
  console. O valor simulado põe a execução do pacote principal de JS (~1 s de CPU) antes dessa pintura, por isso
  oscila tanto entre execuções (1,66 s, 3,62 s e 3,76 s). Não é atraso visível; nada a corrigir na tela.

Nenhuma rota passa de 3,5 s no LCP observado. O que pesa no simulado é o mesmo da observação da seção 8: o JS do
cliente e os dados buscados no navegador.

## 11. Tempo Livre em produção (#30)

Medido depois do release da seção 9 (`main` em `b2e6101`), com o procedimento da seção 7: sessão real num Chrome
comum e Lighthouse conectado pela porta de depuração.

| Rota                           | Nota | LCP    | LCP observado | TBT    | CLS   | TTI    |
| ------------------------------ | ---- | ------ | ------------- | ------ | ----- | ------ |
| `/app/tempo-livre`             | 85   | 2,76 s | 1,24 s        | 291 ms | 0,000 | 4,36 s |
| `/app/tempo-livre/biblioteca`  | 93   | 2,77 s | 1,19 s        | 208 ms | 0,030 | 4,39 s |
| `/app/tempo-livre/para-depois` | 83   | 3,91 s | 1,22 s        | 261 ms | 0,000 | 4,27 s |
| `/app/tempo-livre/lugares`     | 86   | 3,16 s | 0,94 s        | 255 ms | 0,000 | 4,29 s |
| `/app/tempo-livre/hobbies`     | 84   | 3,31 s | 0,95 s        | 433 ms | 0,000 | 4,42 s |

Mediana de 3 execuções; dados em `lighthouse-prod-tempo-livre.json`. Antes do release, `/app/tempo-livre` tinha
LCP de 2,86 s (seção 7): a diferença está dentro da variação entre execuções.

### Critério de LCP: valor observado

O critério da #30 (LCP mobile ≤ 2,5 s) passa a ser conferido no **LCP observado**, por decisão do autor. Em todas
as rotas o elemento de LCP é o subtítulo da página, que já vem no HTML do servidor; o valor simulado põe a execução
do JS do cliente antes dessa pintura (o mesmo caso do calendário do Treinamento, seção 10). Reduzir o simulado
depende de diminuir o JS do cliente, não dos dados. No observado, todas as rotas ficam entre 0,9 e 1,3 s.

### CLS da Biblioteca

A Biblioteca tinha um deslocamento de 0,030 nas três execuções. Os itens já chegavam com o HTML, mas as coleções
eram buscadas só no navegador: quando chegavam, o bloco "Minhas listas" entrava acima dos itens já pintados e os
empurrava para baixo.

Correção (branch `perf/colecoes-servidor`):

- `services/initialLeisureData.server.ts` reúne a busca inicial no servidor (`getInitialLeisureItems` e
  `getInitialLeisureCollections`), com o mesmo timeout de 1,5 s (`INITIAL_LEISURE_DATA_TIMEOUT_MS`) e `null` em
  qualquer falha.
- `app/app/tempo-livre/biblioteca/page.tsx` busca as coleções e as entrega por um `LeisureInitialData` aninhado.
  O SWR combina o `fallback` aninhado com o do layout, então os itens continuam valendo. Só a Biblioteca usa as
  coleções; as outras abas não ganham chamada a mais.
- Se a busca das coleções falhar, a tela volta a buscá-las no navegador e o deslocamento volta só nesse caso.
- `tests/e2e/tempo-livre-servidor.spec.ts`: sem JavaScript, "Minhas listas" já está no HTML; com as buscas do
  navegador seguradas, o bloco já aparece depois da hidratação.

### Confirmação em produção

Medido depois do release da correção (`main` em `45edb41`), com o mesmo procedimento; dados em
`lighthouse-prod-biblioteca-pos.json`.

| Execução | CLS   | LCP    | LCP observado | Resposta do HTML |
| -------- | ----- | ------ | ------------- | ---------------- |
| 1ª       | 0,038 | 1,71 s | 5,30 s        | 5,1 s            |
| 2ª       | 0,000 | 3,16 s | 1,18 s        | normal           |
| 3ª       | 0,000 | 2,27 s | 0,94 s        | normal           |

Mediana: nota 90, LCP 2,27 s, TBT 180 ms, **CLS 0**, TTI 4,27 s. Antes da correção, o CLS era 0,030 nas três
execuções.

A 1ª execução foi o primeiro acesso depois do deploy: o HTML levou 5,1 s, a busca inicial no servidor passou do
timeout de 1,5 s e a tela caiu na busca pelo navegador, com o deslocamento de volta (o caso previsto acima). Com o
servidor aquecido, CLS 0.

Critério da #30 atendido: LCP observado ≤ 2,5 s em todas as rotas e CLS 0 na Biblioteca.
