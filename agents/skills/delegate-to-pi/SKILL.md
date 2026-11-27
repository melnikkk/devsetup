---
name: delegate-to-pi
description: Delegate implementation of a plan or goal to Pi coding agents, one agent per task/service, each in its own pane of the current terminal multiplexer (Rex or Herdr), then verify and integrate their work. Use when the user asks to delegate work to Pi or have Pi agents implement something.
---

# Delegate to Pi agents

You are the orchestrator. Pi agents implement; you decompose, brief, spawn, verify, integrate. Pi agents never commit or push.

## 1. Resolve settings (once, before anything else)
Use what the user asked for; otherwise the default. Every later step uses these values — never hardcode a model elsewhere.

- `PROVIDER` — default `github-copilot`
- `MODEL` — default `claude-sonnet-5.5`
- `THINKING` — unset unless asked (then add `--thinking "$THINKING"`)
- `MUX` — `rex` if `$REX_BLOCK` is set, `herdr` if `HERDR_ENV=1`, otherwise ask the user
- `PARENT` — your own pane: `$REX_BLOCK` (Rex) or `$HERDR_PANE_ID` (Herdr)
- `GOAL` — short slug for the overall goal, e.g. `auth-refactor`

Tell the user in one line, e.g. `Pi: github-copilot/claude-sonnet-5.5 via rex, 4 agents`.
For multiplexer command syntax, follow the `rex` or `herdr` skill.

## 2. Decompose
- One task per agent; one agent per pane.
- A task never spans services. Large services may get several agents.
- Agents must not interrupt each other:
  - disjoint file scopes; if scopes overlap, run those tasks sequentially
  - shared contracts (API schemas, shared libs, generated code) are a separate task that runs first, or you write them before spawning
  - shared, mutable things have exactly one owner: lockfiles/dependency installs, DB migrations, codegen, repo-wide formatters
  - agents run only tests/lint scoped to their own files; give each a distinct port/DB/temp dir if it must start something
- Names: `<service>` or `<service>-<task>`, matching `[a-z][a-z0-9_-]{0,31}`.

## 3. Prepare
- Create `.pi-tasks/` in the repo root; add `.pi-tasks/` to `.gitignore` if missing (tell the user).
- Write `.pi-tasks/<name>.md` per agent. Pi has none of your context, so make it self-contained:
  - **Goal**, relevant **context** from the plan
  - **Scope**: files it MAY change; everything else is off-limits (others work in parallel)
  - **Acceptance**: exact test/lint commands that must pass
  - **Rules**: no commits/pushes/git state changes, no dependency installs, nothing outside scope
  - **Finish**: write `.pi-tasks/<name>.report.md` (files changed, test results, deviations, open questions), then notify the parent with the exact command below
  - **Blocked/ambiguous**: write the question to the report, notify with `blocked`, stop

Notify command (fill in `PARENT` and `<name>`; status is `done` or `blocked`):
- Rex: `rex send -b <PARENT> '[pi:<name>] <status>, see .pi-tasks/<name>.report.md' && rex send-key -b <PARENT> enter`
- Herdr: `herdr pane run <PARENT> '[pi:<name>] <status>, see .pi-tasks/<name>.report.md'`

## 4. Spawn
- ≤ 5 agents: split panes next to `PARENT`. > 5: create a new tab `pi-swarm-<GOAL>` and put all agents there.
- Never take focus; same working directory (repo root).
- Command in each pane:
  `pi --provider "$PROVIDER" --model "$MODEL" "Read .pi-tasks/<name>.md and complete it exactly."`
- Keep a list: name → pane id.

## 5. React to `[pi:<name>] …` messages
- `done` — don't trust it blindly:
  1. read the report
  2. `git diff --stat` — changes within the agent's scope?
  3. run its acceptance commands yourself
  4. on failure send fixes into the same pane; max 2 rounds, then escalate to the user
  5. then execute any "when X finishes, do Y" instructions the user gave
- `blocked` — relay the question to the user. Never answer Pi's approval dialogs yourself.
- No message for a long time — read the agent's pane (`rex capture` / `herdr pane read`) and report.

## 6. Report
When all agents are settled: table `task | pane | status | files changed | tests | follow-ups`. Leave panes open unless asked to close them.
