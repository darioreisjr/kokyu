# Nutrição — `features/nutrition`

Este documento explica o modelo de domínio do módulo Nutrição (`/app/nutricao`), por que ele foi desenhado assim, e como estender cada peça sem violar as regras de fronteira. Para as regras gerais de arquitetura (dependência entre `app`/`features`/`design-system`, Server vs. Client Components, estratégia de testes), consulte [`architecture.md`](./architecture.md).

## Objetivo do módulo

Nutrição é a central para gestão alimentar cotidiana: planejamento semanal de refeições, catálogo e preparação de receitas, controle de estoque da despensa e geração inteligente da lista de compras. O princípio central obrigatório do domínio:

```
Receitas + Despensa → Planejamento Semanal → Necessidades de Compra → Lista de Compras → Despensa
```

O fluxo fecha um ciclo sustentável:

1. **Receitas** definem ingredientes, modo de preparo e informações nutricionais;
2. **Planejamento** distribui receitas e alimentos nos slots do dia ao longo da semana;
3. **Cálculo de Necessidades** cruza os ingredientes planejados com o que já está na **Despensa**;
4. **Lista de Compras** recebe apenas os itens faltantes (ou itens manuais);
5. **Guardar Compras** envia os itens comprados de volta à **Despensa**, fechando o ciclo.

---

## Modelo de domínio (`types/`)

Cada agregado possui seu arquivo de tipos dedicado e todos são reexportados via barrel em `types/index.ts`. Enums são sempre uniões de strings literais (`type X = 'a' | 'b'`), conforme a convenção do projeto.

### 1. Ingredientes (`ingredient.types.ts`)

- **`Ingredient`**: item base alimentar (`id`, `name`, `category`, `defaultUnit`).
- **`IngredientCategory`**: categorias de mercado (`produce`, `dairy`, `meat`, `grains`, `bakery`, `canned`, `spices`, `beverages`, `other`).

### 2. Receitas (`recipe.types.ts`)

- **`Recipe`**: modelo completo da receita (`id`, `title`, `description`, `prepTimeMinutes`, `cookTimeMinutes`, `servings`, `category`, `ingredients`, `instructions`, `nutritionFacts`, `isFavorite`, `tags`).
- **`RecipeIngredient`**: ingrediente vinculado à receita (`ingredientId`, `amount`, `unit`, `notes`).
- **`RecipeStep`**: passo de preparação (`stepNumber`, `instruction`).
- **`NutritionFacts`** (`nutritionFacts.types.ts`): calorias, carboidratos, proteínas, gorduras, fibras e sódio por porção.

### 3. Despensa (`pantry.types.ts`)

- **`PantryItem`**: item armazenado fisicamente (`id`, `ingredientId`, `quantity`, `unit`, `location`, `expirationDate`, `addedAt`).
- **`StorageLocation`**: `fridge` (geladeira), `freezer` (freezer), `pantry` (armário/despensa seca).
- **`FreshnessStatus`**: derivado via `getPantryFreshness` (`fresh`, `expiring`, `expired`, `out_of_stock`).

### 4. Planejamento de Refeições (`mealPlan.types.ts`)

- **`PlannedMeal`**: refeição agendada em um dia específico (`id`, `date`, `slotId`, `recipeId`, `customName`, `servings`, `prepared`, `notes`).
- **`MealType`**: tipos de refeição configurados (`breakfast`, `morning_snack`, `lunch`, `afternoon_snack`, `dinner`, `supper`).
- **`MealQueueItem`**: receita na fila de planejamento pendente para alocação rápida na grade.

### 5. Compras e Necessidades (`shopping.types.ts`, `shoppingNeeds.types.ts`)

- **`ShoppingItem`**: item da lista (`id`, `ingredientId`, `customName`, `quantity`, `unit`, `category`, `checked`, `notes`).
- **`ShoppingNeed`**: item calculado da diferença entre demanda planejada e estoque disponível.

---

## Motores e Algoritmos de Domínio (`utils/`)

### 1. Conversão de Unidades (`unitConversion.ts`)

Normaliza unidades para a mesma base antes de comparações de estoque e compras:

