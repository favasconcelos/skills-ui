import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/cli.ts'],
    format: ['esm'],
    dts: false,
    deps: {
      alwaysBundle: [/^@skills-manager\//],
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
