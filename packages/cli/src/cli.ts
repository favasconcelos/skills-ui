#!/usr/bin/env node

/**
 * CLI entry point. The default (and only) command starts the local web UI.
 */
import { runMain } from 'citty';

import { serveCommand } from '#src/commands/serve.ts';

void runMain(serveCommand);
