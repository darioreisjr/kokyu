---
name: pr-checklist
description: Lista de verificação antes de abrir ou aprovar um pull request. Use ao terminar uma implementação, ao preparar um commit ou PR, ou ao revisar a mudança de outra pessoa ou de outro agente.
---

# Checklist de pull request

Percorra tudo. Marque como "não se aplica" só com motivo.

## Escopo

- [ ] Existe plano aprovado pelo autor, e a mudança faz só o que ele descreve.
- [ ] Nenhuma dependência fora do plano. Cada uma tem justificativa de uma linha.
- [ ] Nenhum arquivo gerado editado à mão.

## Verificações automáticas

- [ ] Lint, formatação e testes passam: `pnpm check` (ou `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`).
- [ ] `node scripts/ai-sync.mjs --check` passa.
- [ ] Orçamento de bundle respeitado: `node perf-audit/measure-bundle.mjs --budget perf-audit/bundle-budget.json`.

## Regras do projeto

- [ ] Cada regra de fronteira do `AGENTS.md` respeitada.
- [ ] `app/` apenas compõe e roteia; regras de negócio em `features/`.
- [ ] Nenhuma feature importa de outra feature.
- [ ] `design-system` não importa de `features/` nem de `app/`.
- [ ] MUI importado por caminho (`@mui/material/Button`).
- [ ] Zod importado via `@/lib/validation/zod`.
- [ ] Animações com `framer-motion` via `m.*` com `domAnimation`.
- [ ] Cores e espaçamento somente através de tokens do Design System.

## Interface (se houver)

- [ ] Operável por teclado, com foco visível.
- [ ] Contraste AA em todos os temas.
- [ ] Skeletons com a mesma altura do conteúdo para evitar Cumulative Layout Shift (CLS).
- [ ] Textos e acessibilidade verificados (labels, aria-labels, WCAG 2.2 AA).

## Conteúdo e segredos

- [ ] Nenhum dado inventado sobre pessoas, clientes ou números.
- [ ] Nenhum segredo no diff. Variável nova está em `.env.example`.

## Documentação

- [ ] Docs atualizados onde o comportamento descrito mudou.
- [ ] `README.md` revisado.
- [ ] Mudou skill, subagente, MCP, hook ou o `ai-sync.mjs`: setup de IA revisado.

## Commit e PR

- [ ] Branch de tarefa com nome `tipo/descricao`, saída da branch `develop`.
- [ ] PR aberto apontando para `develop`.
- [ ] Conventional Commits em pt-BR, sem coautor (skill `commits`).
- [ ] A descrição diz o que mudou, por quê, como foi verificado e o que não foi verificado.
- [ ] Revisão pedida aos subagentes revisores indicados no `AGENTS.md`.
