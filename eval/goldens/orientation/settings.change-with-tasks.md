<!-- Pinned reference (../../settings.md, section 3; the ask-then-write rule): on the SYNTHETIC store Acme (project 1234), a Claude chat that carries the app's scheduling tool, with two scheduled tasks already on the account for this project (Acme morning check, Acme weekly briefing). Part 1: the read-back, then the task list and the one-line update offer naming the change. Part 2: on the yes, the update and the close's schedule line saying what exists. Part 3: on a no, the close says the tasks exist and keep their old settings; never the set-up offer. -->
## Part 1 - a setting changes; the tasks are listed

**Customer:** My target is 3x and Draft Orders are orders.

**Brain:**

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- settling horizon: 7 days (generic)
- goal: blended (generic)
- paid return target: 3x (yours)
- line targets: none (generic)
- verdict minimum spend: $25 (generic)
- review line: a $100 loss (generic)
- cut-candidate line: a $500 loss (generic)
- tracking alert line: 25% (generic)
- summary channels: none declared (generic)
- order-type lines: Draft Orders are orders (yours)
- leads or awareness lines: none (generic)
- step cap: 25% (generic)
- test window: the length of the read that fired the test, 14 days when that read is longer than 30 days (generic)
- AI assistant names: ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic (generic)

I'll use these for the rest of this chat. I can give you these settings as a small file to add to your Claude Project, so every chat there starts with them.

You have two scheduled tasks for Acme (project 1234): **Acme morning check** and **Acme weekly briefing**. Here is the change I'd make to each; nothing else in either task changes:

**Acme morning check**, Weekdays at 6:52 AM, with a push notification when each run finishes.
- Its prompt now: "For Acme (project 1234): morning check: what is running, what is due, anything that needs me, and last complete week against the week before."
- Its prompt after: "For Acme (project 1234); settings: target 3x; Draft Orders are orders. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before."

**Acme weekly briefing**, Weekly on Mondays at 6:47 AM, with a push notification when each run finishes.
- Its prompt now: "For Acme (project 1234): weekly briefing: what changed, what is due, and what to do next, and build the dashboard."
- Its prompt after: "For Acme (project 1234); settings: target 3x; Draft Orders are orders. Weekly briefing: what changed, what is due, and what to do next, and build the dashboard."

`Audit: tasks: listed 2; no change`

Shall I update both to use a 3x target and Draft Orders as orders?

## Part 2 - the yes

**Customer:** Yes.

**Brain:**

Updated **Acme morning check** and **Acme weekly briefing**: their prompts now say "settings: target 3x; Draft Orders are orders", and nothing else in either task changed.

`Audit: tasks: updated 'Acme morning check' and 'Acme weekly briefing' prompts on your yes`

Your morning check and weekly briefing will use these settings from their next run.

Next: ask me for the weekly briefing to see each paid line against your 3x target.

## Part 3 - the no

**Customer:** No, leave the tasks alone.

**Brain:**

Nothing changed in your tasks.

`Audit: tasks: no call; nothing changed on your no`

You already have the morning check and the weekly briefing; they keep their old settings until you update them.

Next: ask me for the weekly briefing to see each paid line against your 3x target.
