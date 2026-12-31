#!/usr/bin/env sh
# Links Claude Code skills to the shared skills folder (.agents/skills).
# Run once per clone: mise run ai:setup
# The graphify hooks in .claude/settings.json are no-ops when the graphify CLI is
# not installed, so graphify is optional; install it only if you want graph queries.
set -eu
root="$(cd "$(dirname "$0")/../../.." && pwd)"
[ -d "$root/.agents/skills" ] || { echo "Missing .agents/skills" >&2; exit 1; }
mkdir -p "$root/.claude"
if [ -L "$root/.claude/skills" ]; then
  echo ".claude/skills already linked."
elif [ -e "$root/.claude/skills" ]; then
  echo ".claude/skills is a real folder; move its contents to .agents/skills first." >&2
  exit 1
else
  ln -s ../.agents/skills "$root/.claude/skills"
  echo ".claude/skills -> .agents/skills linked."
fi

# TokenEconomizer: a user-level plugin that runs from a local clone.
te="$HOME/.tokeneconomizer/source"
# An existing checkout is left at its version.
if [ ! -d "$te/.git" ]; then
  git clone https://github.com/microsoft/TokenEconomizer.git "$te"
  git -C "$te" checkout --quiet 7cdeb264383e9600445b1d86a6d5a4304a540ead
fi
if command -v claude >/dev/null 2>&1 && ! claude plugin list | grep -q tokeneconomizer; then
  claude plugin marketplace add "$te"
  claude plugin install tokeneconomizer@tokeneconomizer
fi
if command -v codex >/dev/null 2>&1 && ! codex plugin list | grep -q tokeneconomizer; then
  codex plugin marketplace add "$te"
  codex plugin add tokeneconomizer@tokeneconomizer
  echo "Start codex and accept the TokenEconomizer hooks once."
fi

# TokenEconomizer must not prune the Headroom MCP tools.
"$HOME/.tokeneconomizer/bin/te" config --cwd "$root" set 'toolprune_protect=mcp__headroom__*' ||
  echo "Start one agent session, then run this task again to protect the Headroom tools."
