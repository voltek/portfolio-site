---
name: close-session
description: Close a portfolio work session - check that no public branch or PR is left open, rewrite the hot state in HANDOFF.md, update standing decisions/facts by range only, and commit and push the private repo. Use when Alan says the session ends, or when deliver-change ends on his yes to "merge and close the session?". Delivering a finished block (review, PR, merge) is deliver-change, not this.
---

# Close session

Finished blocks were already delivered (`deliver-change`); the notes record what is left. Write each file once. The
handoff is already in context (the SessionStart hook injected it): never re-read it, and never read a whole
`DECISIONS.md`, `FACTS.md` or anything in `_private/archive/`. Stage files by name, never scratch or temp copies; end
every commit message with the attribution lines from the system reminder.

1. **Filter.** Keep only what the site, the CV or the way of working depends on. Side topics (personal tooling,
   security setup, accounts) were answered in chat and go nowhere. Anything reusable found this session (a shared
   piece, a tool workaround) goes to its home (`DESIGN.md`, `.claude/rules/`, a skill) if it is not there yet.
2. **Public work left open** (skip if none): uncommitted changes (`git status --short`), a branch not merged or an
   open PR. Tell Alan; on his yes, finish it through `deliver-change` from its first step not done; otherwise the
   handoff records it.
3. **`_private/handoff/HANDOFF.md`**: write it from scratch in English, never from the last copy, **≤ 3 KB and ≤ 60
   lines** (the hook warns above 3 KB; 4 KB is the hard limit). What holds across sessions goes to `DECISIONS.md`,
   `CLAUDE.md` or its skill, not here. It has:
   date and session id; one line per phase; *Alan owes* (items marked "do not remind" stay but are not mentioned);
   *Next session*: the concrete block, numbered steps, a "Done when:" line and "Model: Opus | Sonnet" with one reason.
   It includes what step 2 left open (a branch or PR not merged, a finding waiting for Alan). State only
   (`.claude/rules/harness.md`): finished items disappear, nothing is marked done.
4. **Standing changes only** (skip if none): grep the heading in `DECISIONS.md` / `FACTS.md`, read that range, edit.
   Present tense, "(Alan)" when he decided; a replaced decision is overwritten and the commit says what changed. A
   plan for a later phase goes to `_private/phases/phase-N.md`.
5. **Private repo**, one call: `git -C _private status --short`, then commit with subject `Session <id>: <summary>`,
   body ≤ 6 lines (what and why, files removed with their hash; public changes cited by PR number, `#n`), and push
   to `main`.
6. **Reply to Alan**, one short paragraph: what changed, the PR and the private short hash, the alerts the hook raised
   if any, and the next session. Then:
   - **Repeated correction?** If Alan corrected the same thing twice this session, say so and propose turning it into a
     rule with a mechanism (a check, a hook, a rule file), not a memory.
   - **Model for the next task**, one sentence. **Sonnet** for work that follows a settled plan or format (approved
     decisions, text from approved sources, mechanical edits, captures, closes). **Opus** for open design or
     architecture calls, visual direction, a deep audit, or costly trade-offs; in a mixed session, the hardest step decides.

Local memory holds only what is specific to this machine; rules about working with Alan go to `CLAUDE.md`,
`.claude/rules/` or a skill.
