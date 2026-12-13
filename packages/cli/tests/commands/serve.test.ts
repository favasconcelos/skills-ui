import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runCommand } from 'citty';
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test';

import { serveCommand } from '#src/commands/serve.ts';

import type { MockInstance } from 'vite-plus/test';

const mocks = vi.hoisted(() => ({
  createCore: vi.fn(),
  startServer: vi.fn(),
  open: vi.fn(),
  close: vi.fn(),
  dispose: vi.fn(),
}));

vi.mock('@skills-ui/core', () => ({ createCore: mocks.createCore }));
vi.mock('@skills-ui/server', () => ({ startServer: mocks.startServer }));
vi.mock('open', () => ({ default: mocks.open }));

const SERVER_URL = 'http://127.0.0.1:5555/?t=test-token';
const ORIGINAL_UI_DIR = process.env.SKILLS_UI_DIR;

let uiDir: string;
let core: { dispose: typeof mocks.dispose };
let signals: Map<string, () => void>;
let exitSpy: MockInstance<typeof process.exit>;
let errorSpy: MockInstance<typeof console.error>;

beforeEach(async () => {
  uiDir = await mkdtemp(join(tmpdir(), 'sm-serve-'));
  await writeFile(join(uiDir, 'index.html'), '');
  process.env.SKILLS_UI_DIR = uiDir;

  core = { dispose: mocks.dispose };
  mocks.createCore.mockReturnValue(core);
  mocks.startServer.mockResolvedValue({
    url: SERVER_URL,
    port: 5555,
    token: 'test-token',
    close: mocks.close,
  });
  mocks.open.mockResolvedValue(undefined);
  mocks.close.mockResolvedValue(undefined);
  mocks.dispose.mockResolvedValue(undefined);

  signals = new Map();
  vi.spyOn(process, 'once').mockImplementation(((
    event: string | symbol,
    listener: (...args: unknown[]) => void,
  ) => {
    signals.set(String(event), () => listener());
    return process;
  }) as typeof process.once);
  exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  if (ORIGINAL_UI_DIR === undefined) delete process.env.SKILLS_UI_DIR;
  else process.env.SKILLS_UI_DIR = ORIGINAL_UI_DIR;
  await rm(uiDir, { recursive: true, force: true });
});

test('serve: starts with the global scope, update checks and the browser by default', async () => {
  // Act
  await runCommand(serveCommand, { rawArgs: [] });

  // Assert
  expect(mocks.createCore).toHaveBeenCalledWith({ cwd: process.cwd() });
  expect(mocks.startServer).toHaveBeenCalledWith({
    core,
    scopes: ['global'],
    uiDir,
    port: 0,
    autoCheck: true,
  });
  expect(mocks.open).toHaveBeenCalledWith(SERVER_URL);
  expect(errorSpy).toHaveBeenCalledWith(`skills-ui (global) running at:\n\n  ${SERVER_URL}\n`);
  expect(errorSpy).toHaveBeenCalledWith('Press Ctrl+C to stop.');
});

test('serve: parses -g, -l and -p', async () => {
  // Act
  await runCommand(serveCommand, { rawArgs: ['-g', '-l', '-p', '4321'] });

  // Assert
  expect(mocks.startServer).toHaveBeenCalledWith(expect.objectContaining({ port: 4321 }));
  expect(mocks.startServer).toHaveBeenCalledWith(
    expect.objectContaining({ scopes: ['global', 'project'] }),
  );
  expect(errorSpy).toHaveBeenCalledWith(
    `skills-ui (global + project) running at:\n\n  ${SERVER_URL}\n`,
  );
});

test('serve: --no-check disables the update check', async () => {
  // Act
  await runCommand(serveCommand, { rawArgs: ['--no-check'] });

  // Assert
  expect(mocks.startServer).toHaveBeenCalledWith(expect.objectContaining({ autoCheck: false }));
});

test('serve: --no-open keeps the browser closed', async () => {
  // Act
  await runCommand(serveCommand, { rawArgs: ['--no-open'] });

  // Assert
  expect(mocks.open).not.toHaveBeenCalled();
});

test('serve: warns when the UI is not built', async () => {
  // Arrange
  process.env.SKILLS_UI_DIR = join(uiDir, 'missing');

  // Act
  await runCommand(serveCommand, { rawArgs: [] });

  // Assert
  expect(errorSpy).toHaveBeenCalledWith('Warning: the UI is not built. Run `npm run build`.');
  expect(mocks.startServer).toHaveBeenCalledWith(expect.objectContaining({ uiDir: undefined }));
});

test('serve: still runs when the browser cannot be opened', async () => {
  // Arrange
  mocks.open.mockRejectedValue(new Error('no browser'));

  // Act
  await runCommand(serveCommand, { rawArgs: [] });

  // Assert
  expect(mocks.open).toHaveBeenCalledWith(SERVER_URL);
  expect(errorSpy).toHaveBeenCalledWith('Press Ctrl+C to stop.');
});

test('serve: registers SIGINT and SIGTERM shutdown handlers', async () => {
  // Act
  await runCommand(serveCommand, { rawArgs: [] });

  // Assert
  expect([...signals.keys()]).toEqual(['SIGINT', 'SIGTERM']);
});

test.each(['SIGINT', 'SIGTERM'])('serve: shuts down on %s', async (signal) => {
  // Arrange
  await runCommand(serveCommand, { rawArgs: [] });
  const shutdown = signals.get(signal);

  // Act
  shutdown?.();

  // Assert
  await vi.waitFor(() => expect(exitSpy).toHaveBeenCalledWith(0));
  expect(mocks.close).toHaveBeenCalledOnce();
  expect(mocks.dispose).toHaveBeenCalledOnce();
});
