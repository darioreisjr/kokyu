<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Kokyu: instruções para agentes

Fonte canônica de instruções para Claude Code, Codex CLI, Gemini CLI e Antigravity CLI. `CLAUDE.md` e `GEMINI.md` importam este arquivo. Mantenha abaixo de 200 linhas: detalhe vai para skills e documentos.

## Visão

Kokyu é uma central pessoal para gerenciar a vida cotidiana (missões, hábitos, treino, nutrição, tempo livre, metas, ritmo diário). Este repositório é exclusivo do frontend (Next.js 16 + React 19 + MUI 9). O backend fica em `kokyu-sam`. Trabalho realizado por desenvolvedor solo. Fora do escopo: backend, infraestrutura e deploy.

## Leia antes de qualquer tarefa

| Documento               | Para quê                                        |
| ----------------------- | ----------------------------------------------- |
| `README.md`             | Visão geral, stack e comandos                   |
| `docs/architecture.md`  | Arquitetura de features e regras de dependência |
| `docs/design-system.md` | Tokens, temas e componentes de UI               |
| `perf-audit/report.md`  | Limites de qualidade e orçamento de bundle      |
| `docs/<feature>.md`     | Regras do domínio da feature tocada             |

Se um documento contradiz o código, pare e avise o autor. Não escolha um dos dois em silêncio.

## Estrutura

```
src/app/            # Composição e rotas (Next.js App Router). Não contém regra de negócio
src/features/       # Módulos de domínio isolados (UI e lógica de cada feature)
src/design-system/  # Kokyu Design System: tokens, tema e componentes visuais base
src/shared/         # Domínios e motores compartilhados puros (ex.: scheduling)
src/lib/            # Utilitários globais (api, navegação de documento, validação zod, supabase)
```

## Comandos

| Comando                                | O que faz                                           |
| -------------------------------------- | --------------------------------------------------- |
| `pnpm install`                         | Instala dependências                                |
| `pnpm dev`                             | Inicia o servidor de desenvolvimento na porta 3001  |
| `pnpm check`                           | Roda lint, typecheck e testes unitários juntos      |
| `pnpm test` / `pnpm test:e2e`          | Testes unitários (Vitest) / testes E2E (Playwright) |
| `node scripts/ai-sync.mjs` / `--check` | Gera ou confere as configurações dos agentes        |

## Regras de fronteira

1. `src/app/` apenas compõe e roteia; lógica de negócio vive em `src/features/`.
2. Uma feature nunca importa diretamente de outra feature. Compartilhamento sobe para `design-system` ou `shared`.
3. `design-system` nunca importa de `features/` nem de `app/`.
4. Cores, tipografia e espaçamento somente por tokens do Design System; nunca valores hexadecimais literais soltos.
5. MUI sempre importado por caminho (`@mui/material/Button`), nunca do pacote raiz.
6. Validação de schema com Zod apenas via `import * as z from '@/lib/validation/zod'`.
7. Animações com `framer-motion` usando `m.*` dentro de `<LazyMotion features={domAnimation}>`.
8. Não quebrar orçamento de bundle (`perf-audit/bundle-budget.json`).

## Performance

Rules from Vercel's `react-best-practices` that apply to this codebase (Next.js 16 App Router + Turbopack, React 19, no React Compiler, MUI 9). The audit that produced them, with measurements, is in `perf-audit/` (`baseline.md`, `findings.md`, `report.md`).

- **Waterfalls:** Async independente roda com `Promise.all`. Nunca usar `await` dentro de loop sobre itens independentes.
- **Bundle:** `"sideEffects": ["*.css"]`. Heavy UI com `next/dynamic` + `ssr: false` e preload.
- **Data fetching:** Leituras de Tempo Livre via `useLeisureSWR`; mutações via `leisureApiFetch`. Dado inicial buscado no servidor entra como `fallback` do SWR, com a mesma chave e versão (ex.: `LeisureInitialData`), e nunca derruba a página se falhar.
- **Re-renders:** Sem `useMemo`/`useCallback` desnecessários; estado derivado durante render; sem `useEffect` que só chama `setState`. Listeners globais com `useEffectEvent`.
- **First paint:** Layout determinístico na primeira pintura; skeletons com mesma altura do conteúdo; fontes auto-hospedadas.
- **Storage:** Acessos a `localStorage`/`sessionStorage` protegidos com try/catch e payloads versionados.
- **JavaScript:** Nunca ordenar arrays in-place (use `[...arr].sort()`); checagens em loop com `Set`/`Map`.

