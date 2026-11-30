import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vite-plus/test';

import {
  buildCheckArgs,
  buildUpdateArgs,
  createSkillsRunner,
  stripAnsi,
} from '#src/skills-runner.ts';

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'sm-runner-'));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

test('buildUpdateArgs: always passes an explicit scope flag and -y', () => {
  // Arrange / Act / Assert
  expect(buildUpdateArgs('global')).toEqual(['update', '-g', '-y']);
  expect(buildUpdateArgs('project', ['a', 'b'])).toEqual(['update', '-p', '-y', 'a', 'b']);
});

test('buildUpdateArgs: rejects names that look like options', () => {
  // Arrange / Act / Assert
  expect(() => buildUpdateArgs('global', ['--all'])).toThrow('Invalid skill name');
});

test('buildCheckArgs: maps scope to a flag', () => {
  // Arrange / Act / Assert
  expect(buildCheckArgs('global')).toEqual(['check', '-g']);
  expect(buildCheckArgs('project')).toEqual(['check', '-p']);
});

test('stripAnsi: removes colour codes', () => {
  // Arrange / Act / Assert
  expect(stripAnsi('\u001b[32mok\u001b[0m')).toBe('ok');
});

test('createSkillsRunner: streams lines from stdout and stderr and reports the exit code', async () => {
  // Arrange
  const bin = join(dir, 'fake-skills.mjs');
  await writeFile(
    bin,
    [
      "console.log('\\u001b[1margs: ' + process.argv.slice(2).join(' ') + '\\u001b[0m');",
      "console.error('warning line');",
      'process.exitCode = 3;',
    ].join('\n'),
  );
  const lines: string[] = [];
  const runner = createSkillsRunner({ cwd: dir, binPath: bin });

  // Act
  const result = await runner.run(['update', '-g'], (line) => lines.push(line));

  // Assert
  expect(result.exitCode).toBe(3);
  expect(lines).toContain('args: update -g');
  expect(lines).toContain('warning line');
});
