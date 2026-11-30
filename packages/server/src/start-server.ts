import type { AddressInfo } from 'node:net';

import { serve } from '@hono/node-server';
import type { Core } from '@skills-manager/core';
import type { Scope } from '@skills-manager/shared';

import { createApp } from '#src/app.ts';
import { createToken } from '#src/security.ts';

export interface StartServerOptions {
  core: Core;
  scopes: readonly Scope[];
  uiDir?: string;
  /** 0 picks a free port. */
  port?: number;
  token?: string;
  autoCheck?: boolean;
}

export interface RunningServer {
  url: string;
  port: number;
  token: string;
  close(): Promise<void>;
}

/**
 * Starts the HTTP server bound to the loopback interface only.
 * @param options - Core services, enabled scopes, UI directory, port and token.
 */
export function startServer({
  core,
  scopes,
  uiDir,
  port = 0,
  token = createToken(),
  autoCheck,
}: StartServerOptions): Promise<RunningServer> {
  const app = createApp({ core, scopes, token, uiDir, autoCheck });

  return new Promise((resolve, reject) => {
    const server = serve({ fetch: app.fetch, hostname: '127.0.0.1', port }, (info: AddressInfo) => {
      resolve({
        url: `http://127.0.0.1:${info.port}/?t=${token}`,
        port: info.port,
        token,
        close: () =>
          new Promise<void>((done) => {
            if ('closeAllConnections' in server) server.closeAllConnections();
            server.close(() => done());
          }),
      });
    });
    server.on('error', reject);
  });
}
