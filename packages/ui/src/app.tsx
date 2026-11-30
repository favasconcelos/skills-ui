import { useMemo, useState } from 'react';

import { AppHeader } from '#src/components/layout/app-header.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { Spinner } from '#src/components/ui/spinner.tsx';
import { ActiveJobContext } from '#src/contexts/active-job-context.ts';
import { AddPage } from '#src/features/add/add-page.tsx';
import { InstalledPage } from '#src/features/installed/installed-page.tsx';
import { JobsPanel } from '#src/features/jobs/jobs-panel.tsx';
import { useAppConfig } from '#src/hooks/use-app-config.ts';

import type { Scope } from '@skills-manager/shared';
import type { ReactElement } from 'react';
import type { View } from '#src/components/layout/app-header.tsx';

/**
 * Root component: picks the scope and view, and hosts the activity panel.
 */
export function App(): ReactElement {
  const config = useAppConfig();
  const [view, setView] = useState<View>('installed');
  const [chosenScope, setChosenScope] = useState<Scope | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const jobContext = useMemo(() => ({ activeJobId, openJob: setActiveJobId }), [activeJobId]);

  if (config.isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-muted">
        <Spinner />
      </div>
    );
  }
  if (!config.data) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <ErrorMessage error={config.error ?? new Error('Cannot load configuration.')} />
        <p className="mt-3 text-[13px] text-muted">
          Open the URL printed in the terminal by <code className="font-mono">skills-manager</code>.
        </p>
      </div>
    );
  }

  const scope = chosenScope ?? config.data.defaultScope;

  return (
    <ActiveJobContext.Provider value={jobContext}>
      <AppHeader
        view={view}
        onViewChange={setView}
        scopes={config.data.scopes}
        scope={scope}
        onScopeChange={setChosenScope}
        skillsVersion={config.data.skillsVersion}
      />
      <main className="mx-auto max-w-6xl px-6 py-8">
        {view === 'installed' ? (
          <InstalledPage key={scope} scope={scope} />
        ) : (
          <AddPage key={scope} scope={scope} onInstalled={() => setView('installed')} />
        )}
      </main>
      <JobsPanel />
    </ActiveJobContext.Provider>
  );
}
