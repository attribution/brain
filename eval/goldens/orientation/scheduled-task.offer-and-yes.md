<!-- Pinned reference (the ask-then-write rule: an offer is shown and waits; listing tasks never changes them; ../briefing/SKILL.md step 14, List only; weekly-pacing-review, Show, then wait for yes; ../../output-formatting.md, Scheduled-task calls). SYNTHETIC store Acme (project 1234), Claude chat with the app's scheduling tool. Part 1: a briefing's section 7 lists the tasks, finds the weekly briefing made before the dashboard was added, and shows the change with the prompt before and after, as a statement (section 7's heading is the briefing's one question); the only task tool called is the listing. Part 2: the customer's yes; the next turn updates the prompt to exactly the text shown and names the write in its audit line. Part 3: the same offer answered no; nothing is called and nothing changes. Each part's "Task tool calls this turn" comment is the record of the session's calls, not text the customer sees. -->
## Part 1 - the close lists the tasks and offers the change

<!-- Task tool calls this turn: list_scheduled_tasks (1). No other task tool. -->

**Section 7 of the briefing (its scheduling lines):**

You already have the morning check. Your weekly briefing was set up before it could build the dashboard; here is the change I'd make:

**Acme weekly briefing**, Weekly on Mondays at 6:47 AM, with a push notification when each run finishes.
- Its prompt now: "For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next."
- Its prompt after: "For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next, and build the dashboard."

Say yes to this change and I'll make it; nothing else in the task changes, and nothing changes until you do.

`Audit: tasks: listed 2; no change`

## Part 2 - the yes

**The customer:** Yes, add the dashboard.

<!-- Task tool calls this turn: update_scheduled_task (1), the prompt only, to the text shown in Part 1. -->

**The reply:**

Updated **Acme weekly briefing**: its prompt now reads "For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next, and build the dashboard." Nothing else in it changed.

`Audit: tasks: updated 'Acme weekly briefing' prompt on your yes`

## Part 3 - the no

**The customer:** No, leave it as it is.

<!-- Task tool calls this turn: none. -->

**The reply:**

Left as it is: your Acme weekly briefing keeps its prompt, and nothing in it changed.

`Audit: tasks: no call; nothing changed on your no`
