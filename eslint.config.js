import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/coverage/**',
      'registry/generated/**',
      'apps/docs/public/**',
      'apps/docs/src/generated/**',
      // Preserve legacy standalone Web Component files at repository root untouched by TS workspace lint.
      '*.js',
      'tools/**',
    ],
  },
  js.configs.recommended,
  {
    files: [
      'packages/**/*.{ts,tsx}',
      'apps/docs/src/**/*.{ts,tsx}',
      'apps/docs/tests/**/*.{ts,tsx}',
      'fixtures/**/*.{ts,tsx}',
      'scripts/**/*.{ts,tsx}',
    ],
    extends: [...tseslint.configs.strictTypeChecked],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['packages/**/*.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
);
