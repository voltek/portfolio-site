#!/usr/bin/env bash
# SessionStart (startup, clear, compact): inject the hot state and flag drift with measurable triggers.
# Plain-text stdout is added to Claude's context. Keep it fast: no network calls.
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$root" || exit 0
priv="_private"
handoff="$priv/handoff/HANDOFF.md"
memdir="$HOME/.claude/projects/$(printf '%s' "$root" | sed 's#^/\([a-zA-Z]\)/#\U\1--#; s#^\([A-Za-z]\):[\/]#\1--#; s#[\/ ]#-#g')/memory"
alerts=()

size() { wc -c < "$1" | tr -d ' '; }
lines() { wc -l < "$1" | tr -d ' '; }

gitline() { # repo dir, label
  local d="$1" b dirty ahead last
  b=$(git -C "$d" branch --show-current 2>/dev/null) || return
  dirty=$(git -C "$d" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  ahead=$(git -C "$d" rev-list --count '@{u}..HEAD' 2>/dev/null || echo "no upstream")
  last=$(git -C "$d" log -1 --format='%h %s' 2>/dev/null)
  echo "- $2: branch \`$b\`, $dirty changed files, unpushed: $ahead. Last: $last"
}

echo "# Session start (from .claude/hooks/session-start.sh)"
echo
echo "## Git"
gitline . "public"
[ -d "$priv/.git" ] && gitline "$priv" "private"

if [ ! -d "$priv" ]; then
  alerts+=("\`_private/\` is missing: clone voltek/portfolio-notes into it (see README of that repo).")
else
  [ -f "$handoff" ] || alerts+=("$handoff is missing.")
  # the backlog numbers its items 1, 2, 3: a "3a" means an item was squeezed in without renumbering
  lettered=$(grep -oE '^[[:space:]#*-]*[0-9]+[A-Za-z]+[.)]' "$priv/phases/backlog.md" 2>/dev/null | tr -d ' #*.)-' | tr '\n' ' ')
  [ -n "$lettered" ] && alerts+=("backlog.md numbers items with a letter (${lettered% }): renumber them, plain numbers only.")
  dec="$priv/handoff/DECISIONS.md"
  for f in "$priv"/handoff/*.md "$priv"/phases/*.md; do  # sources/ grows with the content: not flagged
    [ "$f" = "$dec" ] && continue  # its own, lower limit below
    [ -f "$f" ] && [ "$(size "$f")" -gt 30720 ] && alerts+=("$f is $(( $(size "$f") / 1024 )) KB (> 30 KB): prune or split it.")
  done
  [ -f "$dec" ] && [ "$(size "$dec")" -gt 27648 ] &&
    alerts+=("DECISIONS.md is $(( $(size "$dec") / 1024 )) KB (> 27 KB): prune what the code or another doc already says.")
  # history markers (.claude/rules/harness.md, State only); FACTS.md tells the projects' history, so it is not scanned
  hist=$(grep -nE '\b([Cc]omp|[Oo]ption|[Ff]orm|[Dd]esign|[Vv]ariant) [A-H]\b|\(Alan, [0-9]{1,2}-[0-9]{2}|\(#[0-9]+\)|\b([Rr]eplaced|[Rr]enamed|[Mm]oved from|[Nn]o longer|[Ff]ormerly)\b' \
    "$dec" "$handoff" "$priv"/phases/*.md 2>/dev/null | cut -d: -f1,2 | sed "s#^$priv/##" | head -5 | tr '\n' ' ')
  [ -n "$hist" ] && alerts+=("History in the notes (${hist% }): state only, the story lives in git (.claude/rules/harness.md).")
fi
[ "$(git config core.hooksPath)" = "tools/git-hooks" ] ||
  alerts+=("The push guard is off: run \`git config core.hooksPath tools/git-hooks\`.")
[ ! -d "$priv" ] || [ -f "$priv/push-guard.txt" ] ||
  alerts+=("$priv/push-guard.txt is missing: the push guard checks no private values.")
if [ -f CLAUDE.md ]; then
  [ "$(lines CLAUDE.md)" -gt 100 ] && alerts+=("CLAUDE.md has $(lines CLAUDE.md) lines (> 100).")
  [ "$(size CLAUDE.md)" -gt 8192 ] && alerts+=("CLAUDE.md is $(( $(size CLAUDE.md) / 1024 )) KB (> 8 KB).")
fi
if [ -f "$handoff" ]; then
  [ "$(lines "$handoff")" -gt 60 ] && alerts+=("HANDOFF.md has $(lines "$handoff") lines (> 60).")
  hs=$(size "$handoff")
  if [ "$hs" -gt 4096 ]; then alerts+=("HANDOFF.md is $hs bytes (> 4 KB, the hard limit): trim it before any other work.")
  elif [ "$hs" -gt 3072 ]; then alerts+=("HANDOFF.md is $hs bytes (> 3 KB target).")
  fi
fi
if [ -f "$memdir/MEMORY.md" ]; then
  n=$(grep -c '^- ' "$memdir/MEMORY.md")
  [ "$n" -gt 15 ] && alerts+=("Local memory has $n entries (> 15): move rules to CLAUDE.md, .claude/rules or a skill.")
fi

if [ ${#alerts[@]} -gt 0 ]; then
  echo
  echo "## Alerts (mention them to Alan in one line)"
  printf -- '- %s\n' "${alerts[@]}"
fi

if [ -f "$handoff" ]; then
  echo
  echo "## Handoff ($handoff; already loaded, do not re-read it)"
  echo
  cat "$handoff"
fi
exit 0
