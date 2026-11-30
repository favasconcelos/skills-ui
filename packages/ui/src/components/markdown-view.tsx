import ReactMarkdown from 'react-markdown';

import { stripFrontmatter } from '#src/lib/strip-frontmatter.ts';

import type { ReactElement } from 'react';
import type { Components } from 'react-markdown';

const components: Components = {
  h1: (props) => <h1 className="mt-6 mb-3 text-xl font-semibold first:mt-0" {...props} />,
  h2: (props) => <h2 className="mt-6 mb-2 text-lg font-semibold first:mt-0" {...props} />,
  h3: (props) => <h3 className="mt-5 mb-2 text-base font-semibold first:mt-0" {...props} />,
  h4: (props) => <h4 className="mt-4 mb-1 font-semibold first:mt-0" {...props} />,
  p: (props) => <p className="my-3 leading-relaxed" {...props} />,
  ul: (props) => <ul className="my-3 list-disc space-y-1 pl-5" {...props} />,
  ol: (props) => <ol className="my-3 list-decimal space-y-1 pl-5" {...props} />,
  a: (props) => (
    <a
      className="text-info underline-offset-2 hover:underline"
      target="_blank"
      rel="noreferrer"
      {...props}
    />
  ),
  blockquote: (props) => (
    <blockquote className="my-3 border-l-2 border-border-control pl-4 text-muted" {...props} />
  ),
  hr: () => <hr className="my-6 border-border" />,
  pre: (props) => (
    <pre
      className="my-3 overflow-x-auto rounded-control border border-border bg-background-subtle p-3 font-mono text-[13px]"
      {...props}
    />
  ),
  code: ({ className, ...rest }) => (
    <code
      className={
        className
          ? `${className} font-mono text-[13px]`
          : 'rounded bg-background-subtle px-1 py-0.5 font-mono text-[13px]'
      }
      {...rest}
    />
  ),
  table: (props) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]" {...props} />
    </div>
  ),
  th: (props) => <th className="border border-border px-2 py-1 font-medium" {...props} />,
  td: (props) => <td className="border border-border px-2 py-1" {...props} />,
};

/**
 * Renders markdown text with the app typography.
 * @param props - Markdown source in `content`.
 */
export function MarkdownView({ content }: { content: string }): ReactElement {
  return <ReactMarkdown components={components}>{stripFrontmatter(content)}</ReactMarkdown>;
}
