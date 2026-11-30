const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

/**
 * Removes the YAML frontmatter block from a SKILL.md so only the body is rendered.
 * @param markdown - Raw file content.
 */
export function stripFrontmatter(markdown: string): string {
  return markdown.replace(FRONTMATTER, '').trimStart();
}
