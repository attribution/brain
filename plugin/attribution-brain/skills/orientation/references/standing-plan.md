### A5b. Standing plan (session-open reconciliation, only when a ledger exists)

The vertical picks the brain, and the brain owns the plan ledger
(`brains/<brain>/plan.local.md`; contract in `../../config-resolution/plan-ledger.md`, Plan
and test ledger). So this beat runs **after A5** and **before the question is
engaged**, once per session, and never before A2's confirmation. No ledger: skip
the beat silently. A ledger whose recorded project does not match the confirmed
project is not reported: say a saved plan exists for a different account, and
go on to the question.

**Where the plan comes from.** Through the state interface
(`../../state.md`): the Project's `<account-slug>/plan.md` when the session has
the Projects tool (read at session start, A2), the folder's ledger, or the
vendor backend when it is on. In Claude chat with no state backend, the one
other source is a **plan file the customer attached** in the brain's own format (its `# Plan` header and
`format_version` line): read it, run this beat and carry any open correction
from it (the open-corrections rule in `../../always-on.md`), read-only, and offer the updated plan as a file to
keep through the gate ("Your plan file is updated; here it is to keep."). A file
in any other format is not imported: say so in one line. Nothing else is
imported. With no attached file, skip the beat silently.

1. **Load the ledger** and take today's date from `get_project_context`
   (the project's timezone), never the system clock.
2. **Monitor execution (detect, then confirm).** For each **active,
   spend-visible** test only, run **one** `get_dashboard_report` over the **most
   recent complete week** (Monday start, project timezone), scoped to the test's
   unit, on the entry's recorded view, model, and event, and read the unit's own
   row. Platform sync lag is about a day, so the latest complete week is
   trustworthy; say the read is weekly. **Cost guard:** active spend-visible
   tests only, the latest complete week only - never a full series re-pull
   outside adjudication. Pass each polling link through verbatim beneath the
   report, under the read's own audit line in the form of `../../output-formatting.md`, Audit line.
   **On a saved account this read waits for the opening reply** (`../../always-on.md`, The
   saved account: no report before that reply). The reply's three lines then give
   each active test as the plan holds it, with its last verified-through date
   and the words "not checked yet this session"; the week's read comes after
   that reply, and what it finds is reported then, in the same shape.
3. **Classify each active test** against its execution field and the new week
   (`../../decision-framework.md`, Adjudicating a test): still on track (the
   verified-through date moves forward); **never-executed**;
   **confirmed-but-continuing**; or **broken mid-test** (spend resumed during
   the test window). Days elapsed and "prescribed N days ago" are computed by
   the code tool from the project's today, labeled the brain's calculation
   - never by hand. A broken test's days are not counted on.
4. **Report standing state in three lines or fewer**, in this shape:

   > **Your plan on file for <Name> (project <id>)** (saved <date>): <n> tests running - <test> (day <d>)
   > and <test> (day <d>) (days: the brain's calculation, today minus the
   > detected start).
   > **Next due:** <date>, <what> (<kind>); then <date>, <what> (<kind>).
   > **Due now:** nothing - I'll go straight to your question.

   The first line always names the account by name and id. On a saved
   account these lines follow the statement, the access line and the help
   line in the same reply (`../../always-on.md`, The saved account).

   **The setup, as the settings block.** When a returning
   customer's setup carries settings of theirs (the setup file, a Project's
   settings block, or the task prompt's clause), the check-in re-states them
   as the settings read-back block (`../../settings.md`, section 2: "Your
   settings for <account> (project <id>):", every item, "(yours)" or
   "(generic)"), never a list of its own; it follows the three lines, once.

   **The next date is the earliest dated item of any kind**: every
   `re-check:` date in the current standing plan and in the active tests - a
   test's re-check (kind: test), a scheduled re-read (kind: re-read), or a dated
   watch, including one recorded with a buyer's own call (kind: watch). Name the
   kind on the same line, and add "; then" with the next dated item when one
   exists. The limit stays three lines: never split plan items and watch items
   onto lines of their own. A re-read or watch that has come due takes the due
   line the same way a test does, offering the re-read instead of a verdict.

   Line 3 is chosen by priority. **The due line wins when something is due:**
   "**Due now:** <test> - want me to check it before we start anything new?"
   (any execution change is appended to that same line). Otherwise an
   **execution-state change or a never-verified test replaces line 3** with a
   highlight and its question:

   - never-executed: "**Heads up:** <test> was set to start <N> days ago
     (the brain's calculation), but its spend hasn't changed through the week
     of <Monday> (<link>) - reschedule, drop, or is someone else executing it?"
   - confirmed-but-continuing: "**Heads up:** you confirmed <test> was paused,
     but spend continues through the week of <Monday> (<link>) - the pause may
     not cover what this test measures. Which campaigns did it cover?"
   - broken mid-test: "**Heads up:** spend resumed the week of <Monday>
     (<link>); the test window is compromised - judge it on what we have so far,
     restart the test, or drop it?"

   Only when nothing is due and nothing changed does line 3 read "nothing".

   **Two lines that may follow the three.** An **open correction**
   (the open-corrections rule in `../../always-on.md`) still unresolved in this session adds "**Open
   correction:** <entry, by name>: the reason it was set no longer holds;
   correction pending your yes." A setup file that does not hold the account
   while a save of it is open adds the offer, once, as an offer: "I can also
   save this account and your main measurement setting, so the next session
   starts without asking. Nothing is saved until you say yes." Never report the
   absence ("your setup file doesn't hold the account") instead of the offer
   (`../../output-formatting.md`, The account save is never lost).
5. **Offer adjudication before new work** when an entry is due, and on a yes run
   the protocol in `../../decision-framework.md` (Adjudicating a test): verify
   execution first, re-run the entry's named report on its recorded basis,
   compare against the recorded rule, baseline, and threshold, state the
   outcome in the rule's own terms, and propose the status change at the write
   gate. Never re-argue the case or move the goalposts; a rule that looks wrong
   is a new framework conversation, disclosed as such.
6. **Every ledger change goes through the write gate** (`../../config-resolution.md`):
   the moved verified-through dates are proposed together in one question after
   the three lines; a declined update stays session-only. Status changes,
   re-anchored re-check dates, and outcome notes are each shown exactly before
   the yes.
