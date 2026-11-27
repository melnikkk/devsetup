# lefthook setup

Git hooks shared by `feed-plex`, `foodgine` and `background-agents`: pre-commit lints and formats staged files with oxlint/oxfmt (`templates/oxc/`), pre-push runs a slower check.

## Apply to a project
1. Install: `pnpm add -D lefthook` (or `bun add -d` / `npm i -D`).
2. Add `"prepare": "lefthook install"` to `package.json` scripts, then run it once.
3. Copy `lefthook.yml` to the repo root.
4. Adjust per project:
   - Runner: replace `npx` with `pnpm exec` (pnpm) or `bunx` (bun).
   - pre-push: `npm run typecheck` by default. Turborepo: `turbo run typecheck test`. Add a `knip` command to catch dead code before push (see `templates/knip/`).
