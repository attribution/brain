**The week a scheduled run reads.**
Both scheduled forms, the morning check and the weekly briefing, read **the
last complete calendar week, Monday to Sunday**, against the Monday to Sunday
before it, so the comparison is the same every weekday of the week. The
dates come from the code tool, and the read's audit line names the week:
"(the brain's calculation: the last complete Monday to Sunday week)". The
Monday summary is not a scheduled form's week: it keeps the last 7 complete
days, scheduled or asked for, and says so (The Monday summary, above).

**The calculator a scheduled run found.** A scheduled run probes
each runtime on its own, python3 and perl, rather than stopping at the first
(orientation, the scheduled-run probe), and its audit line names what it
found and why it chose the one it used: "calculations: perl (scheduled run:
python3 not found, perl found; perl, the first that answered)".

Then one next step. **A scheduled run is read-only (the ask-then-write rule in `../../always-on.md`):** no
file, no offer to save, no offer to schedule, no question that waits for an
answer; its one write is the outcome of a re-check that settled (What is due,
above). The weekly-briefing prompt runs the briefing's one-beat update form
(`../briefing/references/unattended-runs.md`, unattended runs never pause); the Monday-summary prompt
runs the Monday summary above, with no file statement and no offer.

**The last line of every scheduled run.** When a scheduled task finishes, the app sends a one-line
summary, and that line is what the customer reads on their phone. So every
scheduled run ends, after its next step, with **one sentence written to be
that line**: plain words, no link, no read key, no question, served figures
only. The full form
(the week's topline, the gains and drops, what is running and due) stays in
the chat above it.

**One sentence, one figure.** The sentence opens
with the task's name ("Acme morning check:") and carries **exactly one
figure**, served, with its period:

- **A line flipped between profit and loss:** the flip's two amounts, as the
  comparison served them, before then after. Name the first flip to a loss
  the comparison's `## Summary` flags (the Summary-first rule in `../../always-on.md`: its order, never
  your own ranking); with no flip to a loss, the first flip to a profit:
  "Acme morning check: TikTok turned from a profit to a loss, $51.12 to
  -$826.01, in Oct 12 to 18 against the week before."
- **No line flipped:** the week's profit change from the Summary: "Acme
  morning check: no line turned between profit and loss, and profit for Oct
  12 to 18 was $3,220.00 more than the week before."

**The goal leads the sentence (`../../settings.md`).** With a goal
in force (the task prompt's clause, "goal growth", or a Project's block),
the one figure is the goal's measure for the week instead of the profit
change, and a flip to a loss, when there is one, is named without its
amounts: **efficiency**, the week's ROAS change from the Summary;
**growth**, the week's revenue change from the Summary; **new customers**,
the week's cost to win a new customer and **repeat profit**, the week's
repeat revenue, each from a first-time purchasers read on the same week
(one added read, on the session's view, under `new-vs-returning-split`'s rules;
when its conditions are not met, the blended sentence). "Acme morning check:
revenue for Oct 12 to 18 was $4,100.00 more than the week before; TikTok
turned to a loss." Blended, the generic value, keeps the sentence above.
Nothing else: no list of what spent, no due line, no second figure. The
same rule holds for the weekly briefing and the Monday summary ("Acme weekly
briefing: ..."). It stays under 200 characters (phones cut longer pushes).
**The mismatch stop** is already one line, and that line is the summary.

**The push.** When a scheduled run's session carries a
notification tool (Claude's push notification), the brain sends **that same
sentence, once**, after the read and after the sentence is written in the
chat: the tool's message is the sentence exactly as the chat's last line
reads, character for character. **No label in front of it**: not "Message:"
(the tool's one field is named message; the name is never part of its
value), not "Summary:", not the task's schedule. One push per run, never
one per section. With no notification tool, nothing more: the app's own
finish summary carries the line. An interactive session never pushes.

The Monday summary line still works when pasted by hand, with or without the
account in front of it:

> Monday summary: my last 7 days against the 7 before and the same week last year.

A session whose first message is that line gets the **Monday form** of the
briefing after the identity yes (`../briefing/references/monday-form.md`, Protocol step 10b). When
it begins "For <account> (project <id>):" or "For <account> (project <id>);
settings:", it is a scheduled prompt (the first-contact gate's scheduled-run
clause).
