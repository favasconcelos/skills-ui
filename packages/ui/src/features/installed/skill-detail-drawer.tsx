import { Suspense, lazy } from 'react';

import { Badge } from '#src/components/ui/badge.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { Modal } from '#src/components/ui/modal.tsx';
import { Spinner } from '#src/components/ui/spinner.tsx';
import { useSkillDetail } from '#src/hooks/use-skill-detail.ts';
import { formatRelative } from '#src/lib/format.ts';

import type { Agent, Scope } from '@skills-manager/shared';
import type { ReactElement } from 'react';

const MarkdownView = lazy(() =>
  import('#src/components/markdown-view.tsx').then((module) => ({ default: module.MarkdownView })),
);

export interface SkillDetailDrawerProps {
  name: string | null;
  scope: Scope;
  agents: readonly Agent[];
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="min-w-0 break-words text-[13px]">{children}</dd>
    </div>
  );
}

/**
 * Drawer showing a skill's metadata, agents and SKILL.md.
 * @param props - Skill name, scope, agents and close handler.
 */
export function SkillDetailDrawer({
  name,
  scope,
  agents,
  onClose,
}: SkillDetailDrawerProps): ReactElement {
  const { data, isLoading, error } = useSkillDetail(scope, name);
  const agentNames = new Map(agents.map((agent) => [agent.id, agent.name]));

  return (
    <Modal open={name !== null} onClose={onClose} title={name ?? ''} variant="drawer">
      {isLoading ? (
        <div className="flex items-center gap-2 text-muted">
          <Spinner /> Loading…
        </div>
      ) : null}
      {error ? <ErrorMessage error={error} /> : null}
      {data ? (
        <div className="flex flex-col gap-6">
          <p className="text-muted">{data.skill.description}</p>

          <dl className="grid grid-cols-2 gap-4">
            <Field label="Source">{data.skill.source ?? 'Local (untracked)'}</Field>
            <Field label="Status">
              <Badge>{data.skill.status === 'tracked' ? 'Tracked' : 'Untracked'}</Badge>
            </Field>
            <Field label="Installed">
              {data.skill.installedAt ? formatRelative(data.skill.installedAt) : '—'}
            </Field>
            <Field label="Updated">
              {data.skill.updatedAt ? formatRelative(data.skill.updatedAt) : '—'}
            </Field>
            <Field label="Commit">
              <span className="font-mono">{data.skill.commit?.slice(0, 10) ?? '—'}</span>
            </Field>
            <Field label="Path">
              <span className="font-mono text-xs">{data.skill.path}</span>
            </Field>
            <div className="col-span-2">
              <Field label="Agents">
                <span className="flex flex-wrap gap-1.5">
                  {data.skill.agents.map((id) => (
                    <Badge key={id}>{agentNames.get(id) ?? id}</Badge>
                  ))}
                </span>
              </Field>
            </div>
          </dl>

          <section>
            <h3 className="mb-2 text-xs font-medium text-faint">Files ({data.files.length})</h3>
            <ul className="max-h-40 overflow-y-auto rounded-control border border-border bg-background-subtle p-2 font-mono text-xs text-muted">
              {data.files.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-medium text-faint">SKILL.md</h3>
            <div className="rounded-control border border-border p-4">
              {data.content ? (
                <Suspense fallback={<Spinner />}>
                  <MarkdownView content={data.content} />
                </Suspense>
              ) : (
                <p className="text-muted">No SKILL.md found.</p>
              )}
            </div>
          </section>
        </div>
      ) : null}
    </Modal>
  );
}
