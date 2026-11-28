# Baseline de performance

Medido em 2026-11-28 sobre o commit `d6b5358` (branch `develop`), antes de qualquer alteração de código.
Máquina local Windows 11, Node 22.23.5, pnpm 10.28.2.

## Stack detectada

| Item             | Valor                                                                                                                                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | Next.js 16.3.3, **App Router**, build com **Turbopack** (padrão do Next 16)                                                                                                                                                                          |
| React            | 19.2.8, **sem React Compiler** (nenhum `reactCompiler` em `next.config.ts`, nenhum plugin babel)                                                                                                                                                     |
| Roteamento       | 96 rotas: 4 públicas de autenticação (`(auth)`), `/perfil/completar`, `/auth/callback` (Route Handler) e ~90 em `/app/**`                                                                                                                            |
| Proteção de rota | `src/proxy.ts` (Supabase `getUser`) + gate no Server Component `src/app/app/layout.tsx` (`/me` + feature flags)                                                                                                                                      |
| Estado           | React Context (`PreferencesProvider`, `CurrentUserProvider`, `SnackbarProvider`, `MotionPreferenceProvider`). Sem Redux/Zustand                                                                                                                      |
| Data fetching    | Sem SWR/React Query. Hooks próprios com `useEffect` + serviços (`src/features/*/services`). Só `leisure`, `profile` e `onboarding` falam com a API real (`apiFetchClient` → backend NestJS `kokyu-sam`). As outras features usam mock DBs em memória |
| Server Actions   | Nenhuma (`'use server'` não aparece no código)                                                                                                                                                                                                       |
| Estilização      | MUI 9 (`@mui/material`, `@mui/icons-material`, `@mui/x-date-pickers`) + Emotion, CSS vars do MUI                                                                                                                                                     |
| Animação         | `motion` 13 (`motion/react`)                                                                                                                                                                                                                         |
| Formulários      | `react-hook-form` + `zod` 4                                                                                                                                                                                                                          |
| Auth             | Supabase (`@supabase/ssr` + `@supabase/supabase-js`)                                                                                                                                                                                                 |
| Testes           | Vitest 4 + Testing Library (unit), Playwright (e2e, depende de backend + Supabase locais), Storybook 10                                                                                                                                              |
| Lint             | ESLint 9 flat config: `eslint-config-next` (core-web-vitals + typescript) + prettier + storybook                                                                                                                                                     |
| CI               | GitHub Actions `ci.yml`: lint, format, typecheck, unit, build; job e2e separado                                                                                                                                                                      |

## Bundle (cliente)

Medido com `perf-audit/measure-bundle.mjs` sobre `.next` de `next build`. O Next 16 não imprime mais tamanho por rota,
então o script soma `rootMainFiles` + `entryJSFiles` de cada rota a partir dos manifests do próprio build.
Gzip nível 9. Dados completos em `perf-audit/bundle-baseline.json`.

| Métrica                                            |       Raw |      Gzip |
| -------------------------------------------------- | --------: | --------: |
| Total de chunks JS (132 arquivos)                  | 5025,8 KB | 1489,1 KB |
| Compartilhado por todas as rotas (`rootMainFiles`) |  429,2 KB |  127,3 KB |
| Maior chunk (`10s04zbx54gp5.js`)                   |  403,8 KB |  123,3 KB |
| Mediana do First Load JS por rota                  |         — |  580,8 KB |

First Load JS de rotas representativas:

| Rota                                   |     Gzip |       Raw | Arquivos |
| -------------------------------------- | -------: | --------: | -------: |
| `/app/ritmo-diario` (a maior)          | 635,2 KB | 2239,2 KB |       25 |
| `/app` (Respiração/home)               | 624,6 KB | 2190,5 KB |       25 |
| `/app/habitos`                         | 587,8 KB | 2051,8 KB |       22 |
| `/app/treinamento`                     | 582,7 KB | 2046,8 KB |       22 |
| `/app/perfil`                          | 582,5 KB | 2033,8 KB |       21 |
| `/login`                               | 559,0 KB | 1959,7 KB |       19 |
| `/` e `/_not-found` (só o layout raiz) | 377,9 KB | 1247,5 KB |       14 |

Composição (via `next experimental-analyze -o` + `perf-audit/bundle-composition.mjs`): o **layout raiz sozinho**
já inclui o DatePicker completo do MUI (`DateCalendar`, `PickersTextField`, internals), `Autocomplete`, `Select`,
`motion`/`framer-motion` e componentes da tela de Configurações, nada disso usado no layout raiz.
A causa provável é o uso de barrels internos (`@/design-system/components`, `@/features/*`) sem `sideEffects` no
`package.json`: o Turbopack mantém todo módulo reexportado. Veja `findings.md`.

## Lighthouse

Lighthouse 12.8.2, preset mobile padrão (throttling simulado), Chrome headless, contra `next start` local.
Mediana de 3 execuções por rota (`perf-audit/run-lighthouse.mjs`, dados em `perf-audit/lighthouse-baseline.json`).

| Rota               |       Nota |        LCP |        TBT |        CLS |        TTI |
| ------------------ | ---------: | ---------: | ---------: | ---------: | ---------: |
| `/login`           |         70 |     5,28 s |     401 ms |      0,004 |     6,01 s |
| `/create-account`  |         71 |     5,32 s |     349 ms |      0,000 |     5,97 s |
| `/forgot-password` |         74 |     5,12 s |     307 ms |      0,000 |     5,49 s |
| `/app`             | não medido | não medido | não medido | não medido | não medido |
| `/app/habitos`     | não medido | não medido | não medido | não medido | não medido |
| `/app/treinamento` | não medido | não medido | não medido | não medido | não medido |

As rotas `/app/**` (as principais do produto) **não puderam ser medidas**: exigem sessão Supabase válida e o backend
`kokyu-sam`, e nenhum dos dois estava rodando (`localhost:3000` e `127.0.0.1:54321` recusaram conexão; Docker Desktop
parado). Por isso a baseline usa as três rotas públicas. O Supabase fora do ar afeta igualmente o antes e o depois
(o `proxy.ts` falha rápido em `getUser()` e segue como visitante).

## Tempo de build

| Comando                            |        Tempo |
| ---------------------------------- | -----------: |
| `pnpm build` (com `.next` apagado) |       46,9 s |
| `pnpm typecheck`                   |       11,8 s |
| `pnpm lint`                        |       44,1 s |
| `pnpm test`                        | 8 min 49,6 s |

## Estado antes de qualquer alteração

| Verificação                                       | Resultado                                                       |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `pnpm typecheck` (`next typegen && tsc --noEmit`) | ✅ sem erros                                                    |
| `pnpm lint`                                       | ✅ 0 erros, 0 avisos                                            |
| `pnpm test`                                       | ✅ 386 arquivos, 1813 testes, todos passando                    |
| `pnpm build`                                      | ✅                                                              |
| `pnpm test:e2e`                                   | não executado: requer backend + Supabase locais (indisponíveis) |

Nada falhava antes da auditoria.
