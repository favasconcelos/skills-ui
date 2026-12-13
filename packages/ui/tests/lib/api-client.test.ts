import { appConfigSchema, jobResponseSchema } from '@skills-ui/shared';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { ApiClientError, apiRequest } from '#src/lib/api-client.ts';

import type { AppConfig } from '@skills-ui/shared';

afterEach(() => {
  vi.unstubAllGlobals();
});

const config: AppConfig = {
  scopes: ['global'],
  defaultScope: 'global',
  cwd: '/x',
  skillsVersion: '1.0.0',
  autoCheck: true,
};

function stubFetch(handler: () => Response | Promise<Response>): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async () => await handler());
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

test('apiRequest: sends a GET and parses the response with the shared schema', async () => {
  // Arrange
  const fetchMock = stubFetch(() => Response.json(config));

  // Act
  const result = await apiRequest('/config', appConfigSchema);

  // Assert
  expect(result).toEqual(config);
  expect(fetchMock).toHaveBeenCalledWith('/api/config', {
    method: 'GET',
    signal: undefined,
    headers: undefined,
    body: undefined,
  });
});

test('apiRequest: sends a JSON POST body and forwards the abort signal', async () => {
  // Arrange
  const controller = new AbortController();
  const job = {
    id: 'j',
    kind: 'update',
    label: '',
    scope: 'global',
    targets: [],
    status: 'queued',
    createdAt: '2026-11-30T10:00:00.000Z',
    finishedAt: null,
    error: null,
    checkResult: null,
  };
  const fetchMock = stubFetch(() => Response.json({ job }, { status: 202 }));

  // Act
  const result = await apiRequest('/update', jobResponseSchema, {
    method: 'POST',
    body: { scope: 'global' },
    signal: controller.signal,
  });

  // Assert
  expect(result.job).toMatchObject({ id: 'j' });
  expect(fetchMock).toHaveBeenCalledWith('/api/update', {
    method: 'POST',
    signal: controller.signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scope: 'global' }),
  });
});

test('apiRequest: maps the error body to an ApiClientError with code and fix', async () => {
  // Arrange
  stubFetch(() =>
    Response.json(
      { error: { code: 'SCOPE_DISABLED', message: 'Not enabled.', fix: 'Restart with -l.' } },
      { status: 403 },
    ),
  );

  // Act / Assert
  await expect(apiRequest('/config', appConfigSchema)).rejects.toMatchObject({
    name: 'ApiClientError',
    status: 403,
    code: 'SCOPE_DISABLED',
    message: 'Not enabled.',
    fix: 'Restart with -l.',
  } satisfies Partial<ApiClientError>);
});

test('apiRequest: falls back to a generic error for a malformed error body', async () => {
  // Arrange
  stubFetch(() => new Response('not json', { status: 500 }));

  // Act / Assert
  await expect(apiRequest('/config', appConfigSchema)).rejects.toMatchObject({
    status: 500,
    code: 'HTTP',
    message: 'Request failed (500).',
  } satisfies Partial<ApiClientError>);
});

test('apiRequest: reports a network failure as code NETWORK', async () => {
  // Arrange
  stubFetch(() => Promise.reject(new TypeError('fetch failed')));

  // Act / Assert
  await expect(apiRequest('/config', appConfigSchema)).rejects.toMatchObject({
    status: 0,
    code: 'NETWORK',
    message: 'Cannot reach the skills-ui server.',
  } satisfies Partial<ApiClientError>);
});

test('apiRequest: lets an AbortError through unchanged', async () => {
  // Arrange
  const abort = new DOMException('Aborted', 'AbortError');
  stubFetch(() => Promise.reject(abort));

  // Act / Assert
  await expect(apiRequest('/config', appConfigSchema)).rejects.toBe(abort);
});

test('apiRequest: rejects a response that does not match the schema', async () => {
  // Arrange
  stubFetch(() => Response.json({ nope: true }));

  // Act / Assert
  await expect(apiRequest('/config', appConfigSchema)).rejects.toThrow();
});
