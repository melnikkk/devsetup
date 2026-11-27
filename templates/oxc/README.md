# oxlint + oxfmt setup

Lint and format config shared by `feed-plex`, `foodgine` and `background-agents`. Pair it with `templates/lefthook/` to run both on staged files.

## Apply to a project
1. Install: `pnpm add -D oxlint oxfmt` (or `bun add -d` / `npm i -D`).
2. Copy `.oxlintrc.json` and `.oxfmtrc.json` to the repo root.
3. Add the scripts to `package.json`:
       "scripts": {
         "lint": "oxlint .",
         "lint:fix": "oxlint . --fix",
         "format": "oxfmt --write .",
         "format:check": "oxfmt --check ."
       }
4. Adjust per project:
   - `unicorn/filename-case`: `kebabCase` by default; feed-plex uses `camelCase`. Add an `overrides` entry with `pascalCase` for React component `.tsx` files.
   - No React: drop the `react` plugin and `react/*` rules.
   - Monorepo layer rules (`import/no-relative-parent-imports`, `no-restricted-imports` for server-only packages) go in `overrides` with project paths.
   - Add generated files (migrations, codegen) to `ignorePatterns` in both files.
   - Tailwind class sorting: add `"sortTailwindcss": { "stylesheet": "<path to main css>", "functions": ["cn", "cva"] }` to `.oxfmtrc.json`.
5. oxlint has no type-aware rules by default; keep `tsc --noEmit` in pre-push or CI.
