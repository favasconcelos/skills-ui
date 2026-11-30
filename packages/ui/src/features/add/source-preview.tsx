import { useState } from 'react';

import { Button } from '#src/components/ui/button.tsx';
import { Checkbox } from '#src/components/ui/checkbox.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { AgentPicker } from '#src/features/add/agent-picker.tsx';
import { useAgents } from '#src/hooks/use-agents.ts';
import { useInstall } from '#src/hooks/use-install.ts';

import type { ResolvedSource, Scope } from '@skills-manager/shared';
import type { ReactElement } from 'react';

export interface SourcePreviewProps {
  source: ResolvedSource;
  scope: Scope;
  preselect: string | null;
  onCancel: () => void;
  onInstalled: () => void;
}

/**
 * Lists the skills found in a source and installs the selected ones.
 * @param props - Resolved source, scope, preselected skills and handlers.
 */
export function SourcePreview({
  source,
  scope,
  preselect,
  onCancel,
  onInstalled,
}: SourcePreviewProps): ReactElement {
  const agents = useAgents();
  const install = useInstall();

  const [chosen, setChosen] = useState<ReadonlySet<string>>(
    () => new Set(preselect && source.skills.some((s) => s.name === preselect) ? [preselect] : []),
  );
  const [targets, setTargets] = useState<ReadonlySet<string> | null>(null);

  const agentList = agents.data ?? [];
  const selectedAgents =
    targets ??
    new Set(
      agentList
        .filter((agent) => agent.detected && (scope === 'project' || agent.supportsGlobal))
        .map((agent) => agent.id),
    );
  const allSelected = chosen.size === source.skills.length;

  function toggleSkill(name: string): void {
    const next = new Set(chosen);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setChosen(next);
  }

  async function submit(): Promise<void> {
    await install.mutateAsync({
      sourceId: source.sourceId,
      scope,
      skills: [...chosen],
      agents: [...selectedAgents],
    });
    onInstalled();
  }

  return (
    <div className="flex flex-col gap-5 rounded-control border border-border p-5">
      <div>
        <h2 className="font-semibold">{source.input}</h2>
        <p className="font-mono text-xs text-faint">
          {source.type}
          {source.commit ? ` · ${source.commit.slice(0, 10)}` : ''}
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-medium text-faint">
            Skills ({chosen.size}/{source.skills.length})
          </h3>
          <button
            type="button"
            className="text-[13px] text-muted hover:text-foreground"
            onClick={() =>
              setChosen(allSelected ? new Set() : new Set(source.skills.map((s) => s.name)))
            }
          >
            {allSelected ? 'Select none' : 'Select all'}
          </button>
        </div>
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-control border border-border">
          {source.skills.map((skill) => (
            <li key={skill.name}>
              <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 hover:bg-surface-hover">
                <Checkbox
                  className="mt-0.5"
                  checked={chosen.has(skill.name)}
                  onChange={() => toggleSkill(skill.name)}
                />
                <span className="min-w-0">
                  <span className="block font-medium">{skill.name}</span>
                  <span className="line-clamp-2 text-[13px] text-muted">{skill.description}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <AgentPicker
        agents={agentList}
        scope={scope}
        selected={selectedAgents}
        onChange={setTargets}
      />

      {install.error ? <ErrorMessage error={install.error} /> : null}

      <div className="flex items-center justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="primary"
          loading={install.isPending}
          disabled={chosen.size === 0 || selectedAgents.size === 0}
          onClick={() => void submit()}
        >
          Install {chosen.size > 0 ? chosen.size : ''} to {scope}
        </Button>
      </div>
    </div>
  );
}
