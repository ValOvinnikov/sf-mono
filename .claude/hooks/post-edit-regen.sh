#!/bin/sh
# PostToolUse hook: keep generated files in step with the source an agent just
# edited, so the drift shows up in the same turn rather than at
# gen:const-index:check or pre-push.
#   - a const file the const index reads → `node scripts/gen-const-index.mjs`
#     rewrites packages/config/CONSTANTS.md and const-index.json in place.
#   - a Studio schema type → tells the agent typegen is due, once per
#     session. Typegen is too slow to run on every save, and read-only
#     agents are denied it.
# Runs via post-edit.sh, after post-edit-prettier.sh has formatted the file.
#
# Contract (Claude Code hooks):
#   stdin  — JSON payload; .tool_input.file_path and .session_id
#   exit 0 — nothing to do, or regenerated cleanly
#   exit 2 — stderr is fed back to the agent (generator failed, or the
#            typegen reminder)
set -u

payload=$(cat)
fields=$(printf '%s' "$payload" | node "$(dirname "$0")/lib/payload-field.mjs" tool_input.file_path session_id)
file_path=$(printf '%s\n' "$fields" | sed -n 1p)
session_id=$(printf '%s\n' "$fields" | sed -n 2p)

[ -n "$file_path" ] || exit 0

case "$file_path" in
  /*) ;;
  *) file_path="$PWD/$file_path" ;;
esac

# A layer agent edits in its own worktree while CLAUDE_PROJECT_DIR still names
# the primary checkout, so the tree is taken from the edited file first.
tree=$(git -C "$(dirname "$file_path")" rev-parse --show-toplevel 2>/dev/null) || tree=${CLAUDE_PROJECT_DIR:-}
. "$(dirname "$0")/lib/trusted-tree.sh"
tree=$(trusted_tree "$tree") || exit 0

relative=${file_path#"$tree"/}

case "$relative" in
  *.test.ts | *.test.tsx) exit 0 ;;
  packages/config/src/constants/*/* | packages/db/src/constants/*/* | apps/*/src/constants/*/*) exit 0 ;;
  packages/config/src/constants/index.ts | packages/db/src/constants/index.ts | apps/*/src/constants/index.ts) exit 0 ;;
  packages/config/src/constants/*.ts | packages/db/src/constants/*.ts | apps/*/src/constants/*.ts)
    generator="$tree/scripts/gen-const-index.mjs"
    [ -f "$generator" ] || exit 0
    # The generator parses with the typescript package; a worktree fresh from
    # checkout has none yet, and gen:const-index:check still covers it.
    [ -d "$tree/node_modules/typescript" ] || exit 0
    if ! output=$(cd "$tree" && node "$generator" 2>&1); then
      printf 'gen:const-index failed after editing %s:\n%s\n' "$relative" "$output" >&2
      exit 2
    fi
    ;;
  packages/studio/src/schema-types/*.ts | packages/studio/src/schema-types/*.tsx)
    marker="${TMPDIR:-/tmp}/shinefold-typegen-due-${session_id:-unknown}"
    [ -e "$marker" ] && exit 0
    : > "$marker" 2>/dev/null
    printf 'A Studio schema type changed (%s). Run "pnpm typegen" from the main session before verify, and commit the regenerated types with the schema.\n' "$relative" >&2
    exit 2
    ;;
esac

exit 0
