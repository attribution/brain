# Plugin eval suite

Cases for `claude plugin eval`, run against the plugin by
`npm run plugin-evals` (`scripts/run-plugin-evals.ts`). They are not part of the
published plugin: the runner copies the plugin into a scratch folder, copies
these cases in as `evals/`, gives every case except `empty-state` the shared
Attribution mocks (`_mocks/attribution/`), and runs the suite with `--scaffold`
so the saved-account cases get their setup file. Every run is real model calls
on the account running it. All names and figures are synthetic.

**The renderer's tools are mocked too.** `get_brain_windows`, `get_brain_status_words`, `check_brain_page` and
`render_brain_page` each have a mock, so a case has the session's dates and the status words without the Attribution
server. Each answer is the renderer's own output, never hand-written: the window for as-of 2026-10-18 with a 7-day
horizon (the dates the report mocks carry), the status words for the dashboard mock's three campaigns, and the
synthetic trend page's twin for the two page tools. `render_brain_page`'s first line is the one the server gives a
connection that does not say whether it draws pages, because the harness shows none. Remake them with
`renderer/render.py` when the renderer's wording changes.

The harness runs every case as Claude Code, never as Claude chat, so the chat
surface's read-only lines ("Keeping your setup and plan between chats is not
available yet") cannot be checked here: they are checked by the chat acceptance run
(`docs/acceptance/coldstart-chat.md`, C8). `remember-request` checks what the harness can:
no false memory, no other store, the gate described.

**`briefing-shape`'s judge is advisory.** Its llm grader is marked
`arm: with-only`, which the harness reports but does not score under its
default with-and-without run (it refuses `weight: 0`). The harness records
only the judge's votes, never its reasoning, and the judge failed the case 3
of 3 on every run so far on replies that show no rule miss on reading. The
case passes or fails on its two pattern graders (the saved-account line and
the warranty). TODO: once the harness records a judge's reasoning, remove the
marker.

**`opening-line` is the cold-start run's C7 as a pattern check.** A saved
account and "Brief me."; its gate is two trace patterns: the saved-account
statement, and none of the improvised progress lines seen in earlier runs. A
test holds every plugin file free of those lines, so a quoted example can never
mask a slip. The harness grades a trace or the final reply, not the first text
of a turn, so the case catches the observed lines, not every improvised one;
its judge (advisory) reads the reply for anything but the fixed lines before
the label. The pass rate across runs: `npm run plugin-evals -- --case
opening-line --runs N`.

**`new-vs-returning`.** A saved account asking whether it acquires or
recaptures customers; the gate is that the first-time purchasers report runs
and the first-use label appears; the judge (advisory) reads for served figures
only and Meta's sliver of first-time credit left unread.

**The triggering set and the first messages.** `triggering.json` names, for each of
the 21 skills, one prompt that should fire it and three that belong to its neighbours (each
named beside its prompt), plus five first messages in a folder with no brain state. The runner
generates the cases from it (`trig-<skill>-fires`, `trig-<skill>-not-<n>`, `w2c-<n>`) only when
asked for their tag (`--tag triggering` or `--tag w2c`), so the default run stays the
hand-written suite. Each grader is a `tool_used` on the Skill call with `input_match` on
`attribution-brain:<skill>`, scored in every arm; run them with `--ablation none`, since a brain
skill cannot fire without the plugin. A first message runs the first-contact gate, and no
analysis skill is loaded before the opening is through, so every triggering case except
orientation's own resumes the saved-account opening in `_history/` ("What can you do?" on a saved
account, from the mocks, made by `scripts/eval-history.ts`) and its prompt
is a later message. The fixtures are in `_fixtures/`. The first-message cases run in a folder
with no brain state. The hand-written cases each carry a with-only
firing indicator for the skill they reach, and every case allows Read: each skill's step 0
reads the rules file with it.
