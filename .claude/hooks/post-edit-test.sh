#!/bin/sh
# PostToolUse hook, opt-in with BLOG_TEST_ON_EDIT=1: run the tests that import
# the TypeScript file an agent just edited (`vitest related`), so a broken
# test surfaces in the same turn. Off by default because a related run can
# take tens of seconds per save, which cloud sessions pay for on every edit.
# Runs via post-edit.sh, last.
#
# Contract (Claude Code hooks):
#   stdin  — JSON payload; the edited file is .tool_input.file_path
#   exit 0 — opted out, not a TS file, no workspace vitest, or tests passed
#   exit 2 — stderr (the failing tail of the run) is fed back to the agent
set -u

[ "${BLOG_TEST_ON_EDIT:-}" = "1" ] || exit 0

payload=$(cat)

file_path=$(printf '%s' "$payload" | node "$(dirname "$0")/lib/payload-field.mjs" tool_input.file_path)

case "$file_path" in
  *.ts | *.tsx) ;;
  *) exit 0 ;;
esac

[ -f "$file_path" ] || exit 0

case "$file_path" in
  /*) ;;
  *) file_path="$PWD/$file_path" ;;
esac

project_dir=${CLAUDE_PROJECT_DIR:-$(git -C "$(dirname "$file_path")" rev-parse --show-toplevel 2>/dev/null)}
[ -n "$project_dir" ] || exit 0

workspace_dir=$(dirname "$file_path")
until [ "$workspace_dir" = "$project_dir" ] || [ "$workspace_dir" = "/" ] || ls "$workspace_dir"/vitest.config.* >/dev/null 2>&1; do
  workspace_dir=$(dirname "$workspace_dir")
done
ls "$workspace_dir"/vitest.config.* >/dev/null 2>&1 || exit 0

vitest="$workspace_dir/node_modules/.bin/vitest"
[ -x "$vitest" ] || vitest="$project_dir/node_modules/.bin/vitest"
[ -x "$vitest" ] || exit 0

cd "$workspace_dir" || exit 0

if ! output=$("$vitest" related --run --passWithNoTests "$file_path" 2>&1); then
  printf 'vitest related failed for %s:\n%s\n' "$file_path" "$(printf '%s\n' "$output" | tail -n 60)" >&2
  exit 2
fi

exit 0