## Fluxo de trabalho

Explorar, planejar, aprovação humana, implementar, revisar. Nenhuma ferramenta implementa sem plano aprovado.

1. **Explorar:** o `discovery-analyst` lê os documentos e o código e aponta lacunas.
2. **Planejar:** o `architect` entrega plano em etapas pequenas, cada uma com o comando que prova que funcionou. Não edita código.
3. **Aprovação humana:** o autor aprova o plano. Sem aprovação explícita, pare.
4. **Implementar:** o `implementer` executa só o plano aprovado. Mudança de escopo volta ao passo 2.
5. **Revisar:** `code-reviewer`, `security-reviewer`, `a11y-perf-reviewer` e `design-system-guardian`.

Antigravity CLI (`agy`) é a ferramenta principal; Claude Code, Codex e Gemini revisam e dão segunda opinião.

## Branches e publicação

Branch base `develop`. Tarefas em `tipo/descricao-curta` saindo da `develop`. PRs abertos contra a `develop`. A branch `main` é produção e só recebe releases via PR vindo da `develop`. Push, merge e publicação apenas a pedido do autor. Detalhes na skill `commits`.

## Definição de pronto

- Plano aprovado seguido rigorosamente, sem escopo extra.
- `pnpm check` e `node scripts/ai-sync.mjs --check` passam com zero erros.
- Regras de fronteira e performance respeitadas.
- Documentação atualizada onde o comportamento mudou.
- `README.md` revisado antes de todo push (skill `commits`).
- Commit no padrão Conventional Commits em pt-BR, sem coautor nem assinatura de IA (skill `commits`).

## Nunca

- Inventar conteúdo sobre pessoas, clientes, resultados ou números.
- Instalar dependência sem justificativa aprovada no plano.
- Escrever segredo em arquivo versionado. Segredos apenas por variável de ambiente; nomes em `.env.example`.
- Editar à mão arquivos gerados (`.claude/`, `.codex/`, `.gemini/`, `.agents/agents/`, `.mcp.json` etc.).
- Pôr coautor ou assinatura de IA em commits (`Co-Authored-By`, "Generated with", 🤖).
- Fazer push, merge de PR ou publicação sem o autor pedir explicitamente.
- Usar `--no-verify` para pular hooks do Git.

## Setup dos agentes

| O quê      | Fonte (edite aqui)               | Gerado por `scripts/ai-sync.mjs`                                                            |
| ---------- | -------------------------------- | ------------------------------------------------------------------------------------------- |
| Instruções | `AGENTS.md`                      | `CLAUDE.md` e `GEMINI.md` da raiz                                                           |
| Skills     | `.agents/skills/<nome>/SKILL.md` | `.claude/skills/`                                                                           |
| Subagentes | `docs/ai-setup/agents.md`        | `.claude/agents/`, `.codex/agents/`, `.gemini/agents/`, `.agents/agents/`                   |
| MCP        | `docs/ai-setup/mcp.json`         | `.mcp.json`, `.codex/config.toml`, `.gemini/settings.json`, `.agents/mcp_config.json`       |
| Hooks      | `docs/ai-setup/hooks.json`       | `.claude/settings.json`, `.codex/hooks.json`, `.gemini/settings.json`, `.agents/hooks.json` |
| Extras     | `docs/ai-setup/settings.json`    | `.claude/settings.json`, `.gemini/settings.json`                                            |

Depois de editar qualquer fonte, rode `node scripts/ai-sync.mjs` e abra uma sessão nova.
