// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook';

import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      // Performance guards (see the "Performance" section of AGENTS.md).
      // MUI's package roots are barrels re-exporting thousands of modules;
      // the codebase already imports every component by path.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            '@mui/material',
            '@mui/icons-material',
            '@mui/x-date-pickers',
            '@mui/system',
            '@mui/utils',
          ]
            .map((name) => ({
              name,
              message: `Import from the component's own path (e.g. '${name}/Button') instead of the package barrel.`,
            }))
            .concat([
              // Animations use `m` + `LazyMotion` with `domAnimation`: the
              // full `motion` component also ships drag, pan and layout
              // projection (~15 KB gzip on every route), which the app
              // doesn't use.
              {
                name: 'framer-motion',
                importNames: ['motion'],
                message:
                  'Use `m` inside `<LazyMotion features={domAnimation}>` instead of `motion`.',
              },
            ]),
          patterns: [
            {
              // `motion/react` keeps the full `motion` component in the
              // bundle even when only `m` is imported (it reads
              // `fm.motion` at module scope), so the package isn't used.
              regex: '^motion(/|$)',
              message: "Import from 'framer-motion' (same library) and use `m` + `LazyMotion`.",
            },
            {
              // Classic zod is ~3x heavier in every bundle with a form, and
              // a direct 'zod/mini' import would skip the default-message
              // locale set up in src/lib/validation/zod.ts.
              regex: '^zod(/|$)',
              message:
                "Import `z` from '@/lib/validation/zod' (zod/mini with the default messages).",
            },
          ],
        },
      ],
      'react-hooks/exhaustive-deps': 'error',
      'react/no-unstable-nested-components': 'error',
    },
  },
  {
    // The one module allowed to import zod itself.
    files: ['src/lib/validation/zod.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  prettierConfig, // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'storybook-static/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    '.claude/**',
    // Vendored agent skill (see skills-lock.json), kept as published upstream.
    '.agents/**',
  ]),
  ...storybook.configs['flat/recommended'],
]);

export default eslintConfig;
