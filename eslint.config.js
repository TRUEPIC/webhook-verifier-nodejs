import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import node from 'eslint-plugin-n'
import tseslint from 'typescript-eslint'

// Kept as JS: ESLint 10 still needs `jiti` or an unstable flag to load a TS
// config file.
export default defineConfig([
  {
    ignores: ['dist'],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  node.configs['flat/recommended-module'],
  {
    settings: {
      n: {
        // Only `dist` is published, so map source to its build output for the
        // `n/no-unpublished-*` rules to check library code.
        convertPath: [
          {
            include: ['src/**/*.ts'],
            exclude: ['src/**/*.test.ts', 'src/**/*.test-d.ts'],
            replace: ['^src/(.+)\\.ts$', 'dist/$1.js'],
          },
        ],
      },
    },
    rules: {
      // Match `tsc`'s `noUnusedParameters`, which allows a leading underscore.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      // `tsc` resolves type imports, including `.js` specifiers that map to
      // `.ts` source, which this rule can't follow.
      'n/no-missing-import': ['error', { ignoreTypeImport: true }],
    },
  },
  {
    files: ['**/*.cjs'],
    ...node.configs['flat/recommended-script'],
  },
  {
    files: ['**/*.cjs'],
    rules: {
      // CommonJS files can only load modules with `require()`.
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  prettier,
])
