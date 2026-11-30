import { createCore } from '@skills-manager/core';
import { startServer } from '@skills-manager/server';
import { defineCommand } from 'citty';
import open from 'open';

import { parsePort } from '#src/utils/parse-port.ts';
import { resolveScopes } from '#src/utils/resolve-scopes.ts';
import { resolveUiDir } from '#src/utils/resolve-ui-dir.ts';

import pkg from '../../package.json' with { type: 'json' };

export const serveCommand = defineCommand({
  meta: {
    name: 'skills-manager',
    version: pkg.version,
    description: 'Manage installed agent skills from the browser.',
  },
  args: {
    global: {
      type: 'boolean',
      alias: 'g',
      description: 'Manage global skills (default when no scope flag is given).',
    },
    local: {
      type: 'boolean',
      alias: 'l',
      description: 'Manage project skills of the current directory. Combine with -g for both.',
    },
    port: {
      type: 'string',
      alias: 'p',
      description: 'Port to listen on. Defaults to a free port.',
    },
    check: {
      type: 'boolean',
      default: true,
      description: 'Check for skill updates when the page opens. Use --no-check to skip.',
    },
    open: {
      type: 'boolean',
      default: true,
      description: 'Open the browser. Use --no-open to skip.',
    },
  },
  async run({ args }) {
    const scopes = resolveScopes({ global: args.global, local: args.local });
    const uiDir = resolveUiDir();
    if (!uiDir) console.error('Warning: the UI is not built. Run `npm run build`.');

    const core = createCore({ cwd: process.cwd() });
    const server = await startServer({
      core,
      scopes,
      uiDir,
      port: parsePort(args.port),
      autoCheck: args.check,
    });

    console.error(`skills-manager (${scopes.join(' + ')}) running at:\n\n  ${server.url}\n`);
    console.error('Press Ctrl+C to stop.');
    if (args.open) await open(server.url).catch(() => undefined);

    const shutdown = (): void => {
      void Promise.all([server.close(), core.dispose()]).finally(() => process.exit(0));
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  },
});
