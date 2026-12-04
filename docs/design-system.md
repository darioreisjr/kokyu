# Kokyu Design System (KDS)

## Filosofia

O Material UI é a base técnica do Kokyu, mas nenhum componente da aplicação depende diretamente
dos estilos padrão do MUI. Existe uma camada própria por cima dele — o Kokyu Design System —
porque o objetivo é poder mudar a identidade visual do produto (cores, tipografia, espaçamento)
sem precisar tocar em dezenas de componentes espalhados pela aplicação.

Essa camada segue uma hierarquia fixa:

```
PRIMITIVE TOKENS  →  SEMANTIC TOKENS  →  COMPONENT TOKENS  →  COMPONENTES
```

- **Primitivos** (`design-system/tokens/primitives/`): valores crus — uma escala de cor, uma
  escala de espaçamento, uma escala tipográfica. Não têm significado de uso.
- **Semânticos** (`design-system/tokens/semantic/`): dão significado de uso aos primitivos —
  `color.action.primary`, `color.text.secondary` — e são a única camada de cor que o tema e os
  componentes podem enxergar.
- **De componente** (`design-system/tokens/component/`): ajustes específicos de um componente
  (altura de botão, raio de card) que não fazem sentido como token global.
- **Componentes** (`design-system/components/`): o que a aplicação de fato importa e usa.

Uma regra concreta: **nenhum componente referencia uma família de cor primitiva pelo nome.**

```ts
// Errado — o Button não deveria saber que "hinokami" existe.
sx={{ color: 'hinokami.500' }}

// Certo — o Button usa o significado, não a família.
sx={{ color: theme.vars.palette.kokyu.action.primary }}
```

O token semântico `color.action.primary` hoje aponta para a escala Hinokami; se a identidade do
Kokyu mudar amanhã, só `tokens/semantic/colors.ts` muda — nenhum componente é tocado.

## Semântica das famílias de cor (Demon Slayer)

A paleta é inspirada nos estilos de respiração de Demon Slayer apenas como referência
conceitual — nenhum logo, ilustração, personagem ou arte oficial é reproduzido. Cada família tem
um papel fixo:

| Família      | Papel                                                                      |
| ------------ | -------------------------------------------------------------------------- |
| **Sumi**     | tinta — superfícies e texto do tema escuro (grafite quase neutro)          |
| **Washi**    | papel — superfícies e texto do tema claro (quase neutro, levemente quente) |
| **Nichirin** | aço azulado — reservado a ilustração                                       |
| **Hinokami** | ação principal, energia e progresso — botão primário, foco, erro           |
| **Mizu**     | calma, informação e concentração — estados de info                         |
| **Kaminari** | atenção e destaque — usado com moderação                                   |
| **Fuji**     | identidade secundária e proteção — ação secundária                         |
| **Tanjiro**  | sucesso e evolução                                                         |
| **Nezuko**   | accent emocional opcional                                                  |
| **Rengoku**  | energia e intensidade — distinto do Hinokami, reservado a ilustração       |
| **neutral**  | texto, ícones e bordas — cinza puro, sem matiz de marca                    |

## Direção visual

**Sereno, disciplinado, com uma brasa.** O mundo do Kokyu é o dojo à noite: tinta sumi, papel
washi e a brasa do carvão. A interface (fundos, superfícies, bordas, navegação) fica quieta, em
uma única rampa neutra por esquema — `sumi` no escuro, `washi` no claro. A cor mora no conteúdo:
a ação principal, a seleção, um número que importa e os gráficos.

- **Um acento, usado pouco.** O Hinokami (ou o "estilo de respiração" escolhido) marca só o botão
  primário de cada tela, a seleção (aba, dia, filtro) e o "agora". Botões `outlined`/`text` na cor
  padrão, chips de ênfase e barras de progresso ficam em tinta neutra (ver `theme/components.ts`).
- **Contraste do acento.** No escuro, o tom 400 com texto escuro; no claro, o tom 600 com texto
  branco (Kaminari mantém texto escuro). `action.primaryText` é o acento como tinta — links e afins.
- **Erro ≠ marca.** `feedback.error` é um vermelho próprio (`signal`), nunca o Hinokami.
- **Assinatura: a brasa.** O ponto central da logo (`KokyuEmber`) marca o "agora": a seção ativa
  na navegação, o card "Agora" da Respiração, a linha do horário atual na agenda, o dia de hoje na
  semana e o hoje na linha do tempo das metas. Não aparece em nenhum outro lugar.