- **Massa:** gramas (`g`), quilogramas (`kg`), miligramas (`mg`).
- **Volume:** mililitros (`ml`), litros (`l`), xícaras (`cup`), colheres de sopa (`tbsp`), colheres de chá (`tsp`).
- **Unidades unitárias:** unidades (`unit`), dentes (`clove`), fatias (`slice`), latas (`can`), pacotes (`pack`).

### 2. Cálculo Inteligente de Compras (`calculateShoppingNeeds.ts`)

Para um intervalo de datas (geralmente a semana atual ou seguinte):

1. Soma todos os ingredientes exigidos por receitas planejadas (`plannedMeals × servingsRatio`);
2. Deduções do estoque na despensa (`pantryItems`) para o mesmo ingrediente e unidade compatível;
3. Se a quantidade demandada for maior que a disponível, a diferença é incluída na lista de compras.

### 3. O que posso preparar? (`whatCanIMake.ts`)

Analisa o catálogo de receitas contra o estoque da despensa e classifica cada receita em:

- **Disponível (100%):** todos os ingredientes estão em estoque com quantidade suficiente;
- **Faltam poucos itens (≥ 70%):** quase todos os ingredientes disponíveis, permitindo preparo com pequenas compras ou substituições;
- **Indisponível (< 70%):** faltam a maioria dos ingredientes.

### 4. Status de Frescor da Despensa (`pantryFreshness.ts`)

Determina a urgência de consumo dos itens da despensa com base na data de validade (`expirationDate`) e limite configurado em `nutritionConfig.expiringSoonDays` (3 dias):

- `expired`: data de validade no passado;
- `expiring`: vence dentro do limite de dias configurado;
- `fresh`: validade com margem segura;
- `out_of_stock`: quantidade zero ou item esgotado.

---

## Estrutura das Telas (`src/app/app/nutricao`)

Todas as telas compartilham o cabeçalho e barra de abas interna via `NutritionTabs` em `layout.tsx`:

| Rota                          | Componente         | Responsabilidade                                                               |
| ----------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| `/app/nutricao`               | `TodayPage`        | Refeições de hoje por slots, resumo calórico/macros, registro rápido e preparo |
| `/app/nutricao/planejamento`  | `PlannerPage`      | Grade semanal de refeições, fila de receitas, geração de compras e duplicação  |
| `/app/nutricao/receitas`      | `RecipesPage`      | Catálogo de receitas, busca, filtros de favoritos e "O que posso preparar?"    |
| `/app/nutricao/receitas/nova` | `NewRecipePage`    | Criação de nova receita com formulário dinâmico de ingredientes e passos       |
| `/app/nutricao/receitas/[id]` | `RecipeDetailPage` | Detalhes, escala dinâmica de porções, modo de preparo e tabela nutricional     |
| `/app/nutricao/compras`       | `ShoppingPage`     | Lista de compras agrupada por corredor/categoria, itens checados e guardar     |
| `/app/nutricao/despensa`      | `PantryPage`       | Inventário da despensa por local, status de frescor e reabastecimento          |

---

## Camada de Serviços e Dados (`services/`)

Atualmente, todos os serviços operam de forma isolada sobre `nutritionDb` (`nutritionMockDb.ts`), espelhando a assinatura de chamadas assíncronas de um backend real (`async / await`). Isso garante que a substituição futura por chamadas HTTP ou persistência em cache local ocorra estritamente dentro da camada de serviços, sem impactar componentes ou hooks.

- `recipeService`: operações de receitas e busca de favoritos;
- `mealPlanService`: agendamento, movimentação e status de preparo de refeições;
- `pantryService`: atualização de estoque, locais e validade;
- `shoppingService`: marcação de compras e transferência em lote para a despensa;
- `shoppingNeedsService`: ponte entre planejamento e compras.

---

## Integrações com o Ecossistema Kokyu

- **Respiração (Home):** Projeção diária em `nutritionHomeProvider.ts` e card resumo `HomeNutritionSummary.tsx`;
- **Ritmo Diário:** `nutritionScheduleAdapter.ts` converte refeições com horário em entradas da agenda unificada;
- **Metas:** `nutritionGoalAdapter.ts` fornece métricas de consistência e alimentação para metas ativas;
- **Hábitos:** `nutritionHabitAdapter.ts` integra hábitos vinculados a refeições e hidratação.
