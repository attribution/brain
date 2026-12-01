#!/usr/bin/env bash
# SessionStart hook: the gate of the always-on rules, then one line to read them all.
#
# Hooks run in Claude Code and Cowork, never in Claude chat. In a brain folder this prints the spans of the rules
# file (always-on.md) marked <!-- gate --> ... <!-- /gate -->, verbatim and each on its own line, then one line that
# tells the model to read the whole file before it answers, with the Read tool: Claude Code shows only the first part
# of a long shell output, so a `cat` of the file stops near its second rule. Each skill's step 0 reads the file too, so a skill run
# never depends on this hook. Hook output past 10,000 characters is saved to a file with only a preview shown; a test
# holds this output under 9,500.
#
# Scoped: it prints only in a brain folder, a folder holding brain state
# (brains/<brain>/brain-config.local.md or plan.local.md). It is silent everywhere else, so an unrelated
# Code session never gets the marketing rules; silent in the brain's source repository (its maintainer
# marker); and silent in a folder-setup copy, whose CLAUDE.md already carries the full block.
#
# No dependencies beyond bash and a POSIX awk (the spans cross lines and a blockquote, which sed handles
# differently on BSD and GNU).

set -u

ROOT="${CLAUDE_PLUGIN_ROOT:-}"
if [ -z "$ROOT" ]; then
  ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
fi
DIR="${CLAUDE_PROJECT_DIR:-$PWD}"

# Not ours to speak in: the source repository, or a folder setup that already carries the rules.
[ -e "$DIR/maintainer.local.md" ] && exit 0
if [ -r "$DIR/CLAUDE.md" ] && grep -q '^## ALWAYS-ON disciplines' "$DIR/CLAUDE.md" 2>/dev/null; then
  exit 0
fi

# A brain folder holds brain state.
brain_folder=0
for b in dtc-ecommerce b2b-enterprise-slg; do
  for f in brain-config.local.md plan.local.md; do
    [ -e "$DIR/brains/$b/$f" ] && brain_folder=1
  done
done
[ "$brain_folder" -eq 1 ] || exit 0

RULES="$ROOT/always-on.md"
# Each line's indentation and blockquote markers are dropped and the lines joined with a space, so a span reads
# as one line; a file with no marked span, or an unclosed one, prints the warning instead.
GATE=""
if [ -r "$RULES" ]; then
  GATE="$(awk '
    { sub(/^[ \t]*(>[ \t]*)*/, ""); buf = buf " " $0 }
    END {
      open = "<!-- gate -->"; shut = "<!-- /gate -->"; n = 0
      while ((i = index(buf, open)) > 0) {
        buf = substr(buf, i + length(open)); j = index(buf, shut)
        if (j == 0) exit 1
        s = substr(buf, 1, j - 1); sub(/^ +/, "", s); sub(/ +$/, "", s)
        print s; n++
        buf = substr(buf, j + length(shut))
      }
      if (n == 0) exit 1
    }' "$RULES")" || GATE=""
fi
if [ -z "$GATE" ]; then
  echo "WARNING (attribution-brain): the always-on rules could not be read from $ROOT. Do not run the brain's skills until the plugin is reinstalled."
  exit 0
fi

printf '%s\n' "$GATE"
printf 'Before you answer anything, read the whole rules file at %s with the Read tool, not a shell command: it is about 40 KB and a shell read is cut short.\n' "$RULES"
exit 0
