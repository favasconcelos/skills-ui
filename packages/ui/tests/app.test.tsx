import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { App } from '#src/app.tsx';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';

import type { AppConfig, Skill } from '@skills-ui/shared';
import type { ReactNode } from 'react';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function skill(name: string, scope: 'global' | 'project'): Skill {
  return {
    name,
    description: `${name} description`,
    scope,
    path: `/skills/${name}`,
    agents: ['claude-code'],
    status: 'tracked',
    source: 'owner/repo',
    sourceType: 'github',
    sourceUrl: null,
    renamedFrom: null,
    pluginName: null,
    commit: null,
    installedAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  };
}

const config: AppConfig = {
  scopes: ['project', 'global'],
  defaultScope: 'project',
  cwd: '/x',
  skillsVersion: '1.0.0',
  autoCheck: false,
};

function stubApi(options: { config?: AppConfig; configError?: boolean } = {}): void {
  const activeConfig = options.config ?? config;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url === '/api/config') {
        if (options.configError) {
          return Response.json(
            { error: { code: 'INTERNAL', message: 'Unexpected server error.' } },
            { status: 500 },
          );
        }
        return Response.json(activeConfig);
      }
      if (url === '/api/skills?scope=project') {
        return Response.json({ skills: [skill('project-skill', 'project')] });
      }
      if (url === '/api/skills?scope=global') {
        return Response.json({ skills: [skill('global-skill', 'global')] });
      }
      if (url === '/api/agents') return Response.json({ agents: [] });
      if (url === '/api/jobs') return Response.json({ jobs: [] });
      return new Response('not found', { status: 404 });
    }),
  );
}

function renderApp() {
  const queryClient = createTestQueryClient();
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  return render(<App />, { wrapper });
}

test('App: shows the installed view and switches between the two views', async () => {
  // Arrange
  stubApi();

  // Act
  renderApp();

  // Assert
  expect(await screen.findByRole('heading', { name: 'Installed skills' })).toBeTruthy();
  expect(await screen.findByText('project-skill')).toBeTruthy();

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Add skills' }));

  // Assert
  expect(await screen.findByRole('heading', { name: 'Add skills' })).toBeTruthy();

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Installed' }));

  // Assert
  expect(await screen.findByRole('heading', { name: 'Installed skills' })).toBeTruthy();
});

test('App: switching the scope reloads the installed skills for it', async () => {
  // Arrange
  stubApi();
  renderApp();
  expect(await screen.findByText('project-skill')).toBeTruthy();

  // Act
  fireEvent.click(screen.getByRole('radio', { name: 'Global' }));

  // Assert
  expect(await screen.findByText('global-skill')).toBeTruthy();
  expect(screen.queryByText('project-skill')).toBeNull();
});

test('App: explains the error when the configuration cannot be loaded', async () => {
  // Arrange
  stubApi({ configError: true });

  // Act
  renderApp();

  // Assert
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Unexpected server error.');
  expect(screen.getByText(/Open the URL printed in the terminal by/)).toBeTruthy();
});

test('App: shows a plain scope label when only one scope is enabled', async () => {
  // Arrange
  stubApi({ config: { ...config, scopes: ['global'], defaultScope: 'global' } });

  // Act
  renderApp();

  // Assert
  expect(await screen.findByText('Global skills')).toBeTruthy();
  expect(screen.queryByRole('radiogroup', { name: 'Scope' })).toBeNull();
});
