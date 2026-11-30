import { Search } from 'lucide-react';
import { useState } from 'react';

import { PageShell } from '#src/components/layout/page-shell.tsx';
import { Button } from '#src/components/ui/button.tsx';
import { ErrorMessage } from '#src/components/ui/error-message.tsx';
import { TextField } from '#src/components/ui/text-field.tsx';
import { looksLikeSource } from '#src/features/add/looks-like-source.ts';
import { SearchResults } from '#src/features/add/search-results.tsx';
import { SourcePreview } from '#src/features/add/source-preview.tsx';
import { useDebouncedValue } from '#src/hooks/use-debounced-value.ts';
import { useResolveSource } from '#src/hooks/use-resolve-source.ts';
import { useSearchSkills } from '#src/hooks/use-search-skills.ts';

import type { ResolvedSource, Scope, SearchResult } from '@skills-manager/shared';
import type { ReactElement } from 'react';

interface Preview {
  source: ResolvedSource;
  preselect: string | null;
}

/**
 * Add view: search the registry or paste a source to preview and install skills.
 * @param props - Active scope and a callback fired after an install starts.
 */
export function AddPage({
  scope,
  onInstalled,
}: {
  scope: Scope;
  onInstalled: () => void;
}): ReactElement {
  const [input, setInput] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const resolve = useResolveSource();

  const isSource = looksLikeSource(input);
  const debounced = useDebouncedValue(input);
  const search = useSearchSkills(isSource ? '' : debounced);

  async function resolveSource(source: string, preselect: string | null, key: string) {
    setResolvingId(key);
    try {
      const resolved = await resolve.mutateAsync({ source });
      setPreview({ source: resolved, preselect });
    } finally {
      setResolvingId(null);
    }
  }

  function previewResult(result: SearchResult): void {
    void resolveSource(result.source, result.skillId, result.id).catch(() => undefined);
  }

  return (
    <PageShell
      title="Add skills"
      description="Search skills.sh, or paste a GitHub repository, git URL or local path."
    >
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (isSource) void resolveSource(input.trim(), null, 'input').catch(() => undefined);
        }}
      >
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint"
          />
          <TextField
            size="lg"
            autoFocus
            aria-label="Search or source"
            placeholder="react best practices  ·  owner/repo  ·  git@github.com:org/repo.git"
            className="pl-10"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setPreview(null);
            }}
          />
        </div>
        {isSource ? (
          <Button size="lg" variant="primary" type="submit" loading={resolvingId === 'input'}>
            Resolve source
          </Button>
        ) : null}
      </form>

      {resolve.error ? <ErrorMessage error={resolve.error} /> : null}

      {preview ? (
        <SourcePreview
          key={preview.source.sourceId}
          source={preview.source}
          scope={scope}
          preselect={preview.preselect}
          onCancel={() => setPreview(null)}
          onInstalled={() => {
            setPreview(null);
            onInstalled();
          }}
        />
      ) : isSource ? null : (
        <SearchResults
          results={search.data}
          loading={search.isFetching && !search.data}
          error={search.error}
          resolvingId={resolvingId}
          onPreview={previewResult}
        />
      )}
    </PageShell>
  );
}
