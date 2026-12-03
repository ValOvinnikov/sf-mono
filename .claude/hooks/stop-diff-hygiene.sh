#!/bin/sh
# Stop hook: run `pnpm check:diff-hygiene` over the branch before the main
# session ends its turn, so a leftover console.*, debugger, focused test or
# conflict marker is fixed before `reviewer` is dispatched rather than found
# by it. The check takes well under a second.
#
# Contract (Claude Code hooks):
#   stdin  — JSON payload; .cwd, and .stop_hook_active (true when this turn
#            already continued once because of a Stop hook)
#   exit 0 — clean, second pass, or no node / node_modules to run it with
#   exit 2 — stderr (the findings) is fed back and the turn continues
set -u

command -v node >/dev/null 2>&1 || exit 0

payload=$(cat)
fields=$(printf '%s' "$payload" | node "$(dirname "$0")/lib/payload-field.mjs" stop_hook_active cwd)
active=$(printf '%s\n' "$fields" | sed -n 1p)
cwd=$(printf '%s\n' "$fields" | sed -n 2p)

# One nudge per turn: a finding the agent chose to leave must not trap the
# session in a loop.
[ -z "$active" ] || exit 0

# CLAUDE_PROJECT_DIR is the primary checkout even when the session works in a
# worktree, so the payload's cwd decides which branch is checked.
tree=
[ -n "$cwd" ] && tree=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null)
[ -n "$tree" ] || tree=${CLAUDE_PROJECT_DIR:-}
. "$(dirname "$0")/lib/trusted-tree.sh"
tree=$(trusted_tree "$tree") || exit 0

check="$tree/scripts/check-diff-hygiene.mjs"
[ -f "$check" ] || exit 0
[ -d "$tree/node_modules" ] || exit 0

if output=$(cd "$tree" && node "$check" 2>&1); then
  exit 0
fi

printf 'check:diff-hygiene found problems on this branch — fix them before ending the turn:\n%s\n' "$output" >&2
exit 2
