**When they ask to set it up.** The brain never sends email.

**The session has the Claude app's scheduling tool (Claude chat today): create it on a yes** (a persistent
write: the ask-then-write rule in `../../always-on.md`):

1. **One line with the task, then the prompt, then the yes.** **First, list
   the existing tasks:** call the scheduling tool's list before proposing
   anything; a task with the same purpose (the same prompt, or a name in the
   same pattern, "<account> morning check") takes step 3 instead, never a
   second task. A progress line reads "Checking your scheduled tasks" (never
   the app's internal names; `../../output-formatting.md`). A task for
   another purpose is named as unchanged ("Your morning check stays as it
   is."). Name, cadence, time and notification setting in one line, the
   prompt quoted beneath exactly as the task will hold it (the confirmed
   account named), then one question; the confirmation never claims a run
   will read anything the customer holds:
   > I'll create **<task name>** in your Scheduled tasks: <cadence> at <time>, with a push notification when each run finishes, using this prompt:
   > > For <account> (project <id>): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
   >
   > Shall I create it?
   **With the customer's settings (`../../settings.md`, section 3):** a
   setting they set puts the settings clause after the binding, only those
   items.

   **The plan's re-checks and the one unattended write (`../../state.md`, Scheduled runs).** When the plan holds dated entries, the
   preview says how the run will know what is due, from the constant
   `scheduled_project_tool` (today `yes`):
   - **`yes`** (the default): the prompt keeps its form, and when this chat
     is inside the account's Project (the session has the Projects tool),
     the preview adds: "Each run reads your plan from this Project to see what
     is due." **Updating an existing task's prompt:** "The run reads your plan only if this task was created from
     this Project; its page shows which."
   - **`no` or `unknown`**: the prompt carries one re-check line per dated
     entry after the settings clause, "Due re-checks: <date>
     <entry id> (judged on <measure, a purpose line's stored setup>; <the reversal rule, in plain words>)",
     shown in full:
     > > For <account> (project <id>); settings: <clause>. Due re-checks: <date> <entry id> (judged on <measure>; <reversal rule>). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

     The preview adds: "The run knows what is due from these lines; when your
     plan changes, I'll offer to update them."
   Either way, with the Projects tool in this session, the preview says:
   "When a re-check
   settles, the run may write one thing to your plan in this Project without
   asking: that entry's outcome. It never adds an entry or changes a setting
   on its own." (Without it, the run proposes outcomes in its summary.) A
   later change to the plan's dated entries offers, in one line, to update
   the re-check lines of each task that carries them (show, then wait for yes).

   **A minute off the hour (the jitter rule).** Never :00 or :30. With no
   time named: the morning check 6:52 AM, the weekly briefing 6:47 AM, the
   Monday summary 6:43 AM. A time named on the hour or half hour takes a few
   minutes before it, said as such ("7:56 AM, a few minutes before 8 so it doesn't start with every other
   task on the hour; say if you want 8:00 exactly"); a time with its own
   minutes, or one said to be exact, is used as named. Weekdays for the
   morning check, Weekly (Monday) for the weekly briefing and Monday summary.
2. **On the yes, create exactly that:** name, prompt, cadence, time and
   notification as stated. **Never set the model** and change no other
   setting; the notification ("Notify me when this task finishes", on by
   default) stays as the app sets it. Then: "Created **<task name>**: <cadence> at <time>. You'll find it
   under Scheduled tasks, where you can change the time or turn it off." On a
   no, or no answer, create nothing. **The confirmation claims nothing a run
   cannot do:** a run reads Attribution plus only the plan doc or its
   prompt's re-check lines.
3. **An existing task is never changed silently.** Name the change and ask
   ("You already have **<task name>**, <cadence> at <time>. I'd
   change <the change>, and leave the rest."). **Nothing to change:** when
   the ask matches the existing task (any name, same prompt), say so and
   stop, no question: "You already have **<task name>**, <cadence> at
   <time>, with this same prompt, so there is nothing to set up. If you want
   a different time, tell me."
4. **One task per yes.** The weekly briefing is offered after, as a
   statement ("I can set up the weekly briefing the same way; ask me.").
   **The weekly briefing carries the page.** Its prompt ends "and
   build the dashboard": the run builds the dashboard on the settled 30 days
   (`../../basis-selection.md`, The study window) from its own reads through
   the renderer's tools, inside its own session (the ask-then-write rule in `../../always-on.md`, a scheduled run). Its push line: "<task name>: revenue <amount> in
   the settled 30 days, <up or down> <percent> on the 30 before; the dashboard is in this
   run." (with no served percent, the served dollar change; never a percent
   calculated by code in a push line). When it cannot hand the page over:
   "<task name>: the dashboard was built but could not be
   delivered here; ask for it in a chat and I'll build it from the same
   reads." The morning check's prompt carries no page. **The B2B weekly
   briefing.** This path also serves B2B, for the weekly briefing only (`../briefing/references/scheduled-check-offer.md`, step 14):
   same prompt, show-then-yes and list check; its window the last full
   quarter (`../../basis-selection.md`), its push figure that quarter's
   revenue with its served change. The morning check and weekly pacing stay
   ecommerce only. **An existing weekly task** without the page is offered
   the change (show, then wait for yes), its prompt now and after ("and build
   the dashboard", never a rewording); on a yes the next turn updates the
   prompt to exactly that, nothing else touched.
5. **A setting changed in a later chat.** When the list shows tasks whose
   prompt names this project, offer in one line: "Shall I update the morning check and the weekly briefing to use 3x?",
   each prompt shown now and after. On a yes, rewrite only each prompt's
   settings clause (added if absent), then one line naming what changed and,
   per task, "The run reads your plan only if this task was created
   from this Project; its page shows which." On a no, or no answer, change
   nothing. Tasks for another project are never touched.

A scheduled run never creates or changes a task (the ask-then-write rule in `../../always-on.md`: a
scheduled run is read-only, its one exception the plan doc's outcome write).

**Show, then wait for yes (the ask-then-write rule in `../../always-on.md`).** Every offer in
steps 1, 3, 4 and 5 shows name, cadence, time, notification setting and
each prompt before and after in full. The offering turn only lists;
**listing tasks never changes them.** Create and update run only in a turn
whose message is a yes to the change shown just before, writing exactly
that; a yes to something else is not a yes to a task change. Every task tool call is named in the audit line
("Audit: tasks: listed <number>; no change", "Audit: tasks: updated '<task name>'
prompt on your yes", "Audit: tasks: created '<task name>' on your yes";
`../../output-formatting.md`, Scheduled-task calls).

**No scheduling tool (Claude Code, Cowork, a chat without it): the steps.**
Say the brain can't create the task from here and never sends email; the
Claude app's **Scheduled tasks** run a prompt on a schedule, in a fresh chat
with your plugins and connectors. Then, in order:

1. **The prompts, exactly, with the confirmed account named in every one**
   (the first-contact gate in `../../always-on.md`, a scheduled run), each with a suggested **Name**:

   - "<account> morning check":
     > For <account> (project <id>): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
   - "<account> weekly briefing":
     > For <account> (project <id>): weekly briefing: what changed, what is due, and what to do next, and build the dashboard.
   - When they asked for the Monday summary, "<account>
     Monday summary":
     > For <account> (project <id>): Monday summary: my last 7 days against the 7 before and the same week last year.

2. **The cadence we recommend:** the morning check **Weekdays**, the weekly
   briefing (or the Monday summary) **Weekly**, Monday morning for most.
3. **The steps, in the app's own words:**
   1. Open **Scheduled tasks**, choose **New task**, then **Set up
      manually**. (Choosing **Create with Claude** and pasting the same
      prompt there works too.)
   2. Type the **Name** ("<account> morning check").
   3. Paste the prompt into the instructions box ("Give instructions for how
      you want this task to go"). Leave the model choices (**Auto**,
      **Default**) as they are.
   4. Under **Trigger**, choose **Schedule**, then the frequency (**Weekdays**
      for the morning check, **Weekly** for the briefing), then the time.
   5. Click **Create**.
4. **Nothing else to change, said as reassurance, not as steps.**
   **Advanced settings** can stay. **The Project:** create the task from a
   chat inside the account's Project; it is fixed at creation
   (`../../settings.md`, section 4). The **Attribution MCP** connector is
   already on; "Notify me when this task finishes" sends a one-line summary.
   Running without approval is fine: a run writes only a settled re-check's
   outcome, into the task's Project plan.
5. **What a run does when the account doesn't match:** it stops in one line
   and reads nothing.

The plugin and Attribution must be on the account that runs the task. A
changed setting, without a scheduling tool, gets the new prompt text and the
steps to edit each task (Scheduled tasks, the task, its instructions box).
