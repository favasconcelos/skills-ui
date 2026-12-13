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
  test: {
    projects: ['packages/*'],
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.{ts,tsx}'],
      reportsDirectory: './coverage',
      reporter: ['text', 'json-summary', 'json'],
      thresholds: {
        lines: 88,
        statements: 85,
        functions: 82,
        branches: 78,
      },
    },
  },
});
