import * as skills from 'skills';

/** The subset of the `skills` package API used by core; injectable for tests. */
export interface SkillsLib {
  version: string;
  listSkills: typeof skills.listSkills;
  installSkills: typeof skills.installSkills;
  removeSkills: typeof skills.removeSkills;
  resolveSource: typeof skills.resolveSource;
  detectAgents: typeof skills.detectAgents;
  getSupportedAgents: typeof skills.getSupportedAgents;
}

export const defaultSkillsLib: SkillsLib = {
  version: skills.version,
  listSkills: skills.listSkills,
  installSkills: skills.installSkills,
  removeSkills: skills.removeSkills,
  resolveSource: skills.resolveSource,
  detectAgents: skills.detectAgents,
  getSupportedAgents: skills.getSupportedAgents,
};
