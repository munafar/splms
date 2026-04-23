import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';

export default [
  {
    ignores: ['dist/', 'node_modules/', 'coverage/', 'jest.config.ts'],
  },
  {
    files: ['src/**/*.ts'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        project: './tsconfig.json',
        ecmaVersion: 2022,
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
    rules: {
      ...tseslint.configs['recommended'].rules,
      '@typescript-eslint/explicit-function-return-type':  ['error', { allowExpressions: true }],
      '@typescript-eslint/no-unused-vars':                 ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any':                'error',
      '@typescript-eslint/consistent-type-imports':        ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises':           'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
];