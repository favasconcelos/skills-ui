/**
 * Decides whether input is a skill source (repo shorthand, URL, git address or local path)
 * rather than a free-text search query.
 * @param input - Raw text typed by the user.
 */
export function looksLikeSource(input: string): boolean {
  const value = input.trim();
  if (!value || /\s/.test(value)) return false;
  return (
    /^[\w.-]+\/[\w.-]+(@[\w.-]+)?$/.test(value) ||
    /^(https?:|git@|ssh:|file:|\.{0,2}\/|~\/)/.test(value)
  );
}
