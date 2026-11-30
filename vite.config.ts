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
    sortImports: true,
  },
});
