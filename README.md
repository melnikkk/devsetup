# devsetup

Storage for dev config, agent definitions and templates. Nothing here is installed automatically; copy or symlink what you need.

## Contents
- `agents/AGENTS.md`: shared agent instructions (used as `~/.claude/CLAUDE.md` and `~/.pi/agent/AGENTS.md`).
- `agents/claude/`: Claude Code `settings.json`, subagents (`codebase-researcher`, `spec-writer`) and commands (`knip-fix`, `pr-ci-loop`).
- `agents/pi/`: Pi `settings.json`, `mcp.json`, prompts (`code-review`, `rebase`) and extensions (`git-guards.ts`; copy to `~/.pi/agent/extensions/`).
- `agents/skills/`: skills (`delegate-to-pi`, `herdr`, `thermo-nuclear-code-quality-review`).
- `terminal/`: Ghostty, Herdr and Rex configs. Rex: `rex/init.lua` goes to `~/.config/rex/init.lua`; install its agent skill with `rex skill setup`.
- `templates/oxc/`: oxlint + oxfmt configs (`.oxlintrc.json`, `.oxfmtrc.json`). See its README.
- `templates/lefthook/`: lefthook git hooks (oxlint + oxfmt on staged files pre-commit, typecheck pre-push). See its README.
- `templates/knip/`: knip dead-code setup (`knip.json`, husky `pre-push`). Pair it with the `/knip-fix` command. See its README.
