#!/usr/bin/env bash
# Run: bash .claude/hooks/post-edit-test.test.sh
set -u

script_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
hook="$script_dir/post-edit-test.sh"

pass=0
fail=0

project=$(cd "$(mktemp -d)" && pwd -P)
trap 'rm -rf "$project"' EXIT
calls="$project/calls.log"
export CALLS="$calls"
mkdir -p "$project/node_modules/.bin" "$project/apps/web/src" "$project/scripts"
: > "$project/apps/web/vitest.config.ts"

cat > "$project/node_modules/.bin/vitest" <<'EOF'
#!/bin/sh
for arg; do file=$arg; done
printf 'vitest cwd=%s args=%s\n' "$PWD" "$*" >> "$CALLS"
if grep -q 'BROKEN' "$file"; then
  printf ' FAIL  src/broken.test.ts > adds\nAssertionError: expected 2 to be 3\n'
  exit 1
fi
EOF
chmod +x "$project/node_modules/.bin/vitest"

green="$project/apps/web/src/green.ts"
red="$project/apps/web/src/red.ts"
loose="$project/scripts/loose.ts"
markdown="$project/apps/web/README.md"
printf 'export const a = 1;\n' > "$green"
printf '// BROKEN\n' > "$red"
printf 'export const b = 1;\n' > "$loose"
printf '# hi\n' > "$markdown"

payload_for() {
  printf '{"tool_input":{"file_path":"%s"}}' "$1"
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

unset BLOG_TEST_ON_EDIT
run_hook "$(payload_for "$red")"
expect "off unless BLOG_TEST_ON_EDIT=1" 0 "" ""

export BLOG_TEST_ON_EDIT=1

run_hook "$(payload_for "$green")"
expect "passing related tests stay silent, run from the workspace" 0 \
  "vitest cwd=$project/apps/web args=related --run --passWithNoTests $green" ""

run_hook "$(payload_for "$red")"
expect "a failing related run reaches the agent" 2 \
  "vitest cwd=$project/apps/web args=related --run --passWithNoTests $red" "expected 2 to be 3"

run_hook "$(payload_for "$loose")"
expect "a file outside any vitest workspace is skipped" 0 "" ""

run_hook "$(payload_for "$markdown")"
expect "a non-TypeScript file is skipped" 0 "" ""

run_hook "$(payload_for "$project/apps/web/src/gone.ts")"
expect "a deleted file is skipped" 0 "" ""

printf -- '---\n%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
