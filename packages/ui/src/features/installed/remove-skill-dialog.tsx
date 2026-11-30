import { Button } from '#src/components/ui/button.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { Modal } from '#src/components/ui/modal.tsx';
import { useRemoveSkills } from '#src/hooks/use-remove-skills.ts';

import type { Scope, Skill } from '@skills-manager/shared';
import type { ReactElement } from 'react';

export interface RemoveSkillDialogProps {
  skill: Skill | null;
  scope: Scope;
  onClose: () => void;
}

/**
 * Confirmation dialog that removes a skill.
 * @param props - Skill to remove, scope and close handler.
 */
export function RemoveSkillDialog({ skill, scope, onClose }: RemoveSkillDialogProps): ReactElement {
  const remove = useRemoveSkills();

  function close(): void {
    remove.reset();
    onClose();
  }

  async function confirm(): Promise<void> {
    if (!skill) return;
    const result = await remove.mutateAsync({ scope, names: [skill.name] });
    if (result.failed.length === 0) close();
  }

  const failure = remove.data?.failed[0];

  return (
    <Modal
      open={skill !== null}
      onClose={close}
      title="Remove skill"
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={remove.isPending} onClick={() => void confirm()}>
            Remove
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <p>
          Remove <strong className="font-semibold">{skill?.name}</strong> from every agent in the{' '}
          {scope} scope?
        </p>
        <p className="text-[13px] text-muted">
          {skill?.status === 'untracked'
            ? 'This skill is not tracked by the lock file. The folder and any agent links pointing to it will be deleted.'
            : 'The skill and its lock file entry are deleted. You can install it again later.'}
        </p>
        {remove.error ? <ErrorMessage error={remove.error} /> : null}
        {failure ? <ErrorMessage error={new Error(failure.message)} /> : null}
      </div>
    </Modal>
  );
}
