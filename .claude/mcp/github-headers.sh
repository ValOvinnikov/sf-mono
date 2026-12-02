#!/bin/sh
# headersHelper for the github MCP server in .mcp.json: prints its
# Authorization header as JSON on stdout. A static `Bearer ${GITHUB_PAT}`
# header breaks whenever Claude Code starts without the shell profile — the
# desktop app launched from the Dock is the usual case — because the
# variable expands to nothing and the server rejects the header as malformed.
#
# Token order: GITHUB_PAT when set (cloud runs get it from claude.yml's
# GH_PAT secret), else the token the GitHub CLI already holds.
set -u

token=${GITHUB_PAT:-}

if [ -z "$token" ]; then
  for gh in gh /opt/homebrew/bin/gh /usr/local/bin/gh /usr/bin/gh; do
    if command -v "$gh" >/dev/null 2>&1; then
      token=$("$gh" auth token 2>/dev/null) && [ -n "$token" ] && break
      token=
    fi
  done
fi

if [ -z "$token" ]; then
  echo 'github MCP: no token — export GITHUB_PAT or run "gh auth login".' >&2
  exit 1
fi

printf '{"Authorization":"Bearer %s"}\n' "$token"
