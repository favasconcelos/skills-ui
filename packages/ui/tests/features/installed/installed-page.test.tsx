import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { InstalledPage } from '#src/features/installed/installed-page.tsx';
import { createAppWrapper } from '#tests/helpers/app-wrapper.tsx';

import type { Agent, Job, Skill } from '@skills-ui/shared';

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

function skill(overrides: Partial<Skill> & Pick<Skill, 'name'>): Skill {
  return {
    description: 'A demo skill',
    scope: 'global',
    path: '/skills/alpha',
    agents: ['claude-code'],
    status: 'tracked',
    source: 'owner/repo',
    sourceType: 'github',
    sourceUrl: 'https://github.com/owner/repo.git',
    renamedFrom: null,
    pluginName: null,
    commit: 'abc123',
    installedAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

const alpha = skill({ name: 'alpha' });
const beta = skill({
  name: 'beta',
  description: 'A local skill',
  status: 'untracked',
  source: null,
  sourceType: null,
  sourceUrl: null,
  agents: ['codex'],
});

const checkJob: Job = {
  id: 'check-1',
  kind: 'check',
  label: 'Check for updates',
  scope: 'global',
  targets: [],
  status: 'succeeded',
  createdAt: '2026-11-30T09:00:00.000Z',
  finishedAt: '2026-11-30T09:00:05.000Z',
  error: null,
  checkResult: { outdated: ['alpha'], modified: [] },
};

const config = {
  scopes: ['global'],
  defaultScope: 'global',
  cwd: '/x',
  skillsVersion: '1.0.0',
  autoCheck: false,
};

interface FetchCall {
  url: string;
  init: RequestInit | undefined;
}

function stubRoutes(): FetchCall[] {
  const calls: FetchCall[] = [];
  const handler = (url: string): Response => {
    if (url === '/api/skills?scope=global') return Response.json({ skills: [alpha, beta] });
    if (url === '/api/agents') return Response.json({ agents: [agent] });
    if (url === '/api/jobs') return Response.json({ jobs: [checkJob] });
    if (url === '/api/config') return Response.json(config);
    if (url === '/api/skills/alpha?scope=global') {
      return Response.json({ skill: alpha, content: '# Alpha\n', files: ['SKILL.md'] });
    }
    if (url === '/api/skills/remove') {
      return Response.json({ removed: ['beta'], notFound: [], failed: [] });
    }
    if (url === '/api/check') {
      return Response.json(
        { job: { ...checkJob, id: 'check-2', status: 'queued', finishedAt: null } },
        { status: 202 },
      );
    }
    if (url === '/api/update') {
      return Response.json(
        { job: { ...checkJob, id: 'update-2', kind: 'update', status: 'queued' } },
        { status: 202 },
      );
    }
    return new Response('not found', { status: 404 });
  };

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      calls.push({ url, init });
      return handler(url);
    }),
  );
  return calls;
}

function bodyOf(call: FetchCall | undefined): unknown {
  const body = call?.init?.body;
  return typeof body === 'string' ? JSON.parse(body) : undefined;
}

function renderPage(openJob = vi.fn()) {
  const calls = stubRoutes();
  render(<InstalledPage scope="global" />, { wrapper: createAppWrapper(openJob).wrapper });
  return { calls, openJob };
}

test('InstalledPage: lists skills with their update state and source link', async () => {
  // Arrange / Act
  renderPage();

  // Assert
  expect(await screen.findByText('alpha')).toBeTruthy();
  expect(screen.getByText('beta')).toBeTruthy();
  expect(screen.getByText('Update available')).toBeTruthy();
  expect(screen.getByText('beta').closest('li')?.textContent).toContain('Untracked');
  expect(screen.getByRole('link', { name: 'owner/repo' }).getAttribute('href')).toBe(
    'https://github.com/owner/repo',
  );
});

test('InstalledPage: filters by text and status', async () => {
  // Arrange
  renderPage();
  await screen.findByText('alpha');
  const filter = screen.getByRole('textbox', { name: 'Filter skills' });

  // Act
  fireEvent.change(filter, { target: { value: 'local' } });

  // Assert
  expect(screen.queryByText('alpha')).toBeNull();
  expect(screen.getByText('beta')).toBeTruthy();

  // Act
  fireEvent.change(filter, { target: { value: '' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Untracked' }));

  // Assert
  expect(screen.queryByText('alpha')).toBeNull();
  expect(screen.getByText('beta')).toBeTruthy();
});

test('InstalledPage: starts a check and opens its job in the activity panel', async () => {
  // Arrange
  const { calls, openJob } = renderPage();
  await screen.findByText('alpha');

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Check for updates' }));

  // Assert
  await waitFor(() => expect(openJob).toHaveBeenCalledWith('check-2'));
  expect(bodyOf(calls.find((call) => call.url === '/api/check'))).toEqual({ scope: 'global' });
});

test('InstalledPage: updates all skills in the scope', async () => {
  // Arrange
  const { calls, openJob } = renderPage();
  await screen.findByText('alpha');

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Update all' }));

  // Assert
  await waitFor(() => expect(openJob).toHaveBeenCalledWith('update-2'));
  expect(bodyOf(calls.find((call) => call.url === '/api/update'))).toEqual({ scope: 'global' });
});

test('InstalledPage: removes a skill from the confirmation dialog', async () => {
  // Arrange
  const { calls } = renderPage();
  await screen.findByText('beta');

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Remove beta' }));
  expect(await screen.findByText('Remove skill')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

  // Assert
  await waitFor(() => expect(calls.some((call) => call.url === '/api/skills/remove')).toBe(true));
  expect(bodyOf(calls.find((call) => call.url === '/api/skills/remove'))).toEqual({
    scope: 'global',
    names: ['beta'],
  });
  await waitFor(() => expect(screen.queryByText('Remove skill')).toBeNull());
});

test('InstalledPage: opens the detail drawer for a skill', async () => {
  // Arrange
  renderPage();
  await screen.findByText('alpha');

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'alpha' }));

  // Assert
  expect(await screen.findByText('Files (1)')).toBeTruthy();
  expect(screen.getAllByText('SKILL.md')).toHaveLength(2);
});
