import { defineConfig } from 'vite-plus';

export default defineConfig({
  lint: {
    ignorePatterns: ['**/dist/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      'no-console': ['error', { allow: ['error'] }],
    },
  },
  fmt: {
    ignorePatterns: ['**/dist/**'],
    singleQuote: true,
    sortImports: {
      groups: [
        'builtin',
        'external',
        ['internal', 'subpath'],
        ['parent', 'sibling', 'index'],
        'type-builtin',
        { newlinesBetween: false },
        'type-external',
        { newlinesBetween: false },
        ['type-internal', 'type-subpath'],
        { newlinesBetween: false },
        ['type-parent', 'type-sibling', 'type-index'],
        'unknown',
      ],
    },
  },
});
