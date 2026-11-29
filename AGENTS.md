<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Performance

Rules from Vercel's `react-best-practices` that apply to this codebase (Next.js 16 App Router + Turbopack, React 19, no React Compiler, MUI 9). The audit that produced them, with measurements, is in `perf-audit/` (`baseline.md`, `findings.md`, `report.md`).

**Waterfalls (highest impact)**

- Independent async work runs concurrently: `Promise.all`, or start the promise early and `await` it where it's used (see `src/app/app/layout.tsx`, where the feature flags start before `/me`).
- Never `await` inside a loop over independent items (dates, ids): map to promises and `Promise.all` (see `weeklyPlanningService`).
- Writes that must happen in order (scheduling a program, moving items) stay sequential.

**Bundle**

- `package.json` declares `"sideEffects": ["*.css"]`. That is what lets Turbopack drop unused re-exports from our barrels (`@/design-system/components`, `@/features/*`). Never import a module only for its side effects (other than CSS); if one ever has to, add it to that list.
- MUI is imported by path (`@mui/material/Button`), never from a package root. ESLint enforces it (`no-restricted-imports`).
- `date-fns` from the root is fine (Next optimizes it automatically).
- Validation schemas use zod/mini through `import * as z from '@/lib/validation/zod'` (functional API: `z.optional(x)`, `x.check(z.minLength(1, msg))`, `z.catch(x, v)`). That module sets the default English messages; never import `zod` directly (ESLint enforces it), and never re-export a whole `* as` namespace object from a module — bundlers then keep all of it (that is how every zod locale ended up in each form route).
- Animations import from `framer-motion` (not `motion/react`, which keeps the full `motion` component in the bundle no matter what you import) and use `m.*` inside `<LazyMotion features={domAnimation}>`, wrapping the outermost animated element in the component (see `Sidebar`). The app uses no `layout`/`drag`, so `domAnimation` is enough. ESLint blocks `motion/*` and the full `motion` component.
- Heavy UI that only appears after a user action (dialogs with heavy deps, editors) loads with `next/dynamic` + `ssr: false` and a preload (idle or on intent). Pattern: `src/features/profile/components/AvatarCropDialog/LazyAvatarCropDialog.tsx`.
- CI fails if client JS grows more than 5% over `perf-audit/bundle-budget.json` (`node perf-audit/measure-bundle.mjs --budget perf-audit/bundle-budget.json`). If growth is intended, update the budget in the same PR and say why.

**Data fetching**

- Tempo Livre reads go through SWR via `useLeisureSWR` (`src/features/leisure/hooks/leisureSwr.ts`): shared cache keys, no focus/reconnect revalidation. Writes go through `leisureApiFetch`, which invalidates every cached Tempo Livre read (a version that is part of each key), so nothing from before a write is shown again. A new Tempo Livre read uses `useLeisureSWR` with a `leisureKeys` entry; a new write uses `leisureApiFetch`.

**Re-renders and effects**

- No manual `useMemo`/`useCallback`/`memo` by default: only for expensive work or a proven re-render. Never memoize a simple primitive expression.
- Non-primitive default props that feed memo or effect deps are module constants, not inline `= []`/`= {}`.
- Derive state during render; no `useEffect` that only calls `setState` (lint enforces `react-hooks/set-state-in-effect`).
- Window/document listeners subscribe once: handlers go through `useEffectEvent` and stay out of the dependency array (see `useScheduleShortcuts`).
- `useState(() => expensive())` for initial values computed from dates, storage or data.
- Never define components inside components (`react/no-unstable-nested-components` is an error), and `react-hooks/exhaustive-deps` is an error.

**First paint**

- Anything that depends on client-only state and changes layout must be right on the first paint: reserve space for late widgets (see `Turnstile`), and apply saved preferences from the inline boot script in `src/app/layout.tsx` (`getPreferencesBootScript`). A new CSS-driven preference attribute goes into that script too. Accent/contrast colors reach the first paint through `getPreferenceColorOverridesCss` (generated from `createKokyuTheme`, keyed on `data-kokyu-accent`/`-contrast`); a new accent or contrast mode is picked up automatically, but keep `createKokyuTheme` on `cssVariables`.
- Skeletons have the same height as the content they stand in for (size them from an invisible copy of the real content, see `HomeNowCard`), so sections below don't jump when data arrives.
- Fonts are self-hosted (`src/design-system/theme/fonts.css` + `public/fonts`), not `next/font/google`: the build must not depend on downloading from Google Fonts. To change families or weights, regenerate both files from a `next/font/google` build instead of editing them by hand.

**Browser storage**

- Every `localStorage`/`sessionStorage` access is wrapped in try/catch. New stores use a versioned payload (`{ version, data }`) like `preferencesStorage`. Changing an existing key or format migrates the old one on first read instead of dropping it (see `focusStorage`).

**JavaScript**

- Never sort props, state or a store's array in place: sort a copy (`[...arr].sort()`). `toSorted()` isn't available in every browser Next 16 targets (Firefox 111–114), and nothing polyfills it.
- Membership checks inside loops use a `Set`/`Map`.
