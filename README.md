# skills-ui

[![npm](https://img.shields.io/npm/v/skills-ui)](https://www.npmjs.com/package/skills-ui) [![CI](https://github.com/favasconcelos/skills-ui/actions/workflows/ci.yml/badge.svg?branch=main&label=CI)](https://github.com/favasconcelos/skills-ui/actions/workflows/ci.yml) [![license](https://img.shields.io/npm/l/skills-ui)](LICENSE)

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

## Releasing

`packages/cli` is the only published package (name `skills-ui`). Build before packing: `npm run build` bundles the CLI and copies the UI into `dist/ui`, so the tarball is self-contained. Install scripts are off (`.npmrc` `ignore-scripts=true`), so nothing is built during `npm publish`.

Releases are published to npm from GitHub with [trusted publishing](https://docs.npmjs.com/trusted-publishers) (no npm token). The workflow is `.github/workflows/release.yml`.

```bash
npm version patch -w skills-ui --no-git-tag-version   # bumps packages/cli/package.json
VERSION=$(node -p "require('./packages/cli/package.json').version")
git commit -am "chore(release): $VERSION"
git tag "v$VERSION"
git push --follow-tags
gh release create "v$VERSION" --generate-notes
```

`npm version` does not commit or tag workspace packages, so the commit and tag are made explicitly. Publishing the GitHub Release triggers the workflow, which checks that the tag matches `packages/cli/package.json`, runs lint, typecheck, tests and build, then publishes from `packages/cli`. Mark the release as a pre-release to publish it under the `next` dist-tag instead of `latest`.

The first version has to be published once from a machine with `npm login`, because npm only lets you configure a trusted publisher for a package that already exists:

```bash
npm run build
cd packages/cli && npm publish        # add --dry-run to inspect the tarball first
```
