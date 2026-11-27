---
description: Review diff on a branch against master, list blocking issues
argument-hint: "[branch details] [attention points]"
---
Review the diff on this branch against master.
List only problems you'd block the merge for. For each one, give the
file and line, why it's wrong, and how to show it fails.

${1:-}

${2:-}
