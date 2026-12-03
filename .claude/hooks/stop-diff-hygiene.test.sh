#!/usr/bin/env bash
# Run: bash .claude/hooks/stop-diff-hygiene.test.sh
set -u

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
hook="$script_dir/stop-diff-hygiene.sh"

pass=0
fail=0

project=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$project"' EXIT
mkdir -p "$project/scripts" "$project/node_modules"
git -C "$project" init -q

cat > "$project/scripts/check-diff-hygiene.mjs" <<'EOF'
import { existsSync } from 'node:fs';
if (existsSync('DIRTY')) {
  console.error('apps/web/src/a.ts:3 bare console.* (log through the app logger)');
  process.exit(1);
}
console.log('Diff hygiene: clean.');
EOF

run_hook() {
  stderr_out=$(printf '%s' "$1" | "$hook" 2>&1 >/dev/null)
  status=$?
}

expect() {
  local label=$1 want_status=$2 want_stderr=$3 stderr_ok
  if [ -z "$want_stderr" ]; then
    [ -z "$stderr_out" ] && stderr_ok=1 || stderr_ok=0
  else
    [[ "$stderr_out" == *"$want_stderr"* ]] && stderr_ok=1 || stderr_ok=0
  fi
  if [ "$status" -eq "$want_status" ] && [ "$stderr_ok" -eq 1 ]; then
    pass=$((pass + 1))
  else
    fail=$((fail + 1))
    printf 'FAIL: %s\n  status: %s (want %s)\n  stderr: %s\n' "$label" "$status" "$want_status" "$stderr_out" >&2
  fi
}

export CLAUDE_PROJECT_DIR="$project"
cd "$project" || exit 1

run_hook '{"stop_hook_active":false}'
expect "a clean branch lets the turn end" 0 ""

touch DIRTY
run_hook '{"stop_hook_active":false}'
expect "a finding keeps the turn going with the findings" 2 "bare console.*"

run_hook '{"stop_hook_active":true}'
expect "the second pass of a turn never blocks" 0 ""

run_hook 'not json'
expect "a malformed payload counts as a first pass" 2 "bare console.*"
rm DIRTY

worktree="$project/.claude/worktrees/session"
mkdir -p "$worktree/scripts" "$worktree/node_modules"
git -C "$worktree" init -q
cp scripts/check-diff-hygiene.mjs "$worktree/scripts/"
touch "$worktree/DIRTY"
run_hook "{\"stop_hook_active\":false,\"cwd\":\"$worktree\"}"
expect "a worktree session checks its own tree, not the primary checkout" 2 "bare console.*"
rm "$worktree/DIRTY"

outside=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$project" "$outside"' EXIT
mkdir -p "$outside/scripts" "$outside/node_modules"
git -C "$outside" init -q
cp scripts/check-diff-hygiene.mjs "$outside/scripts/"
touch "$outside/DIRTY"
run_hook "{\"stop_hook_active\":false,\"cwd\":\"$outside\"}"
expect "a checkout outside the project never runs its own check" 0 ""

unset CLAUDE_PROJECT_DIR
touch DIRTY
run_hook '{"stop_hook_active":false}'
expect "no project directory to trust skips the check" 0 ""
rm DIRTY
export CLAUDE_PROJECT_DIR="$project"

rmdir node_modules
touch DIRTY
run_hook '{"stop_hook_active":false}'
expect "no node_modules skips the check" 0 ""

printf -- '---\n%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
