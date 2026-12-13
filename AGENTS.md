# AGENTS.md

`skills-ui`: a local browser UI to manage installed agent skills, built on the [`skills`](https://github.com/vercel-labs/skills) package. See `README.md` for architecture, the operation-to-`skills` mapping and the security model.

## Setup

- Node.js >= 24 (`.node-version`), npm ^11. `engine-strict=true` in `.npmrc`.
- `.npmrc` sets `ignore-scripts=true` and `save-exact=true`: install scripts do not run and dependency versions are pinned exactly (no `^` or `~`).
- `npm install` at the root installs every workspace.

## Commands

Run from the repo root.

| Command                         | Purpose                                                    |
| ------------------------------- | ---------------------------------------------------------- |
| `npm run check`                 | Lint, format and type check (`vp check`, vite-plus)        |
| `npm test`                      | Tests in all packages, sequentially                        |
| `npm run test:coverage`         | All tests once, with a coverage report in `coverage/`      |
| `npm test -w @skills-ui/<name>` | Tests in one package                                       |
| `npm run build`                 | Build the UI, then the CLI bundle                          |
| `npm run dev`                   | Watch-build the CLI                                        |
| `npm run dev -w @skills-ui/ui`  | Watch-build the UI (no dev server yet; rebuild and reload) |
| `npm start`                     | Run the built CLI (`packages/cli/dist/cli.mjs`)            |

`packages/*/dist` is build output and is git-ignored. The CLI serves the UI from `packages/ui/dist`, so rebuild the UI after UI changes (`SKILLS_UI_DIR` overrides the location).

## Layout

npm workspaces under `packages/`. Dependencies point one way: `cli → server → core → shared`, `ui → shared`.

- `shared`: zod schemas and types; the contract between API and UI.
- `core`: wraps the `skills` library, lock-file reader, job manager, search client, child-process runner.
- `server`: Hono app, guarded JSON API, SSE job streams, static UI hosting.
- `ui`: React, Tailwind v4, TanStack Query.
- `cli`: the published package, `skills-ui`; `skills-ui` binary (citty); bundles `shared`, `core` and `server` and copies the UI build into `dist/ui`.

Each package has `src/` and `tests/` (tests mirror source paths, `*.test.ts(x)`). Packages import their own files via the `#src/*` subpath import, not relative paths up the tree. UI tests import their helpers (`tests/helpers`) via `#tests/*`.

## Conventions

- TypeScript strict, ESM only. No `any`; use `unknown` and narrow. Type-only imports use `import type`/`type` (`verbatimModuleSyntax`).
- Formatting and lint are owned by `vite.config.ts` (single quotes, sorted imports). Do not add another formatter or linter. `console.*` is an error except `console.error`.
- Kebab-case file names. Named exports only, no default exports.
- Validate data at the boundary with zod; put types that cross the API in `packages/shared`, and keep API and UI on the same schema.
- UI: functional components; data goes through hooks in `src/hooks` (TanStack Query), never fetched inside components. Shared primitives live in `src/components/ui`; design tokens in `src/styles/tokens.css`.
- Server routes stay thin; logic belongs in `core` services. All write operations go through the single mutex in `core` because they share the skills lock file.
- Do not weaken the security model (loopback binding, token cookie, Host/Origin checks, skill names starting with `-` rejected). Changes there need tests in `packages/server/tests/security.test.ts`.

## Testing

- Test runner is `vp test` (vite-plus, Vitest-compatible).
- Tests must never touch real skills or the real home directory. The core integration test points `HOME` at a temp directory and installs from a local fixture; follow that pattern.
- Mock at the network or process boundary (e.g. stub `fetch`, fake the child-process runner), not inside services.
- Add or update tests next to the code you change.

## Workflow

Every change goes through a git worktree and a pull request. Do not edit or commit in the main checkout, and do not push to the default branch.

1. Create a worktree on a new, focused branch for the change (one branch per change), and work only inside it.
2. Run `npm install` in the new worktree; `node_modules` is not shared between worktrees.
3. Make the smallest diff that does the job, with tests next to the code you change.
4. Validate (see below), then commit.
5. Push the branch and open a PR against the default branch with a proper description (see below).
6. Address review comments, re-validate, and merge only with green checks and explicit approval.
7. Once the PR is merged, remove the worktree.

### Commit messages

- Conventional Commits, scoped by package name: `feat(core): ...`, `fix(ui): ...`, `chore(deps): ...`.
- Imperative, lowercase subject under ~72 characters that says what the commit does.
- Add a body when the why is not obvious from the diff.
- One logical change per commit; the message must match what the diff contains. Split unrelated changes into separate commits.
- The PR title follows the same format as the commit subject.

### PR description

Always write one; never leave it empty or auto-filled from the branch name. Include:

- **Summary**: what changed and why, in a few sentences or bullets.
- **Changes**: notable changes per package, when more than one is touched.
- **Verification**: the commands run (`npm run check`, `npm test`, `npm run build`) with their results, plus any manual checks.
- **Screenshots**: required for any UI change (see below). Omit for changes with no visible effect.
- **Notes**: breaking changes, follow-ups, security-model impact, or anything a reviewer should look at first. Omit if there is nothing to say.

### Screenshots for UI changes

A UI change is anything that alters what `packages/ui` renders: components, styles, tokens, copy, layout. A PR with one must show before and after screenshots, side by side, in the PR description.

- Capture **before** from `main` and **after** from the branch, with the same viewport, theme, data and UI state, so the only difference is the change. Rebuild the UI (`npm run build -w @skills-ui/ui`) before capturing the after.
- Cover every affected screen or state (e.g. empty, loading, error, open dialog or drawer), not just the happy path.
- Lay them out as a table with a Before column and an After column, one row per screen or state, with a short label.
- Keep personal data out of the images: the one-time `?t=<token>` URL, and local paths or skill names that should not be public. Use a temp `HOME` with fixture skills (as the tests do) when in doubt.
- Embed the images in the PR description; do not commit screenshots to the repo.

## Before opening a PR

Work is not done until lint and tests pass. Fix every failure; do not skip, disable or loosen checks to get green.

1. `npm run check`
2. `npm test`
3. `npm run build` if you touched `ui`, `cli` or build config.
4. For UI changes, capture the before and after screenshots for the PR description.
5. Confirm `git status` shows no unintended files.
