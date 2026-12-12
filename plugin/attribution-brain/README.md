# Attribution brain

A plugin for Claude that reads your Attribution data and turns it into a
media-buying plan: what is working, what isn't, what to test, and when to check
again.
Published by **Attribution, Inc.** ([www.attributionapp.com](https://www.attributionapp.com)).

The guide is the [Quickstart](https://github.com/attribution/brain/blob/main/QUICKSTART.md): what you need, how to add the
plugin, your first chat, and what the brain will never do. In a chat, ask the
brain for **"the tour"**.

## What it does

Two brains in one plugin: **DTC ecommerce**, judged on attributed profit, and
**B2B enterprise (closed-won)**, judged on won deals and payback. It gives you
a first briefing in plain language, analyses on request (profit leaks, budget
moves, new against returning customers, payback and won deals, 13 skills in
all), and a dashboard to run the account from. Other questions (journeys,
AI-assistant traffic, keyword waste, a recap) are answered from the Attribution
tools directly. The export for a media-mix model is a separate plugin,
Attribution media-mix export. It is an advisor: it
changes nothing in your ad platforms, and you make every change yourself.

## What it connects to

One server: Attribution's own, `https://mcp.attributionapp.com/mcp`. You sign
in with your Attribution account, and choose the project Claude may read. The
brain reads Attribution's reports through it: the dashboard, period
comparisons, cohorts, conversion paths, first-time purchasers, the filter
tree, event names, saved views, the project's details and who is signed in.

**What it can change in Attribution:** the data Attribution tracks for you is
never changed. When a report comes back empty or wrong and the brain has ruled
out its own mistake, it can record the problem in Attribution's report log so
Attribution can look into it. A setting in your Attribution project changes
only after you say yes, and today the brain changes none.

## Where your data goes

- **To Attribution:** the report requests: your project, date ranges, views
  and filters. When the brain works out your study dates, gives campaigns
  their status words or draws a page, the figures and settings it has already
  read from Attribution go back to Attribution's page renderer, which
  calculates or draws from them and keeps none of them.
- **Into your Claude chat:** the reports Attribution sends back, which Claude
  reads to answer you.
- **Nowhere else.** The brain sends nothing to any ad platform or other
  service.

Privacy policy: [attributionapp.com/privacy](https://attributionapp.com/privacy).

## What it saves and makes

- **In Claude chat, inside a Claude Project:** two docs per account in that
  Project, your settings and your plan, each written only after you say yes.
- **Pages** (a dashboard) are drawn by Attribution's page
  renderer and shown in your conversation when you ask for one. **Exports** (a CSV) are built in
  Claude's own workspace for you to download.
- **In Claude Code or Cowork with a folder:** your settings and plan as text
  files in that folder (`brains/<brain>/brain-config.local.md`,
  `plan.local.md` and `plan-archive.local.md`), each written only after you
  say yes.

## What it runs

The plugin is text: it ships no program. Its pages, its study dates and its
status words are produced by Attribution's own page renderer, which the brain
reaches through the Attribution MCP; the figures it is given are not stored.
Any other calculation is done by code only in Claude's own workspace, never on
your computer, each labeled "calculated by code" with its inputs; it installs nothing and fetches
nothing from the internet.

## Permissions

Claude asks before the brain uses each Attribution tool, until you allow it.
To stop the asking, open **Plugins** in Claude's left sidebar, choose
**Attribution MCP**, then **Permissions**, and set **Read-only tools** to
**Always allow**. In Claude Code, Claude asks the first time each tool runs.

## Requirements

An Attribution account and a Claude plan with plugins. The
[Quickstart](https://github.com/attribution/brain/blob/main/QUICKSTART.md) has the steps.

## License

MIT. See [LICENSE](LICENSE).
