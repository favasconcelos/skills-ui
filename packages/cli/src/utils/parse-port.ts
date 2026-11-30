/**
 * Parses the `--port` flag. Empty means "pick a free port" (0).
 * @param value - Raw flag value.
 * @throws When the value is not a valid TCP port.
 */
export function parsePort(value: string | undefined): number {
  if (!value) return 0;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65_535) {
    throw new Error(`Invalid port "${value}".`);
  }
  return port;
}