- **Momentos.** A Respiração (Agora + próximo), o timer de execução (`KokyuBreathTimer`: Modo de
  foco, timer de hábito) e os gráficos de progresso recebem o cuidado visual; o resto é quieto.

## Light e dark mode

O tema é construído com `createTheme({ cssVariables: true, colorSchemes: { light, dark } })` do
MUI v9 — CSS Variables nativas, não dois temas duplicados. A troca de esquema acontece
inteiramente via o atributo `data-mui-color-scheme` no `<html>`; nenhum componente precisa saber
qual modo está ativo. `dark` é o esquema padrão nesta fase (ver `KOKYU_DEFAULT_COLOR_SCHEME` em
`design-system/theme/index.ts`); não existe ainda uma UI de troca de tema.

Dentro de `sx`/`styleOverrides`, o padrão do projeto é ler `theme.vars.palette...` (não
`theme.palette...`) — é isso que mantém a troca de esquema reativa via CSS puro. Como
`theme.vars` é opcionalmente `undefined` no tipo do MUI (para o caso de tema sem CSS vars), use o
helper `themePalette(theme)` de `design-system/theme/useThemePalette.ts` em vez de acessar
`theme.vars` diretamente.

## Tokens

### Cor

Primitivos: `neutral` (13 tons, 0–1000) e oito famílias cromáticas — `nichirin`, `hinokami`,
`mizu`, `kaminari`, `fuji`, `tanjiro`, `nezuko`, `rengoku` (11 tons cada, 50–950).

Semânticos (`SemanticColorTokens`, um conjunto por color scheme):
`background.{default,paper,subtle,elevated}`, `surface.{primary,secondary,inverse}`,
`text.{primary,secondary,disabled,inverse}`, `border.{default,subtle,strong,focus}`,
`action.{primary,primaryHover,primaryActive,secondary,secondaryHover,secondaryActive,disabled,disabledBackground}`,
`feedback.{success,warning,error,info}`, `icon.{primary,secondary,disabled}`.

### Tipografia

Fontes carregadas via `next/font/google` (`design-system/theme/fonts.ts`): **Inter** para
corpo/UI, **Manrope** (500–600) para títulos de página e a marca Kokyu, e **IBM Plex Mono** para
horários, durações, contagens e timers, sempre com `font-variant-numeric: tabular-nums` (use
`fontFamily.mono` / `var(--font-kokyu-mono)`). Nenhuma chamada de rede em tempo de execução.

Pesos 400 e 500 (600 só em ênfase rara); hierarquia vem de tamanho e cor, não de peso. Caixa de
frase em todo lugar — sem rótulos em caixa alta espaçada. Todo título de página (`h1`) usa a
variante `h2` do tema, para que todas as telas tenham o mesmo título.

Escala (`design-system/tokens/primitives/typography.ts`): `displayLarge/Medium/Small`,
`heading1`–`heading6`, `bodyLarge/Medium/Small`, `labelLarge/Medium/Small`, `caption`. Os tamanhos
usam `clamp()` para fluir entre mobile e desktop sem breakpoints extras. Esses tokens são
expostos como variantes reais do `<Typography>` do MUI (incluindo as que não têm equivalente
padrão, como `displayLarge` ou `labelSmall`) — ver `design-system/theme/typography.ts` e a
augmentação de tipos em `design-system/theme/augmentation.d.ts`.

### Espaçamento

Unidade base de 4px (`design-system/tokens/primitives/spacing.ts`): `spacing.1 = 4px` até
`spacing.24 = 96px`. `theme.spacing()` do MUI foi configurado com fator 4 para bater exatamente
com essa escala. O raio segue o mesmo ritmo: `theme.shape.borderRadius` é 4, então
`sx={{ borderRadius: 2 }}` = 8px (controles, linhas), `3` = 12px (cards), `4` = 16px (painéis,
diálogos).

### Borda, sombra, movimento, opacidade, z-index, breakpoints, container

Todos em `design-system/tokens/primitives/`, cada um com seu próprio arquivo
(`borders.ts`, `shadows.ts`, `motion.ts`, `opacity.ts`, `zIndex.ts`, `breakpoints.ts`,
`containers.ts`). `zIndex` e as opacidades de `action` (`hover`/`focus`/`disabled`) alimentam
diretamente `createKokyuTheme()`, então qualquer `Modal`/`Drawer`/`Tooltip` futuro já herda a
escala correta sem configuração extra.

