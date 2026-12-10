### A5c. Re-reading a plan item

"Re-read <item>", "check <test> again", or a yes to a due re-read is a
**labeled analysis**: "Analysis: plan re-read - <the item, by name>" (the
labeling rule in `../../always-on.md`). Then:

1. **Find the item in the plan file** and its recorded report call (view,
   model, event, window, scope); ask which only when two match.
2. **Run the recorded call on the recorded basis**, scoped by the right
   parameter (`../../output-formatting/corrections.md`, Scoped reads), each
   polling link verbatim. Never swap the basis
   (`../../decision-framework.md`, What adjudication never does).
3. **Label maturity** (`../../decision-framework.md`, DF-MATURITY): "not
   final yet", with its settled date by the code tool.
4. **Check the item's own rule** against its recorded baseline and threshold:
   fired, did not fire, or cannot be judged yet.
5. **Before the item's re-check date**: say it is early in one line: "This is
   <N> days (calculated by code) before the dated re-read on <date>; the dated
   re-read still stands, and nothing is decided today." No status change.
6. **On or after the date**: the result in the rule's terms, and the status
   change proposed through the gate: the entry's **outcome block**
   (`../../config-resolution/plan-ledger.md`, The outcome block), one write of
   the plan doc on the yes (`<account-slug>/plan.md` with the Projects tool;
   the plan file to keep without it). A scheduled run's proposed outcome is
   offered here the same way.
7. **A read that contradicts the item's reason** opens a correction (the open-corrections rule in `../../always-on.md`).

End with the next step keyed to the plan's next dated item.
