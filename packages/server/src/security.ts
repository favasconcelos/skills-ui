import { randomBytes, timingSafeEqual } from 'node:crypto';

import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

import { AppError } from '#src/errors.ts';

import type { MiddlewareHandler } from 'hono';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

export const TOKEN_HEADER = 'x-skills-manager-token';

/** Creates a random per-launch access token. */
export function createToken(): string {
  return randomBytes(24).toString('base64url');
}

/**
 * Cookies are shared across ports on the same host, so the name is derived from the token
 * to keep several running instances from overwriting each other.
 * @param token - Per-launch access token.
 */
export function cookieName(token: string): string {
  return `skills-manager-${token.slice(0, 8)}`;
}

function hostname(host: string): string {
  return host.startsWith('[') ? host.slice(0, host.indexOf(']') + 1) : (host.split(':')[0] ?? '');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Rejects requests whose Host or Origin is not the local server. This blocks DNS
 * rebinding and cross-site requests from other pages open in the user's browser.
 */
export function hostGuard(): MiddlewareHandler {
  return async (c, next) => {
    const host = c.req.header('host') ?? '';
    if (!LOOPBACK_HOSTS.has(hostname(host))) {
      throw new AppError(403, 'FORBIDDEN_HOST', 'Unexpected Host header.');
    }

    const origin = c.req.header('origin');
    if (origin && origin !== 'null') {
      let originHost = '';
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = '';
      }
      if (originHost !== host) {
        throw new AppError(403, 'FORBIDDEN_ORIGIN', 'Cross-origin requests are not allowed.');
      }
    } else if (origin === 'null') {
      throw new AppError(403, 'FORBIDDEN_ORIGIN', 'Cross-origin requests are not allowed.');
    }

    await next();
  };
}

/**
 * Exchanges the `?t=<token>` link printed by the CLI for an HttpOnly cookie, then
 * redirects to a clean URL.
 * @param token - Per-launch access token.
 */
export function tokenBootstrap(token: string): MiddlewareHandler {
  return async (c, next) => {
    const given = c.req.query('t');
    if (c.req.method === 'GET' && given !== undefined) {
      if (safeEqual(given, token)) {
        setCookie(c, cookieName(token), token, {
          httpOnly: true,
          sameSite: 'Strict',
          path: '/',
        });
      } else {
        deleteCookie(c, cookieName(token), { path: '/' });
      }
      return c.redirect(new URL(c.req.url).pathname);
    }
    await next();
  };
}

/**
 * Requires the access token, from the cookie or the dedicated header, on API routes.
 * @param token - Per-launch access token.
 */
export function requireToken(token: string): MiddlewareHandler {
  return async (c, next) => {
    const given = getCookie(c, cookieName(token)) ?? c.req.header(TOKEN_HEADER) ?? '';
    if (!safeEqual(given, token)) {
      throw new AppError(401, 'UNAUTHORIZED', 'Open the URL printed by skills-manager to sign in.');
    }
    await next();
  };
}
