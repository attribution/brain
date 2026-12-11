<!-- Pinned reference (the ask-then-write rule's scheduled-task clause): on the SYNTHETIC account Acme (project 1234), in a Claude chat that carries the app's scheduling tool, the account confirmed earlier in the chat. Part 1: on "set it up", one line with the task's name, cadence, time and notification setting, the exact prompt beneath it, then the one question; nothing is created before the yes; on the yes, exactly that task is created (the model left at the app's default) and the reply says where it is. Part 2: a task for the same check already exists; the brain names it and the change before touching it, and makes no second copy. Part 3: a no creates nothing. Part 4: the brain lists the existing tasks first; the same task already exists with the same prompt, so there is nothing to do and no second task. Part 5: the weekly briefing, with the existing morning check named as unchanged; the confirmation names where the task is and the first run the app shows, and claims nothing a run cannot do (no plan file, no page, nothing the customer holds). Every turn that calls the scheduling tool, or answers a task offer, carries its "Audit: tasks:" line. The steps fallback (no scheduling tool) is scheduled-run.md, Part 1. The jitter rule: a task is never set on :00 or :30; with no time named, a few minutes before 7, a different minute for each task (the morning check 6:52 AM, the weekly briefing 6:47 AM); a time named on the hour takes a few minutes before it (7:56 AM for "8"), said in the line. -->
## Part 1 - create it on a yes

**Customer:** Set up the morning check.

**Brain:**

I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

`Audit: tasks: listed 0; no change`

Shall I create it?

**Customer:** Yes.

**Brain:**

Created **Acme morning check**: Weekdays at 6:52 AM. You'll find it under Scheduled tasks, where you can change the time or turn it off.

`Audit: tasks: created 'Acme morning check' on your yes`

I can set up the weekly briefing the same way; ask me.

## Part 2 - a task that already exists

**Customer:** Set up the morning check for 8.

**Brain:**

You already have **Acme morning check**, Weekdays at 6:52 AM. I'd change its time to 7:56 AM, a few minutes before 8 so it doesn't start with every other task on the hour (say if you want 8:00 exactly), and leave the rest as it is, including the prompt and the push notification.

`Audit: tasks: listed 1; no change`

Shall I change it?

## Part 3 - a no

**Customer:** Set up the morning check.

**Brain:**

I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

`Audit: tasks: listed 0; no change`

Shall I create it?

**Customer:** Not now.

**Brain:**

Nothing created. Ask me any time and I'll set it up.

`Audit: tasks: no call; nothing changed on your no`

## Part 4 - the same task already exists

**Customer:** Set up the morning check.

**Brain:**

You already have **Acme morning check**, Weekdays at 6:52 AM, with this same prompt, so there is nothing to set up. If you want a different time, tell me.

`Audit: tasks: listed 1; no change`

## Part 5 - the weekly briefing, the morning check unchanged

**Customer:** Set up the weekly briefing.

**Brain:**

I'll create **Acme weekly briefing** in your Scheduled tasks: Weekly on Mondays at 6:47 AM, with a push notification when each run finishes, using this prompt (your morning check stays as it is):

> For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next, and build the dashboard.

`Audit: tasks: listed 1; no change`

Shall I create it?

**Customer:** Yes.

**Brain:**

Created **Acme weekly briefing**: Weekly on Mondays at 6:47 AM; Scheduled tasks shows its first run as Monday, Oct 26. You'll find it there, where you can change the time or turn it off.

`Audit: tasks: created 'Acme weekly briefing' on your yes`
