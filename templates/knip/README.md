# knip setup

Dead-code detection setup taken from `appjs-catalog` (PD-110530, PD-114238).

## Apply to a project
1. `yarn add -D knip`
2. Add the script to `package.json`:
       "scripts": { "knip": "knip" }
3. Copy `knip.json` to the repo root and adjust `entry`, `project`, `ignore*` for the project.
4. Copy `.husky/pre-push` (runs `yarn tsc` and `yarn knip` before push).
5. Fix reported issues with the `/knip-fix` Claude command (`agents/claude/commands/knip-fix.md`).
