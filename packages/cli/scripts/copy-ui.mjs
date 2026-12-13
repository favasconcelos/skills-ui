#!/usr/bin/env node

import { existsSync } from 'node:fs';
/**
 * Copies the built UI into the CLI bundle. The server looks for a `ui` folder next to the
 * bundle first, so the published tarball ships its assets and needs no workspace build.
 */
import { cp, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(packageDir, '../ui/dist');
const target = join(packageDir, 'dist/ui');

if (!existsSync(join(source, 'index.html'))) {
  console.error(`copy-ui: no built UI at ${source}; run \`npm run build:ui\` first.`);
  process.exit(1);
}

await rm(target, { recursive: true, force: true });
await cp(source, target, { recursive: true });
console.error(`copy-ui: copied ${source} to ${target}`);
