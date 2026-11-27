---
name: pr-loop-ci
description: Checks whether the current branch has a PR (asking before creating one if not), then loops until all non-e2e CI checks pass. Analyzes each failure to decide whether to restart the job or fix the code, commits fixes, and re-watches. Stops and reports if a fix doesn't land within the retry cap.
argument-hint: [pr-title]
disable-model-invocation: true
allowed-tools: Bash(gh pr create *) Bash(gh pr view *) Bash(gh pr checks *) Bash(gh run list *) Bash(gh run view *) Bash(gh run rerun *) Bash(git add *) Bash(git commit *) Bash(git push *) Bash(git status *) Bash(git diff *) Bash(git log *)
---

# PR CI Loop

Close the PR-CI part of the SDLC for the current branch: open the PR, drive it through CI, and stop only when every non-e2e check is green or the retry cap is hit. Requires `gh` (authenticated) and `jq` on PATH.

For CI runs longer than a few minutes, invoke this alongside `/goal` so the session comes back automatically if this turn ends before the PR is green:
```
/goal all non-e2e CI checks are passing on this PR
/pr-loop-ci
```
Without `/goal`, if you pause polling and report status, you have to be re-invoked manually to resume.

## 1. Check for the PR — never create one silently
- Check for an existing PR on this branch: `gh pr view --json number,url,state`.
- If one exists, note the PR number and go to step 2.
- If none exists, stop and ask the user whether to create one. Propose a title (`$ARGUMENTS` if given, otherwise inferred from the branch's commits) before asking. Only run `gh pr create --title "..." --fill` after they explicitly confirm — do not proceed to step 2 until the PR exists.

## 2. Poll checks (excluding e2e)
Each cycle:
```
gh pr checks <pr-number> --json name,bucket,workflow,link
```
- Exclude any check whose `name` or `workflow` matches `e2e` (case-insensitive) — never wait on or act on these; let them run in the background.
- All remaining checks `pass` → done. Report success and stop. Do not merge.
- Any remaining check `pending`/`queued` → wait 5 minutes before the first check. If still pending, recheck every 5 minutes, up to 5 further rechecks (~30 min total in this turn). If still pending after that, end the turn and state clearly that checks are still running — don't keep polling indefinitely in one turn. (If invoked under `/goal`, the evaluator will bring you back for another turn automatically; otherwise re-invoke `/pr-loop-ci` to resume.)
- Any remaining check `fail` → go to step 3.

## 3. Analyze the failure
For each failed non-e2e check:
- `gh run list --branch <branch> --json databaseId,name,conclusion -L 10` to find the run.
- `gh run view <run-id> --log-failed` to read the failing step's output.
- Classify:
  - **Infra/flaky** — timeouts, `ECONNRESET`/`ETIMEDOUT`, 429s, Docker pull errors, runner OOM/shutdown signals, nothing in the log references a file this PR's diff touches.
  - **Real** — compiler/type errors, lint failures, failing assertions or snapshots, a stack trace pointing at a file this PR changed.
- Keep a per-job retry count and failure signature in your working memory for this loop.

## 4. Act
- **Infra/flaky, retried < 2 times:** `gh run rerun <run-id> --failed`, increment that job's retry count, go to step 2.
- **Real, or the same flaky job has already been retried twice with the same signature:** fix it.
  1. Make the minimal change the log and diff actually support — don't guess beyond that.
  2. Run the relevant local check for the touched area (lint/typecheck/unit test) before committing.
  3. `git add -A && git commit -m "<concise description>" && git push`.
  4. Go to step 2 — the push triggers a fresh run.
- **Escalate instead of looping** when either is true: the same job fails with the same signature 3 times after a fix attempt, or 5 total analyze-and-act cycles have passed without reaching all-green. Stop, summarize what failed, what you tried, and why it's still red — don't keep pushing commits blind.

## Guardrails
- Never wait on or gate on e2e checks.
- Never merge the PR from this skill.
- If a fix would touch files well outside the PR's existing diff scope, pause and flag it instead of committing.