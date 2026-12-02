#!/bin/sh
# Every post-edit script reads the payload from stdin, so an `a && b` chain
# in settings.json starves the later ones — fan a single read out instead.
# Exit 2 (feedback for the agent) from any script wins; otherwise the first
# other failure is kept, so a broken script is not reported as a pass.
set -u

hooks_dir=$(dirname "$0")
payload=$(cat)
status=0

for script in post-edit-prettier.sh post-edit-regen.sh post-edit-lint.sh post-edit-test.sh; do
  printf '%s' "$payload" | "$hooks_dir/$script"
  rc=$?
  if [ "$rc" -eq 2 ]; then
    status=2
  elif [ "$rc" -ne 0 ] && [ "$status" -eq 0 ]; then
    status=$rc
  fi
done

exit "$status"
