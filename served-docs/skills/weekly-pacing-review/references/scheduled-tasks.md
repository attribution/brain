**When they ask to set it up.** The brain
never sends email. Which path it takes depends on what this session carries.

**The session has the Claude app's scheduling tool (Claude chat today): create it on a yes.** A scheduled
task is a persistent write on the customer's account (the ask-then-write rule in `../../always-on.md`), so
it takes the yes gate like any other write:

1. **One line with the task, then the prompt, then the yes.** Name, cadence,
   time and the notification setting in one line, the prompt quoted beneath
   it exactly as the task will hold it (the prompts below, the confirmed
   account named), then one question. **First, list the existing tasks:** call the scheduling tool's list before proposing anything;
   when a task with the same purpose already exists (the same prompt, or a
   name in the same pattern, "<account> morning check"), step 3 applies
   instead: name it and propose the change, or "nothing to do", never a second task. The confirmation never claims a run will read anything the customer holds. A progress line, when one is said, reads "Checking your
   scheduled tasks" (the brain's word is scheduled task, never
   the app's internal names for it; `../../output-formatting.md`). A task for another purpose is named as unchanged in the line
   ("Your morning check stays as it is."):
   > I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:
   > > For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
   >
   > Shall I create it?
   **With the customer's settings (`../../settings.md`, section
   3):** when they set any setting this session (or a settings block they
   brought holds one), the prompt carries the settings clause after the
   binding, only the items they set, never a generic value:
   > > For Acme (project 1234); settings: target 3x; Draft Orders are orders. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

   **The plan's re-checks and the one unattended write (`../../state.md`, Scheduled runs).** When the plan holds dated entries, the
   preview says which way the run will know what is due, from the constant
   `scheduled_project_tool` (today `yes`):
   - **`yes`** (the default): the prompt keeps its form, the settings clause
     only, and, when this chat is inside the account's Project (the session
     has the Projects tool, so the task inherits the Project at creation),
     the preview adds: "Each run reads your plan from this Project to see what
     is due." **Updating an existing task's prompt** never asserts
     its Project: the task's Project was fixed when it was created and the
     scheduling tool cannot see it, so the line is "The run reads your plan
     only if this task was created from this Project; its page shows which."
   - **`no` or `unknown`** (kept for a surface where a scheduled run does not
     get the Projects tool): the prompt carries the plan's re-check lines
     after the settings clause, one per dated entry, "Due re-checks: <date>
     <entry id> (judged on <measure, a purpose line's stored setup>; <the reversal rule, in plain words>)",
     and the preview shows the whole prompt with them:
     > > For Acme (project 1234); settings: target 3x. Due re-checks: 2026-11-02 T-20261019-01 (judged on orders; restore if orders fall more than 20% below the baseline of 35.4 orders). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

     The preview adds: "The run knows what is due from these lines; when your
     plan changes, I'll offer to update them."
   Either way, the preview says in one plain sentence: "When a re-check
   settles, the run may write one thing to your plan in this Project without
   asking: that entry's outcome. It never adds an entry or changes a setting
   on its own." (Without the Projects tool in this session, the sentence is
   left out and the run proposes outcomes in its summary.) A change to the
   plan's dated entries later offers, in one line naming it, to update each
   task's re-check lines (step 5's rule: show, then wait for yes), only
   where a task carries them (`no` or `unknown`).

   **A minute off the hour (the jitter rule).** The app starts
   every task set on the hour together, so the brain never sets one on :00
   or :30. With no time
   named, a few minutes before 7:00 AM, a different minute for each task: the
   morning check 6:52 AM, the weekly briefing 6:47 AM, the Monday summary
   6:43 AM. A time named on the hour or half hour ("at 8", "8:00") takes a
   few minutes before it (7:56 AM), said in the line as the time it will use
   ("7:56 AM, a few minutes before 8 so it doesn't start with every other
   task on the hour; say if you want 8:00 exactly"); a time with its own
   minutes ("8:15"), or one the customer says is exact, is used as named.
   The time in the proposal line is the time created, minute for minute. Weekdays for the morning check,
   Weekly (Monday) for the weekly briefing and the Monday summary.
2. **On the yes, create exactly that:** the name, the prompt, the cadence,
   the time and the notification as stated, nothing else. **Never set the
   model** (the app's default stays) and change no other setting. The
   notification is the app's own setting ("Notify me when this task
   finishes", on by default): the line states it as the app sets it, and the
   create leaves it there. Then one
   line: "Created **Acme morning check**: Weekdays at 6:52 AM. You'll find it
   under Scheduled tasks, where you can change the time or turn it off." On a
   no, or no answer, create nothing. **The confirmation claims nothing a run
   cannot do:** a scheduled run starts a fresh chat and reads
   Attribution, plus only what the Project backend gives it: the Project's plan doc (the
   default, `scheduled_project_tool` `yes`), or the re-check lines in its own
   prompt where a task carries them.
   Beyond those two, the line never says a run will read, check against or update anything
   the customer holds (a plan file, a page, an attached file; never "a record the briefings
   can check against").
3. **An existing task is never changed silently.** When a task for the same
   check already exists (the tool lists it), name the change before making
   it ("You already have **Acme morning check**, Weekdays at 6:39 AM. I'd
   change its time to 7:56 AM, a few minutes before 8, and leave the rest.") and ask for the yes; never
   a second copy and never an edit without naming it. **Nothing to change:** when the ask matches the existing task, say so and stop,
   with no question: "You already have **Acme morning check**, Weekdays at
   6:52 AM, with this same prompt, so there is nothing to set up. If you want
   a different time, tell me." The same holds for a task under another name
   with the same prompt.
4. **One task per yes.** The weekly briefing is offered after, as a
   statement ("I can set up the weekly briefing the same way; ask me.").
   **The weekly briefing carries the page.** Its prompt ends "and
   build the dashboard": the run builds the dashboard on the settled 30 days
   (`../../basis-selection.md`, The study window) from its own reads, its
   page data passed to the renderer's tools, and hands it over inside its own session
   (the ask-then-write rule in `../../always-on.md`, a scheduled run); the push line names it in the same
   sentence as its one figure, the settled window's revenue with its change
   as the comparison serves it ("Acme weekly briefing: revenue $77,556.25 in
   the settled 30 days, up 33.0% on the 30 before; the dashboard is in this
   run."; where the comparison serves no percent, its served dollar change
   instead, never the brain's own percent in a push line). When the session cannot hand files over, the last line says so
   instead: "Acme weekly briefing: the dashboard was built but could not be
   delivered here; ask for it in a chat and I'll build it from the same
   reads." The morning check's prompt is unchanged: a page every weekday is
   more than a morning glance needs. **The B2B weekly briefing.**
   This create-on-yes path also serves the B2B brain, for the weekly briefing
   only: the B2B briefing's close offers it (`../briefing/references/scheduled-check-offer.md`, step 14), with
   the same prompt, the same show-then-yes and the same list-only check; its
   run's window is the last full quarter (`../../basis-selection.md`), and its
   push line's one figure is that quarter's revenue with its served change.
   The morning check and weekly pacing stay ecommerce only. **An existing weekly task** made before
   this run is offered the change: show, then wait for yes (below). The
   offer shows the task's name, cadence, time and notification setting, its
   prompt now and its prompt after (the skill's own words, "and build the
   dashboard", never a rewording), then one question ("Shall I add the
   dashboard to your Acme weekly briefing?"). On a yes, the next turn
   updates the prompt to exactly the text shown, nothing else in the task
   touched; on a no, or no answer, nothing changes.
5. **A setting changed in a later chat.** When the customer
   changes a setting and the scheduling tool's list shows tasks whose prompt
   names this project, offer in one line, naming the change and the tasks:
   "Shall I update the morning check and the weekly briefing to use 3x?",
   with each prompt shown now and after (show, then wait for yes). On a
   yes, rewrite only each prompt's settings clause (added when the prompt
   had none) and nothing else in the task, then one line naming what changed,
   and for each task "The run reads your plan only if this task was created
   from this Project; its page shows which." (never "both runs
   also read your plan from this Project" after updating only their prompts).
   On a no, or no answer, change nothing. Tasks for another project are never
   touched.

A scheduled run never creates or changes a task (the ask-then-write rule in `../../always-on.md`: a
scheduled run is read-only, its one exception the plan doc's outcome write).

**Show, then wait for yes (the ask-then-write rule in `../../always-on.md`).** Every offer in
steps 1, 3, 4 and 5 shows the change and waits: the task's name, cadence,
time and notification setting, and the exact prompt before and after (for a
new task, the prompt it will hold), each prompt in its full text, never by
reference to another ("the same as above"). The turn that makes an offer calls the
task-listing tool at most; **listing tasks never changes them.** The create
and update tools run only in a turn whose customer message is a yes to the
change the brain showed in its previous turn, and they write exactly what
was shown. A yes to something else (the briefing, a plan file) is not a yes
to a task change. Every task tool call is named in its turn's audit line
("Audit: tasks: listed 2; no change", "Audit: tasks: updated 'Acme weekly
briefing' prompt on your yes"; `../../output-formatting.md`, Scheduled-task
calls). Golden: `scheduled-task.offer-and-yes.md`.

**No scheduling tool (Claude Code, Cowork, a chat without it): the steps.**
Say plainly that the brain can't create the task from here and never sends
email; the Claude app's **Scheduled tasks** run a prompt on a schedule, in a
fresh chat with your plugins and connectors. Then give, in this order:

1. **The prompts, exactly, with the confirmed account named in every one**,
   so a run with nothing saved still knows which account it is for
   (the first-contact gate in `../../always-on.md`, a scheduled run), each with a suggested **Name** (the
   account's name, then the task):

   - "<account> morning check":
     > For <account> (project <id>): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
   - "<account> weekly briefing":
     > For <account> (project <id>): weekly briefing: what changed, what is due, and what to do next, and build the dashboard.
   - When they asked for the Monday summary, its short form too ("<account>
     Monday summary"):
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
4. **Nothing else to change, said as reassurance, not as steps.** The
   **Advanced settings** can stay as they are (Require this computer off,
   Repository None). **The Project:** create the task from a
   chat inside the account's Project; its Project is fixed at creation and
   shown on the task's page, and there is no Project field to change later
   (`../../settings.md`, section 4). Your account's connectors, **Attribution
   MCP** among them, are already on for the task. "Notify me when this task
   finishes" is on, so you get a one-line summary on your phone when each run
   ends. The app runs a scheduled task without pausing for approval, and
   that is fine as it is: on a scheduled run the brain writes nothing but the
   outcome of a re-check that settled, into the plan in the task's Project, and only when the run has the Projects tool.
5. **What a run does when the account doesn't match:** if the connection
   reads a different account than the one named in the prompt, the run stops
   in one line and reads nothing.

The plugin must be added and Attribution connected on the account that runs
the task. With settings in force, each prompt carries the settings clause
(the create-on-yes path above); without a scheduling tool, a changed setting
gets the new prompt text and the app's steps to edit each task (Scheduled
tasks, the task, its instructions box).
