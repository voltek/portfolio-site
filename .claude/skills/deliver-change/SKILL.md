---
name: deliver-change
description: Deliver a finished block of work to the public repo - review the branch with /code-review at the level its diff needs, fix what the review confirms, send Alan a short note; on his yes open the PR and wait for the checks; on a second yes merge, then go on to the next block or run close-session. Use whenever a block is done (UI work after Alan's visual review, and the finish when it applies), at any point in the session, not only at its close.
---

# Deliver a change

One block, one branch, one PR, reviewed before the PR exists. Small blocks may each run this in the same session; a
large one is its own session.

1. **Branch and commit.** Never on `main`: create `{type}/{kebab-name}` with its final type (renaming a branch on
   GitHub closes its PR). Commit as `CLAUDE.md` says, staging files by name (never scratch or temp copies), and push
   whenever useful: pushing needs no yes.
2. **Before the review.** UI changes were checked in the `screenshots` mode that fits (its table). A new page or a
   redesigned section went through `.claude/rules/design.md`'s finish, the `impeccable-finish-reviewer` agent
   included; if it did not, the note says why. `node tools/build.js`,
   `node --test "tests/*.test.js"`, `node tools/check-repo.js`, `node tools/check-links.js` and `cv.js --check` pass
   locally, and `shots.js --check` on the built pages after UI changes, so the PR's checks should need no file change
   (title, body and branch format are checked in CI only).
3. **Review the branch**: `/code-review <level> <branch>`, run yourself with the session's model. The level follows
   the diff against `main`: `low` for data, skill or rule text, a one-spot fix or a line or two of logic; `medium` for new or changed
   logic in `tools/`, `lib/`, `src/*.js`, hooks or settings; `high` for `tools/build.js`, `lib/calc.js`,
   `tools/check-data.js` or a refactor across several JS files; when two fit, the higher wins. Skip the review only
   when the diff changes nothing but Markdown outside `.claude/` (README, DESIGN.md, DATA.md: `checks` reads those).
   It forks to the background: wait for its notification; the result text is the review, `(none)` means no findings.
   Then ask the diff one question yourself, since `tools/check-copies.js` only sees a line repeated as is in two files of
   the page templates (`src/*.html`) and `src/partials/` (not one rewritten): does it add a piece another page or a partial already has? Each yes is a
   finding: share the piece from `src/partials/`.
4. **Fix without asking.** Fix every confirmed finding, then commit and push. A finding that turns out wrong is not
   fixed and gets one line why. Only a fix that needs Alan's call waits for him: it changes what he approved (copy,
   layout, behavior), a product truth or a fact, or a scope he named, or two reasonable fixes differ in cost.
5. **The note**, which asks only to open the PR; then end the turn. No level or reasons for it.
   - What the branch changes, two lines.
   - One count line: "N findings, all fixed", or "N findings: X fixed, Y need your call"; "No findings" when none.
   - A `| Problem | Fix |` table, a few words per cell; a rejected finding's fix reads "Not fixed: <why>".
   - Under it, only each finding that needs his call: the problem, the options and a recommendation.
   - If any text in `data/` changed: the output of `node tools/copy.js` as is (every text added, changed or removed,
     EN beside ES), and under it the source of each changed claim (a `FACTS.md` code or a repo link). His yes approves
     them, and git is the record: what is on `main` is approved.
6. **On his yes**, which opens the PR (and approves the copy in the note):
   - `gh pr create --base main --title "<commit-style title>" --body-file <scratch file>`. The PR is squash-merged:
     its title and body become the one commit on `main` (GitHub appends the branch commits' co-authors). An issue a
     workflow opened (pins) is named `Refs #N`, never a closing keyword: its workflow closes it once it checks out
     (Alan). A person's issue gets `Closes #N`.
   - `gh pr checks <n> --watch`; fix and push until they pass. A fix that would need his call under step 4 asks
     before it is pushed. A `BLOCKED` PR whose newest `checks` run on the head
     is `cancelled` (a push and a body edit raced) needs `gh run rerun <id>`, never `--admin`; a PR with no run at
     all, `gh pr close` and `reopen`.
   - **The merge message**, then end the turn: the checks passed, one line per fix that changed a file since his yes
     (with the `copy.js` output and sources, as in step 5, if it changed text in `data/`), and one question. After
     the session's last planned block: "Merge and close the session?"; with blocks left: "Merge and go on to block
     X?". One yes either way; the question never offers to close while planned blocks remain.
   - If he declines either question, the branch (and its PR, if open) stays; `close-session` records it. A yes to
     the merge alone merges and stops there.
7. **On the merge yes**: `gh pr merge <n> --squash`. GitHub deletes the remote branch; then `git switch main &&
   git pull --ff-only && git fetch --prune`, and delete each local branch whose remote is gone (`git branch -vv`,
   `: gone]`; `-D`, since squash leaves it unmerged to git). Delete the comps the merged work served, the
   `_comps/<topic>/` folders and their artifacts (`delete_artifact`) (Alan): old comps serve nothing. Then start block X, or invoke `close-session`.
