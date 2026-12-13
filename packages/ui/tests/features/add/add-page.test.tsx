import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { AddPage } from '#src/features/add/add-page.tsx';
import { createAppWrapper } from '#tests/helpers/app-wrapper.tsx';

import type { Agent, SearchResult } from '@skills-ui/shared';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const agent: Agent = {
  id: 'claude-code',
  name: 'Claude Code',
  detected: true,
  universal: false,
  supportsGlobal: true,
};

const searchResult: SearchResult = {
  id: 'result-1',
  source: 'owner/repo',
  skillId: 'alpha',
  name: 'alpha',
  installs: 42,
};

const resolved = {
  sourceId: 'preview-1',
  input: 'owner/repo',
  type: 'github',
  url: 'https://github.com/owner/repo',
  ref: null,
  commit: 'abc123',
  skills: [{ name: 'alpha', description: 'A demo skill', path: 'alpha', pluginName: null }],
};

const job = {
  id: 'install-1',
  kind: 'install',
  label: 'Install alpha',
  scope: 'global',
  targets: ['alpha'],
  status: 'queued',
  createdAt: '2026-11-30T10:00:00.000Z',
  finishedAt: null,
  error: null,
  checkResult: null,
};

interface FetchCall {
  url: string;
  init: RequestInit | undefined;
}

function stubRoutes(
  handler: (url: string, init: RequestInit | undefined) => Response,
): FetchCall[] {
  const calls: FetchCall[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      calls.push({ url, init });
      return handler(url, init);
    }),
  );
  return calls;
}

function defaultHandler(url: string): Response {
  if (url.startsWith('/api/search'))
    return Response.json({ query: 'react', results: [searchResult] });
  if (url === '/api/sources/resolve') return Response.json(resolved);
  if (url === '/api/agents') return Response.json({ agents: [agent] });
  if (url === '/api/install') return Response.json({ job }, { status: 202 });
  return new Response('not found', { status: 404 });
}

function bodyOf(call: FetchCall): unknown {
  const body = call.init?.body;
  return typeof body === 'string' ? JSON.parse(body) : undefined;
}

test('AddPage: searches, previews a result and installs it to the detected agent', async () => {
  // Arrange
  const calls = stubRoutes(defaultHandler);
  const openJob = vi.fn();
  const onInstalled = vi.fn();
  render(<AddPage scope="global" onInstalled={onInstalled} />, {
    wrapper: createAppWrapper(openJob).wrapper,
  });

  // Act
  fireEvent.change(screen.getByRole('textbox', { name: 'Search or source' }), {
    target: { value: 'react' },
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Preview' }));

  // Assert — the source preview appears with the skill preselected.
  expect(await screen.findByText('A demo skill')).toBeTruthy();
  const installButton = screen.getByRole('button', { name: 'Install 1 to global' });
  await waitFor(() => expect((installButton as HTMLButtonElement).disabled).toBe(false));

  // Act
  fireEvent.click(installButton);

  // Assert
  await waitFor(() => expect(onInstalled).toHaveBeenCalledOnce());
  expect(openJob).toHaveBeenCalledWith('install-1');
  const resolveCall = calls.find((call) => call.url === '/api/sources/resolve');
  const installCall = calls.find((call) => call.url === '/api/install');
  expect(bodyOf(resolveCall as FetchCall)).toEqual({ source: 'owner/repo' });
  expect(bodyOf(installCall as FetchCall)).toEqual({
    sourceId: 'preview-1',
    scope: 'global',
    skills: ['alpha'],
    agents: ['claude-code'],
  });
});

test('AddPage: a pasted source is resolved directly instead of searched', async () => {
  // Arrange
  const calls = stubRoutes(defaultHandler);
  render(<AddPage scope="global" onInstalled={vi.fn()} />, {
    wrapper: createAppWrapper().wrapper,
  });

  // Act
  fireEvent.change(screen.getByRole('textbox', { name: 'Search or source' }), {
    target: { value: 'owner/repo' },
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Resolve source' }));

  // Assert
  expect(await screen.findByText('A demo skill')).toBeTruthy();
  expect(calls.some((call) => call.url.startsWith('/api/search'))).toBe(false);
  expect(bodyOf(calls.find((call) => call.url === '/api/sources/resolve') as FetchCall)).toEqual({
    source: 'owner/repo',
  });
});

test('AddPage: shows the upstream error and its fix when a source cannot be resolved', async () => {
  // Arrange
  stubRoutes((url) => {
    if (url === '/api/sources/resolve') {
      return Response.json(
        {
          error: {
            code: 'UPSTREAM',
            message: 'Repository not found.',
            fix: 'Check the URL and try again.',
          },
        },
        { status: 502 },
      );
    }
    return defaultHandler(url);
  });
  render(<AddPage scope="global" onInstalled={vi.fn()} />, {
    wrapper: createAppWrapper().wrapper,
  });

  // Act
  fireEvent.change(screen.getByRole('textbox', { name: 'Search or source' }), {
    target: { value: 'owner/missing' },
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Resolve source' }));

  // Assert
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Repository not found.');
  expect(alert.textContent).toContain('Check the URL and try again.');
});
