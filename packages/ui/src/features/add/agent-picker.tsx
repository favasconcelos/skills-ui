import { useState } from 'react';

import { Checkbox } from '#src/components/ui/checkbox.tsx';

import type { Agent, Scope } from '@skills-manager/shared';
import type { ReactElement } from 'react';

export interface AgentPickerProps {
  agents: readonly Agent[];
  scope: Scope;
  selected: ReadonlySet<string>;
  onChange: (selected: Set<string>) => void;
}

/**
 * Lets the user choose which agents a skill is installed for.
 * @param props - Available agents, scope, selection and change handler.
 */
export function AgentPicker({ agents, scope, selected, onChange }: AgentPickerProps): ReactElement {
  const [showAll, setShowAll] = useState(false);
  const usable = agents.filter((agent) => scope === 'project' || agent.supportsGlobal);
  const visible = usable.filter((agent) => showAll || agent.detected || selected.has(agent.id));
  const hidden = usable.length - visible.length;

  function toggle(id: string): void {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-xs font-medium text-faint">Install to agents</legend>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {visible.map((agent) => (
          <label key={agent.id} className="flex cursor-pointer items-center gap-2 text-[13px]">
            <Checkbox checked={selected.has(agent.id)} onChange={() => toggle(agent.id)} />
            <span className="truncate">{agent.name}</span>
          </label>
        ))}
      </div>
      {hidden > 0 || showAll ? (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="self-start text-[13px] text-muted hover:text-foreground"
        >
          {showAll ? 'Show detected agents only' : `Show ${hidden} more agents`}
        </button>
      ) : null}
    </fieldset>
  );
}
