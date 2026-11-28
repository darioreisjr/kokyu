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
          ].map((name) => ({
            name,
            message: `Import from the component's own path (e.g. '${name}/Button') instead of the package barrel.`,
          })),
        },
      ],
      'react-hooks/exhaustive-deps': 'error',
      'react/no-unstable-nested-components': 'error',
    },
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
  ]),
  ...storybook.configs['flat/recommended'],
]);

export default eslintConfig;
