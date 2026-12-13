import { expect, test } from 'vite-plus/test';

import { createSearchClient } from '#src/search-client.ts';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

test('search: maps the skills.sh response and sends the query', async () => {
  // Arrange
  let requested = '';
  const fetch = async (input: string | Request | URL): Promise<Response> => {
    requested = input instanceof URL ? input.href : '';
    return jsonResponse({
      skills: [{ id: 'a/b/c', source: 'a/b', skillId: 'c', name: 'c', installs: 5 }],
    });
  };
  const client = createSearchClient({ fetch, baseUrl: 'https://example.test' });

  // Act
  const result = await client.search('react', 5);

  // Assert
  expect(result.results).toEqual([
    { id: 'a/b/c', source: 'a/b', skillId: 'c', name: 'c', installs: 5 },
  ]);
  expect(requested).toBe('https://example.test/api/search?q=react&limit=5');
});

test('search: throws an upstream error when the transport fails', async () => {
  // Arrange
  const client = createSearchClient({
    fetch: async () => Promise.reject(new Error('offline')),
  });

  // Act / Assert
  await expect(client.search('react')).rejects.toMatchObject({ code: 'UPSTREAM' });
});

test('search: throws an upstream error on a non-OK response', async () => {
  // Arrange
  const client = createSearchClient({ fetch: async () => jsonResponse({}, 500) });

  // Act / Assert
  await expect(client.search('react')).rejects.toMatchObject({ code: 'UPSTREAM' });
});

test('search: throws an upstream error on an unexpected payload', async () => {
  // Arrange
  const client = createSearchClient({ fetch: async () => jsonResponse({ nope: true }) });

  // Act / Assert
  await expect(client.search('react')).rejects.toMatchObject({ code: 'UPSTREAM' });
});
