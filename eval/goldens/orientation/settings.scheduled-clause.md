<!-- Pinned reference (../../settings.md, section 3; the first-contact gate and the ask-then-write rule): on the SYNTHETIC store Acme (project 1234), a Claude chat that carries the app's scheduling tool; the customer set a 3x target, Draft Orders as orders and one leads line earlier in the chat. Part 1: the create-on-yes proposal's prompt carries the settings clause after the binding, only the items set, no generic value. Part 2: the scheduled run reads its clause as the settings in force; its audit line says "settings: from the task prompt". Part 3: in a later chat a setting changes; the brain lists the tasks, names the change and the tasks in one line, and on the yes rewrites only each prompt's clause. -->
## Part 1 - the prompt with a settings clause

**Customer:** Set up the morning check.

**Brain:**

I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234); settings: target 3x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

`Audit: tasks: listed 0; no change`

Shall I create it?

## Part 2 - the run's audit line

**First message (the scheduled task's prompt):** For Acme (project 1234); settings: target 3x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

**The run:**

Connected to **Acme (project 1234)**, the account named in this scheduled task.

Checking last week against the week before - then a short morning check.

> **Analysis: weekly pacing review (morning check)**
>
> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

- **[R1] Oct 12 to 18 against Oct 5 to 11, 2026**
  [Open this read in Attribution](https://dashboard.attributionapp.com/reports/poll/example-0211)
  `Audit: get_dashboard_comparison · "Net Revenue" (5678) · backward · lookback 30d · linear · Order Paid · A 2026-10-12→10-18 vs B 2026-10-05→10-11 (the brain's calculation: the last complete Monday to Sunday week) · why: the morning check · surface: scheduled run (cloud) · calculations: python3 (scheduled run: python3 found, perl found; python3, first in the cloud order) · settings: from the task prompt (paid return target 3x (yours); order-type lines Draft Orders (yours); leads lines Acme Corporate PMax - SA, judged on form submissions (yours); every other item generic)`

**What is running:** No plan is kept between chats yet, so this lists what spent last week: Google Ads, Meta and Microsoft Advertising [R1]. Acme Corporate PMax - SA runs for leads, so I judge it on form submissions, as your task says.

**What is due:** no plan on file.

**Anything that needs me:** nothing needs you today; no line turned between profit and loss [R1].

**Last complete week against the week before:**

- **Revenue** for Oct 12 to 18 was $96,410.00: $4,120.00 more than the week before [R1].
- **Spend** for Oct 12 to 18 was $22,300.00: $900.00 more than the week before [R1].
- **Profit after media spend** for Oct 12 to 18 was $74,110.00: $3,220.00 more than the week before [R1].

Next: open a chat and ask me for the weekly briefing to see each paid line against your 3x target.

Acme morning check: no line turned between profit and loss, and profit for Oct 12 to 18 was $3,220.00 more than the week before.

## Part 3 - a setting changes in a later chat

**Customer:** My target is 2.8x.

**Brain:**

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- settling horizon: 7 days (generic)
- goal: blended (generic)
- paid return target: 2.8x (yours)
- line targets: none (generic)
- verdict minimum spend: $25 (generic)
- review line: a $100 loss (generic)
- cut-candidate line: a $500 loss (generic)
- tracking alert line: 25% (generic)
- summary channels: none declared (generic)
- order-type lines: Draft Orders are orders (yours)
- leads or awareness lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page) (yours)
- step cap: 25% (generic)
- test window: the length of the read that fired the test, 14 days when that read is longer than 30 days (generic)
- AI assistant names: ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic (generic)

Here is the change I'd make to your two scheduled tasks; nothing else in either changes:

**Acme morning check**, Weekdays at 6:52 AM, with a push notification when each run finishes.
- Its prompt now: "For Acme (project 1234); settings: target 3x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before."
- Its prompt after: "For Acme (project 1234); settings: target 2.8x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before."

**Acme weekly briefing**, Weekly on Mondays at 6:47 AM, with a push notification when each run finishes.
- Its prompt now: "For Acme (project 1234); settings: target 3x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Weekly briefing: what changed, what is due, and what to do next, and build the dashboard."
- Its prompt after: "For Acme (project 1234); settings: target 2.8x; Draft Orders are orders; leads lines: Acme Corporate PMax - SA (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page). Weekly briefing: what changed, what is due, and what to do next, and build the dashboard."

`Audit: tasks: listed 2; no change`

Shall I update the morning check and the weekly briefing to use 2.8x?

**Customer:** Yes.

**Brain:**

Updated **Acme morning check** and **Acme weekly briefing**: their prompts now say target 2.8x, and nothing else in either task changed.

`Audit: tasks: updated 'Acme morning check' and 'Acme weekly briefing' prompts on your yes`
