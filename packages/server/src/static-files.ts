import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

import type { Handler } from 'hono';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

async function readIfFile(path: string): Promise<Buffer | undefined> {
  try {
    if (!(await stat(path)).isFile()) return undefined;
    return await readFile(path);
  } catch {
    return undefined;
  }
}

/**
 * Serves the built UI with a single-page-app fallback to `index.html`.
 * @param root - Absolute directory containing the UI build, or undefined when absent.
 */
export function createStaticHandler(root: string | undefined): Handler {
  return async (c) => {
    if (!root) {
      return c.text('The UI is not built. Run `npm run build` in the repository root.', 503);
    }

    let pathname: string;
    try {
      pathname = decodeURIComponent(new URL(c.req.url).pathname);
    } catch {
      return c.text('Bad request', 400);
    }

    const target = normalize(join(root, pathname));
    const inside = target === root || target.startsWith(root + sep);
    const hasExtension = extname(pathname) !== '';

    const file = inside && hasExtension ? await readIfFile(target) : undefined;
    if (file) {
      const type = MIME[extname(target)] ?? 'application/octet-stream';
      const cache = pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'no-cache';
      return c.body(new Uint8Array(file), 200, { 'Content-Type': type, 'Cache-Control': cache });
    }
    if (hasExtension) return c.text('Not found', 404);

    const index = await readIfFile(join(root, 'index.html'));
    if (!index) return c.text('Not found', 404);
    return c.body(new Uint8Array(index), 200, {
      'Content-Type': MIME['.html'] ?? 'text/html',
      'Cache-Control': 'no-store',
    });
  };
}
