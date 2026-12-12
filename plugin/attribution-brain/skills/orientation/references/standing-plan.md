### A5b. Standing plan (session-open reconciliation, only when a ledger exists)

The plan ledger (`brains/<brain>/plan.local.md`; contract in
`../../config-resolution/plan-ledger.md`, Plan and test ledger) is read
**after A5** and **before the question is engaged**, once per session, never
before A2's confirmation. No ledger: skip silently. A ledger for another
project is not reported: say a saved plan exists for a different account, and
go on.

**Where the plan comes from.** Through `../../state.md`: the Project's
`<account-slug>/plan.md` with the Projects tool (read at session start, A2),
or the folder's ledger. In Claude chat with no state backend, only a **plan
file the customer attached** in the brain's format (its `# Plan` header and
`format_version` line): read it, run this beat, carry any open correction
(the open-corrections rule in `../../always-on.md`), read-only, and offer the
updated plan as a file to keep through the gate ("Your plan file is updated;
here it is to keep."). Another format is not imported: one line. No file:
skip silently.

1. **Load the ledger**; today's date from `get_project_context` (project
   timezone), never the system clock.
2. **Monitor execution (detect, then confirm).** For each **active,
   spend-visible** test only, **one** `get_dashboard_report` over the **most
   recent complete week** (Monday start, project timezone), scoped to the
   test's unit, on the entry's recorded view, model and event; read the
   unit's own row and say the read is weekly. **Cost guard:** never a full
   series re-pull outside adjudication. Each polling link verbatim beneath
   the report, under its audit line (`../../output-formatting.md`, Audit
   line). **On a saved account this read waits for the opening reply**
   (`../../always-on.md`, First-contact gate): the reply's three lines give
   each active test as the plan holds it, with its last verified-through date
   and "not checked yet this session"; the week's findings follow, in the same
   shape.
3. **Classify each active test** (`../../decision-framework.md`, Adjudicating
   a test): on track (verified-through date moves forward);
   **never-executed**; **confirmed-but-continuing**; or **broken mid-test**
   (spend resumed in the test window). Days elapsed are by the code tool from
   the project's today, "calculated by code". A broken test's days are not
   counted on.
4. **Report standing state in three lines or fewer**, in this shape:

   > **Your plan on file for <Name> (project <id>)** (saved <date>): <n> tests running - <test> (day <d>)
   > and <test> (day <d>) (days: calculated by code, today minus the
   > detected start).
   > **Next due:** <date>, <what> (<kind>); then <date>, <what> (<kind>).
   > **Due now:** nothing - I'll go straight to your question.

   The first line always names the account by name and id. On a saved
   account these lines follow the statement, the access line and the help
   line in the same reply (`../../always-on.md`, First-contact gate).

   **The setup, as the settings block.** A returning customer's own settings
   (setup file, Project settings block or task clause) are re-stated as the
   read-back block (`../../settings.md`, section 2: "Your settings for
   <account> (project <id>):", every item, "(yours)" or "(generic)"), once,
   after the three lines.

   **The next date is the earliest dated item of any kind**: every
   `re-check:` date in the standing plan and active tests (kind: test,
   re-read, or watch, a buyer's own call included), with its kind, and "; then"
   the next. Never separate lines for plan and watch items. A due re-read or
   watch takes the due line, offering the re-read instead of a verdict.

   Line 3 by priority. **The due line wins when something is due:**
   "**Due now:** <test> - want me to check it before we start anything new?"
   (an execution change appended to it). Otherwise an **execution-state change
   or a never-verified test replaces line 3**:

   - never-executed: "**Heads up:** <test> was set to start <N> days ago
     (calculated by code), but its spend hasn't changed through the week
     of <Monday> (<link>) - reschedule, drop, or is someone else executing it?"
   - confirmed-but-continuing: "**Heads up:** you confirmed <test> was paused,
     but spend continues through the week of <Monday> (<link>) - the pause may
     not cover what this test measures. Which campaigns did it cover?"
   - broken mid-test: "**Heads up:** spend resumed the week of <Monday>
     (<link>); the test window is compromised - judge it on what we have so far,
     restart the test, or drop it?"

   Only when nothing is due and nothing changed does line 3 read "nothing".

   **Two lines that may follow the three.** An unresolved **open correction**
   (the open-corrections rule in `../../always-on.md`) adds "**Open
   correction:** <entry, by name>: the reason it was set no longer holds;
   correction pending your yes." A setup file without the account while its
   save is open adds, once: "I can also save this account and your main
   measurement setting, so the next session starts without asking. Nothing is
   saved until you say yes." Never the absence instead of the offer
   (`../../output-formatting.md`, The account save is never lost).
5. **Offer adjudication before new work** when an entry is due; on a yes, run
   `../../decision-framework.md` (Adjudicating a test): verify execution,
   re-run the entry's report on its recorded basis, compare against its rule,
   baseline and threshold, state the outcome in the rule's terms, and propose
   the status change at the gate. Never move the goalposts; a rule that looks
   wrong is a new framework conversation, disclosed as such.
6. **Every ledger change goes through the write gate** (`../../config-resolution.md`):
   moved verified-through dates proposed together in one question after the
   three lines (declined: session-only); status changes, re-anchored dates and
   outcome notes each shown exactly before the yes.