Uma curva para tudo que responde ou entra: `cubic-bezier(0.22, 1, 0.36, 1)` (`easing.standard`).
Transições nomeadas (cor, fundo, borda, opacidade, transform) — nunca `transition: all`. Nada fica
em loop por decoração: a única animação contínua do app é a respiração do `KokyuBreathTimer`
enquanto um timer está rodando. Animações respeitam `prefers-reduced-motion` globalmente
(`app/globals.css`) e a preferência "Reduzir movimento" (`useEffectiveReducedMotion`).

Transições entre rotas usam o `<ViewTransition>` do React (View Transitions do Next 16), não o
framer-motion. Ficam em `design-system/motion/`, uma camada própria (não são componentes visuais
de `components/`):

- `ViewTransition.tsx` reexporta o componente do React e só renderiza os filhos quando o React em
  uso não o tem (Vitest e Storybook).
- `viewTransitionStyles.tsx` define as classes (`viewTransitionClass`: `slideFromEnd`,
  `slideFromStart`, `drift`, `fade`) e os keyframes, a partir de `routeTransitionMotion`
  (`tokens/semantic/motion.ts`: duração, curvas, deslocamento do slide e do drift, duração do
  fade). Renderize `<ViewTransitionStyles />` uma vez só, no layout mais alto que usa as
  transições: as regras valem para o documento inteiro enquanto ele estiver montado.

Cada link marca a navegação com `transitionTypes` (o `KokyuLink` repassa ao `next/link`), e a
feature traduz cada tipo numa classe nos props `enter`/`exit`. Navegações sem tipo (voltar do
navegador) não animam. A regra global de `prefers-reduced-motion` não alcança os pseudo-elementos
`::view-transition-*`: com movimento reduzido ou com "Transições entre páginas" desligada, a feature
mapeia os tipos para `'none'` (troca instantânea, como a configuração promete) ou, se fizer
sentido, para `fade`. Como o
navegador anima uma captura da tela antiga, só existe uma tela no DOM durante a troca. O elemento
animado não recebe cliques até a transição acabar (o teclado não é afetado). Exemplo:
`features/auth/components/AuthTransition`.

### Componente

`design-system/tokens/component/` — hoje `button.ts`, `input.ts`, `card.ts`. Existem porque
altura de botão, raio de input e padding de card não são conceitos globais o suficiente para
virar token primitivo, mas também não deveriam ser números soltos dentro do componente.

## Componentes do Design System (fase atual)

Só os componentes realmente usados pela tela de login existem por enquanto: `KokyuButton`,
`KokyuTextField`, `KokyuPasswordField`, `KokyuCheckbox`, `KokyuLink`, `KokyuDivider`,
`KokyuLogo`, `KokyuAuthCard`, `KokyuGoogleButton`. Cada um encapsula um padrão visual do KDS e
aceita as props padrão do componente MUI equivalente — sem reinventar uma API própria.

`KokyuGoogleButton` não conhece nenhum provedor de autenticação: ele só recebe `onClick` como
qualquer outro botão. Quem decide o que acontece ao clicar é `features/auth` (ver
`docs/architecture.md`).

### Componentes da direção visual

- `KokyuEmber` — a brasa (assinatura). Só para marcar "agora".
- `KokyuBreathTimer` — o momento de execução: anéis de tinta, arco de progresso no acento com a
  brasa na ponta, tempo em mono no centro. Respira só enquanto `running`.

## Como criar um novo token

1. Pergunte em que camada ele vive: é um valor cru (primitivo) ou já tem um significado de uso
   (semântico)?
2. Primitivo novo → adicione ao arquivo já existente da categoria (`colors.ts`, `spacing.ts`...)
   seguindo a mesma nomenclatura da escala.
3. Semântico novo → adicione a ambos os color schemes em `tokens/semantic/colors.ts`
   (`lightColorTokens` e `darkColorTokens`), nunca só um.
4. Não invente uma escala nova para um caso único — reaproveite a mais próxima já existente.

## Como criar um novo componente do Design System

1. Ele deveria existir? Só crie o que a feature atual realmente precisa (ver seção 1 do prompt
   mestre) — nada de componente "para o futuro".
2. Componente puramente apresentacional (sem hook, sem `sx` em função) pode ficar sem
   `'use client'`. Se ele usa `theme.vars` dentro de `sx`, precisa de `'use client'` — veja a
   explicação em `docs/architecture.md`.
3. Sempre em `design-system/components/NomeDoComponente/NomeDoComponente.tsx`, reexportado em
   `design-system/components/index.ts`.
4. Sempre com uma story ao lado (`NomeDoComponente.stories.tsx`) demonstrando os estados
   relevantes, e teste (`NomeDoComponente.test.tsx`) quando houver comportamento — não "renderiza
   sem quebrar".
