# skills-ui

A local browser UI to manage installed agent skills (list, inspect, search, install, update, remove), built on top of the [`skills`](https://github.com/vercel-labs/skills) package.

```bash
npx skills-ui            # global skills (default)
skills-ui -l             # project skills of the current directory
skills-ui -g -l          # both, with a scope switcher in the UI
skills-ui --no-open -p 4321
```

The command starts a server on `127.0.0.1`, prints a one-time `?t=<token>` URL and opens it in the browser.

## Install

```bash
npm install -g skills-ui
# or run it without installing
npx skills-ui
```

## Run it locally

Requires Node.js 24 or newer.

```bash
npm install
npm run build
(cd packages/cli && npm link)      # exposes the `skills-ui` binary
skills-ui
```

Without linking: `node packages/cli/dist/cli.mjs`.

## Layout

| Package             | Responsibility                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `@skills-ui/shared` | zod schemas and types shared by the API and the UI (the contract)                                                               |
| `@skills-ui/core`   | wraps the `skills` library; lock-file reader, job manager, search client, child-process runner                                  |
| `@skills-ui/server` | Hono app: guarded JSON API, SSE job streams, static UI                                                                          |
| `@skills-ui/ui`     | React + Tailwind v4 + TanStack Query front end                                                                                  |
| `skills-ui` (`cli`) | the published package: `skills-ui` binary (citty). Bundles `shared`, `core` and `server`; the UI build is copied into `dist/ui` |

Dependencies point one way: `cli → server → core → shared`, `ui → shared`.
Packages import their own files through the `#src/*` subpath import (`package.json` `imports`), so workspace sources resolve correctly when consumed by other packages.

## How operations map to `skills`

| Operation        | Implementation                                                                          |
| ---------------- | --------------------------------------------------------------------------------------- |
| list, remove     | library API (`listSkills`, `removeSkills`), merged with the lock file                   |
| search           | `skills.sh/api/search` proxied by the server                                            |
| preview, install | library API (`resolveSource` then `installSkills`), run as a job                        |
| check, update    | the pinned `skills` CLI as a child process (the API has no equivalent); output streamed |

"Update available" badges come from parsing `skills check` output (`↑ <name> has an update`). The CLI has no JSON mode, so a format change upstream would only hide the badges; updating still works.

All write operations are serialized through one mutex because they share the same lock file.

## Security model

- Binds to `127.0.0.1` only.
- A random per-launch token is exchanged for an HttpOnly, SameSite=Strict cookie; every `/api` call requires it.
- `Host` must be a loopback name and any `Origin` must equal `Host` (DNS rebinding and cross-site protection). No CORS headers are sent.
- Skill names passed to the child process may not start with `-`.
- Telemetry is disabled for library calls and the child process.
- `tar` is forced to v8 by a root `overrides` entry: the pinned `skills` still depends on `tar@^7`, whose extraction has unpatched path-traversal advisories. Drop the override once `skills` depends on v8.

## Development

```bash
npm run check   # lint, format and type check (vite-plus)
npm test        # all packages, sequentially
npm run build   # ui, then the cli bundle
```

- `SKILLS_UI_DIR` overrides where the server looks for the built UI (default: `packages/ui/dist`).
- Tests never touch real skills: the integration test points `HOME` at a temp directory and installs from a local fixture.
- No UI dev server yet; use `npm run dev -w @skills-ui/ui` (watch build) and reload.

## Publishing

`packages/cli` is the only published package (name `skills-ui`). `prepack` builds the UI, bundles the CLI and copies the UI into `dist/ui`, so the tarball is self-contained.

```bash
npm publish -w skills-ui        # add --dry-run to inspect the tarball first
```
