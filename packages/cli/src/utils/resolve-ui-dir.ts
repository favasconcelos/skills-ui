import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Finds the built UI. Checks the `SKILLS_MANAGER_UI_DIR` override, a `ui` folder next to
 * the bundle, then the sibling workspace build.
 * @param env - Environment to read the override from.
 * @param bundleDir - Directory of the running bundle.
 */
export function resolveUiDir(
  env: NodeJS.ProcessEnv = process.env,
  bundleDir = dirname(fileURLToPath(import.meta.url)),
): string | undefined {
  const candidates = [
    env.SKILLS_MANAGER_UI_DIR,
    join(bundleDir, 'ui'),
    resolve(bundleDir, '../../ui/dist'),
  ];

  for (const candidate of candidates) {
    if (candidate && existsSync(join(candidate, 'index.html'))) return resolve(candidate);
  }
  return undefined;
}
