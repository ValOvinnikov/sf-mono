# Prints the physical path of $1 when it is the primary checkout
# ($CLAUDE_PROJECT_DIR) or one of its .claude/worktrees/<name> checkouts, so a
# hook never runs a script from a checkout the project does not own.
trusted_tree() {
  [ -n "${CLAUDE_PROJECT_DIR:-}" ] && [ -n "${1:-}" ] || return 1
  trusted_root=$(cd "$CLAUDE_PROJECT_DIR" 2>/dev/null && pwd -P) || return 1
  trusted_candidate=$(cd "$1" 2>/dev/null && pwd -P) || return 1
  case "$trusted_candidate" in
    "$trusted_root") ;;
    "$trusted_root"/.claude/worktrees/*/*) return 1 ;;
    "$trusted_root"/.claude/worktrees/?*) ;;
    *) return 1 ;;
  esac
  printf '%s\n' "$trusted_candidate"
}
