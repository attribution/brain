<!-- Pinned reference: scheduled runs, on the SYNTHETIC account Acme (project 1234). Part 1: the how-to, the steps fallback (a chat without the app's scheduling tool, or Claude Code or Cowork; where the tool is present the brain creates the task on a yes, scheduled-task.create-on-yes.md), on a request to set it up; the brain says it can't create the task from here and never emails, gives the two prompts exactly with the confirmed account named in them and a suggested Name for each, the cadence (Weekdays for the morning check, Weekly for the briefing), the app's own steps (Scheduled tasks, New task, Set up manually; Name; the instructions box; Trigger, Schedule, the frequency, the time; Create), and the reassurance that nothing else needs changing: the connectors (Attribution MCP among them) are already on, the app notifies on finish, and it runs without pausing for approval, which is fine because a scheduled run never writes. Part 2: a morning-check run in a fresh chat with nothing saved: the id in the prompt is the binding, the live id matches, so the identity line is a statement and the run proceeds; read-only, no file, no save offer, one next step and no question, then the one sentence written to be the app's one-line summary. Part 3: the mismatch stop: one line, nothing read. Part 4: the last lines of a weekly-briefing run: its next step, then the summary sentence. The summary sentence carries exactly one figure (a flip's two amounts, or with no flip the week's profit change), under 200 characters; the push is that same sentence, with no "Message:" label; both scheduled forms read the last complete Monday to Sunday week and say so in the audit line, which also names the calculator found and why; "What is running" leaves out summary channels in the briefing's words. Part 5: the no-flip case. -->
## Part 1 - the how-to (the steps fallback)

**Customer:** How do I set up a morning check?

**Brain:**

I can't create the task from here, and I never send email, but the Claude app can run me on a schedule: its **Scheduled tasks** run a prompt in a fresh chat, with your plugins and connectors.

The prompts, exactly (your account is named in them, so each run knows which account it's for), each with a name for the task:

- **Acme morning check**
  > For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
- **Acme weekly briefing**
  > For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next, and build the dashboard.

We recommend the morning check every weekday, and the weekly briefing once a week (Monday morning works for most).

To set one up:

1. Open **Scheduled tasks**, choose **New task**, then **Set up manually**. (Choosing **Create with Claude** and pasting the same prompt there works too.)
2. Type the **Name**: "Acme morning check".
3. Paste the prompt into the instructions box ("Give instructions for how you want this task to go"). Leave **Auto** and **Default** as they are.
4. Under **Trigger**, choose **Schedule**, then **Weekdays** (**Weekly** for the briefing), then the time.
5. Click **Create**.

Nothing else needs changing. The **Advanced settings** can stay as they are, your connectors (Attribution MCP among them) are already on for the task, and "Notify me when this task finishes" is on, so you get a one-line summary on your phone when each run ends. The app runs a scheduled task without pausing for approval, and that's fine as it is: I never write or save anything on a scheduled run.

If Attribution is ever connected as a different account than the one in the prompt, the run stops in one line and reads nothing.

Next: set up the morning check now, and it runs tomorrow morning.

## Part 2 - a morning-check run (nothing saved; the live id matches)

**First message (the scheduled task's prompt):** For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

**The run:**

Connected to **Acme (project 1234)**, the account named in this scheduled task.

Checking last week against the week before - then a short morning check.

> **Analysis: weekly pacing review (morning check)**
>
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

- **[R1] Oct 12 to 18 against Oct 5 to 11, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-AM-R1?comparison_report_id=EXAMPLEAMR1)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-10-12→10-18 vs B 2026-10-05→10-11 (the brain's calculation: the last complete Monday to Sunday week) · why: the morning check · surface: chat · calculations: perl (scheduled run: python3 not found, perl found; perl, the first that answered)`

**What is running:** No plan is kept between chats yet, so this lists what spent last week: Google Ads, Meta, Microsoft Advertising and TikTok [R1]. "Paid Traffic" looks like a summary channel that re-counts others, so I have not counted it as running.

**What is due:** no plan on file.

**Anything that needs me:** TikTok turned from a profit to a loss, $51.12 to -$826.01, against the week before [R1].

**Last complete week against the week before:**

- **Revenue** for Oct 12 to 18 was $96,410.00: $4,120.00 more than the week before [R1].
- **Spend** for Oct 12 to 18 was $22,300.00: $900.00 more than the week before [R1].
- **Profit after media spend** for Oct 12 to 18 was $74,110.00: $3,220.00 more than the week before [R1].

Next: open a chat and ask me why TikTok turned to a loss last week.

Acme morning check: TikTok turned from a profit to a loss, $51.12 to -$826.01, in Oct 12 to 18 against the week before.

**The push (the notification tool's message, exactly):**

> Acme morning check: TikTok turned from a profit to a loss, $51.12 to -$826.01, in Oct 12 to 18 against the week before.

## Part 3 - the mismatch stop

**First message (the scheduled task's prompt):** For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

**The run (the whole reply):**

This scheduled check is for **Acme (project 1234)**, but the connection reads **Globex (project 5678)**, so I stopped without reading anything. Reconnect Attribution as the right account, or update the task's prompt.

## Part 4 - the last lines of a weekly-briefing run

**First message (the scheduled task's prompt):** For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next.

**The run (its week-against-week read, then its last lines; the rest of the one-beat update briefing between them):**

- **[R1] Oct 12 to 18 against Oct 5 to 11, 2026**
  [Open this read in Attribution](https://app.attributionapp.com/reports/EXAMPLE-WB-R1?comparison_report_id=EXAMPLEWBR1)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-10-12→10-18 vs B 2026-10-05→10-11 (the brain's calculation: the last complete Monday to Sunday week) · why: the week against the week before · surface: chat`

`Audit: Calculations: python3 (scheduled run: python3 found, perl found; python3, first in the chat order).`

Next: open a chat this week and ask me why TikTok turned to a loss in Oct 12 to 18.

Acme weekly briefing: TikTok turned from a profit to a loss, $51.12 to -$826.01, in Oct 12 to 18 against the week before.

## Part 5 - a morning check with no flip

**First message (the scheduled task's prompt):** For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

**The run (its last lines; the four sections above them, "Anything that needs me" reading "nothing needs you today"):**

Next: open a chat this week and ask me which lines drove the profit gain in Oct 12 to 18.

Acme morning check: no line turned between profit and loss, and profit for Oct 12 to 18 was $3,220.00 more than the week before.

**The push (the notification tool's message, exactly):**

> Acme morning check: no line turned between profit and loss, and profit for Oct 12 to 18 was $3,220.00 more than the week before.
