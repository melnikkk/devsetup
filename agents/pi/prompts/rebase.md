---
description: Rebase the current branch onto master (or another base branch)
argument-hint: "[base-branch]"
---
Rebase the current branch on top of `${1:-master}`.

Steps:

1. Run `git branch --show-current` and `git status -sb`. If the working tree is dirty, stop and ask before continuing.
2. Verify the base exists as a local branch or `origin/<base>`. If the base is `master` or tracks a remote, run `git fetch origin` first and prefer the up-to-date `origin/<base>` when the local copy is behind.
3. List the commits that will be replayed with `git log --oneline <base>..HEAD`.
4. Run `git rebase <base>`.
5. On conflicts:
   - Check whether the conflicting commit is a stale copy of a commit already on the base (same subject, base was rewritten or amended). If so, run `git rebase --skip` for it and keep only the branch's own commits.
   - Otherwise resolve the conflict, preserving the intent of both sides, then `git add` and `git rebase --continue`. If the resolution is not obvious, stop and ask.
   - Never use `--abort`, `reset --hard`, or force-push without asking.
6. Finish with `git log --oneline -5` and report briefly:
   - the resulting commit stack,
   - any commits skipped or conflicts resolved, and why,
   - that tests were not run (unless you ran them),
   - that `git push --force-with-lease` is needed to update the remote. Do not push.
