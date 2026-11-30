import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

import type { Scope } from '@skills-manager/shared';

import { CoreError } from '#src/errors.ts';

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[A-Za-z]/g;
const LINE_BREAK = /\r\n|\r|\n/;

export interface RunResult {
  exitCode: number;
}

export interface SkillsRunner {
  run(args: readonly string[], onLine: (line: string) => void): Promise<RunResult>;
}

export interface SkillsRunnerOptions {
  cwd: string;
  /** Path to the `skills` CLI entry. Defaults to the pinned dependency. */
  binPath?: string;
}

/**
 * Removes ANSI escape sequences from CLI output.
 * @param text - Raw output.
 */
export function stripAnsi(text: string): string {
  return text.replace(ANSI, '');
}

/**
 * Builds the arguments for `skills update`. The scope is always explicit because
 * `update -y` would otherwise pick one from the working directory.
 * @param scope - Scope to update.
 * @param names - Skills to update; all when empty.
 */
export function buildUpdateArgs(scope: Scope, names: readonly string[] = []): string[] {
  assertSafeNames(names);
  return ['update', scope === 'global' ? '-g' : '-p', '-y', ...names];
}

/**
 * Builds the arguments for `skills check`.
 * @param scope - Scope to check.
 */
export function buildCheckArgs(scope: Scope): string[] {
  return ['check', scope === 'global' ? '-g' : '-p'];
}

function assertSafeNames(names: readonly string[]): void {
  for (const name of names) {
    if (name.startsWith('-')) {
      throw new CoreError('INVALID_INPUT', `Invalid skill name "${name}".`);
    }
  }
}

function resolveBinPath(): string {
  return createRequire(import.meta.url).resolve('skills/bin/cli.mjs');
}

/**
 * Creates a runner that executes the pinned `skills` CLI as a child process.
 * Used for operations the library API does not cover (check, update).
 * @param options - Working directory and optional CLI path override.
 */
export function createSkillsRunner({ cwd, binPath }: SkillsRunnerOptions): SkillsRunner {
  return {
    run(args, onLine) {
      return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [binPath ?? resolveBinPath(), ...args], {
          cwd,
          stdio: ['ignore', 'pipe', 'pipe'],
          env: { ...process.env, DISABLE_TELEMETRY: '1', NO_COLOR: '1', FORCE_COLOR: '0' },
        });

        const pending = { stdout: '', stderr: '' };

        function feed(stream: 'stdout' | 'stderr', chunk: string): void {
          const parts = (pending[stream] + chunk).split(LINE_BREAK);
          pending[stream] = parts.pop() ?? '';
          for (const part of parts) {
            const line = stripAnsi(part).trimEnd();
            if (line) onLine(line);
          }
        }

        child.stdout.setEncoding('utf-8').on('data', (chunk: string) => feed('stdout', chunk));
        child.stderr.setEncoding('utf-8').on('data', (chunk: string) => feed('stderr', chunk));
        child.on('error', reject);
        child.on('close', (code) => {
          for (const stream of ['stdout', 'stderr'] as const) {
            const line = stripAnsi(pending[stream]).trimEnd();
            if (line) onLine(line);
          }
          resolve({ exitCode: code ?? 1 });
        });
      });
    },
  };
}
