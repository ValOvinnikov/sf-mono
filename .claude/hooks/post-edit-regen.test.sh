#!/usr/bin/env bash
# Run: bash .claude/hooks/post-edit-regen.test.sh
set -u

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
hook="$script_dir/post-edit-regen.sh"

pass=0
fail=0

project=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$project"' EXIT
calls="$project/calls.log"
export CALLS="$calls"
export TMPDIR="$project/tmp"
mkdir -p "$TMPDIR" "$project/scripts" "$project/node_modules/typescript" \
  "$project/packages/config/src/constants/nested" "$project/packages/db/src/constants" \
  "$project/apps/web/src/constants" "$project/apps/web/src/components" \
  "$project/packages/studio/src/schema-types"

git -C "$project" init -q
cat > "$project/scripts/gen-const-index.mjs" <<'EOF'
import { appendFileSync, existsSync } from 'node:fs';
appendFileSync(process.env.CALLS, `gen cwd=${process.cwd()}\n`);
if (existsSync('GEN_FAIL')) {
  console.error('const LINK_TYPE has a duplicate value');
  process.exit(1);
}
EOF

agent_tree="$project/.claude/worktrees/agent-x"
mkdir -p "$agent_tree/scripts" "$agent_tree/node_modules/typescript" "$agent_tree/packages/config/src/constants"
git -C "$agent_tree" init -q
cp "$project/scripts/gen-const-index.mjs" "$agent_tree/scripts/"

outside=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$project" "$outside"' EXIT
mkdir -p "$outside/scripts" "$outside/node_modules/typescript" "$outside/packages/config/src/constants"
git -C "$outside" init -q
cp "$project/scripts/gen-const-index.mjs" "$outside/scripts/"

payload_for() {
  printf '{"session_id":"%s","tool_input":{"file_path":"%s"}}' "${2:-s1}" "$1"
}

run_hook() {
  : > "$calls"
  stderr_out=$(printf '%s' "$1" | "$hook" 2>&1 >/dev/null)
  status=$?
}

expect() {
  local label=$1 want_status=$2 want_calls=$3 want_stderr=$4
  local got_calls stderr_ok
  got_calls=$(cat "$calls")
  if [ -z "$want_stderr" ]; then
    [ -z "$stderr_out" ] && stderr_ok=1 || stderr_ok=0
  else
    [[ "$stderr_out" == *"$want_stderr"* ]] && stderr_ok=1 || stderr_ok=0
  fi
  if [ "$status" -eq "$want_status" ] && [ "$got_calls" = "$want_calls" ] && [ "$stderr_ok" -eq 1 ]; then
    pass=$((pass + 1))
  else
    fail=$((fail + 1))
    printf 'FAIL: %s\n  status: %s (want %s)\n  stderr: %s\n  calls: %s\n  want calls: %s\n' \
      "$label" "$status" "$want_status" "$stderr_out" "$got_calls" "$want_calls" >&2
  fi
}

export CLAUDE_PROJECT_DIR="$project"
cd "$project" || exit 1

run_hook "$(payload_for "$project/packages/config/src/constants/cta.ts")"
expect "a config const file regenerates the const index" 0 "gen cwd=$project" ""

run_hook "$(payload_for "$project/packages/db/src/constants/tenant.ts")"
expect "a db const file regenerates the const index" 0 "gen cwd=$project" ""

run_hook "$(payload_for "$project/apps/web/src/constants/revalidate.ts")"
expect "an app const file regenerates the const index" 0 "gen cwd=$project" ""

run_hook "$(payload_for "apps/web/src/constants/session.ts")"
expect "a relative path resolves against the working directory" 0 "gen cwd=$project" ""

run_hook "$(payload_for "$project/packages/config/src/constants/cta.test.ts")"
expect "a const test file is ignored" 0 "" ""

run_hook "$(payload_for "$project/packages/config/src/constants/index.ts")"
expect "the constants barrel is ignored" 0 "" ""

run_hook "$(payload_for "$project/packages/config/src/constants/nested/deep.ts")"
expect "a file below the constants folder is not indexed" 0 "" ""

run_hook "$(payload_for "$project/apps/web/src/components/button.tsx")"
expect "an ordinary source file does nothing" 0 "" ""

touch "$project/GEN_FAIL"
run_hook "$(payload_for "$project/packages/config/src/constants/cta.ts")"
expect "a failing generator reaches the agent" 2 "gen cwd=$project" "duplicate value"
rm "$project/GEN_FAIL"

rmdir "$project/node_modules/typescript"
run_hook "$(payload_for "$project/packages/config/src/constants/cta.ts")"
expect "no typescript install skips the generator" 0 "" ""
mkdir "$project/node_modules/typescript"

run_hook "$(payload_for "$agent_tree/packages/config/src/constants/cta.ts")"
expect "an edit in a layer agent's worktree regenerates that worktree's index" 0 "gen cwd=$agent_tree" ""

run_hook "$(payload_for "$outside/packages/config/src/constants/cta.ts")"
expect "a checkout outside the project never runs its own generator" 0 "" ""

run_hook "$(payload_for "$project/packages/studio/src/schema-types/post.ts" s2)"
expect "a schema type edit flags typegen" 2 "" "pnpm typegen"

run_hook "$(payload_for "$project/packages/studio/src/schema-types/page.ts" s2)"
expect "the typegen reminder fires once per session" 0 "" ""

run_hook "$(payload_for "$project/packages/studio/src/schema-types/page.ts" s3)"
expect "a new session is reminded again" 2 "" "pnpm typegen"

run_hook "$(payload_for "$project/packages/studio/src/schema-types/index.ts" s4)"
expect "the schema-types barrel flags typegen too" 2 "" "pnpm typegen"

run_hook 'not json'
expect "a malformed payload is a no-op" 0 "" ""

printf -- '---\n%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
