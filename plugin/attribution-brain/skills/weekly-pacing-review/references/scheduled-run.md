**The week a scheduled run reads.** The morning check and the weekly
briefing read **the last complete calendar week, Monday to Sunday**, against
the one before, dates by the code tool, audit: "(calculated by code: the
last complete Monday to Sunday week)". The Monday summary keeps the last 7
complete days.

**The calculator a scheduled run found.** It probes python3 and perl each
(orientation, the scheduled-run probe) and its audit line says: "calculations: perl (scheduled run:
python3 not found, perl found; perl, the first that answered)".

Then one next step. **A scheduled run is read-only (the ask-then-write rule in `../../always-on.md`):** no
file, no offer to save, no offer to schedule, no question that waits for an
answer; its one write is a settled re-check's outcome (What is due). The
weekly-briefing prompt runs the briefing's one-beat update form
(`../briefing/references/unattended-runs.md`, unattended runs never pause); the Monday-summary prompt
runs the Monday summary, with no file statement and no offer.

**The last line of every scheduled run.** Every scheduled run ends, after
its next step, with **one sentence written to be the app's one-line
summary**: plain words, no link, no read key, no question, served figures
only, under 200 characters. The full form stays in the chat above it.

**One sentence, one figure.** It opens with "<task name>:" and carries
**exactly one figure**, served, with its period:

- **A line flipped between profit and loss:** the flip's two amounts as
  served, before then after: the first flip to a loss the `## Summary` flags
  (the Summary-first rule in `../../always-on.md`), else the first flip to a profit:
  "<task name>: <line> turned from a profit to a loss, <amount before> to
  <amount after>, in <week> against the week before."
- **No line flipped:** "<task name>:
  no line turned between profit and loss, and profit for <week> was
  <amount> <more or less> than the week before."

**The goal leads the sentence (`../../settings.md`).** With a goal in force,
the one figure is the goal's measure for the week, and a flip to a loss is
named without amounts: **efficiency**, the ROAS change; **growth**, the
revenue change (both from the Summary); **new customers**, the cost to win a
new customer, and **repeat profit**, repeat revenue, each from a first-time
purchasers read on the same week (under `new-vs-returning-split`'s rules;
when unmet, the blended sentence). "<task name>:
revenue for <week> was <amount> <more or less> than the week before; <line>
turned to a loss." Blended keeps the sentence above. Nothing else. The same
holds for the weekly briefing and the Monday summary. **The mismatch stop**
is already one line, and that line is the summary.

**The push.** When the run's session carries a notification tool, the brain
sends **that same sentence, once**, after it is written in the chat,
character for character. **No label in front of it** (not "Message:", not
"Summary:", not the schedule). One push per run. With no notification tool,
nothing more. An interactive session never pushes.

The Monday summary line still works pasted by hand, with or without the
account in front of it:

> Monday summary: my last 7 days against the 7 before and the same week last year.

As a first message it gets the **Monday form** of the briefing after the
identity yes (`../briefing/references/monday-form.md`, Protocol step 10b). Beginning "For <account> (project <id>):" or "For <account> (project <id>);
settings:", it is a scheduled prompt (the first-contact gate's scheduled-run
clause).
