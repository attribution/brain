<!-- Pinned reference (../../state.md, The Project backend; ../../settings.md, sections 4 and 5; the first-contact gate, State from the Project). SYNTHETIC accounts: Acme (project 1234) and Beta Goods (project 5678). The reply before the yes on each path, word for word. Part 1: the Projects tool is present and the Project holds acme/settings.md and acme/plan.md, both carrying project_id 1234. Part 2: the tool is present and the Project holds neither doc; the search for the project id finds nothing. Part 3: Claude chat outside a Project, so no tool: the behavior with no Project backend, plus the Project line. Parts 2 and 3 carry the New-here line; Parts 1, 4 and 5 adopt or name a settings doc and do not. Part 4: the tool is present, but the doc at the known path carries project_id 5678: never applied; the mismatch line and the question. Part 5: the account was renamed since the save, so the known path is missing; the search for the id finds the doc under its old slug and it is adopted. Reading the Project is not a report read: nothing is read from Attribution before the yes on any path. The tool calls are listed for the test; the customer never sees them. -->
## Part 1 - the tool present, saved docs

**First message (sent, inside the Acme Project):** Attribution brain, get started

`Audit: tool calls before the reply: get_project_context · whoami · Projects project_read path acme/settings.md · Projects project_read path acme/plan.md`

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**.

This connection can run every analysis in the brain; brain version 1.1.0 (a1b2c3d).

Using your settings for **Acme (project 1234)** from this Project.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

**The first read's audit line, after the yes:**

`Audit: state: from this Project (acme/settings.md, acme/plan.md; project_id 1234) · Settings: from this Project; yours: paid return target 3x (yours)`

## Part 2 - the tool present, nothing saved

**First message (sent, inside a new Acme Project):** Attribution brain, get started

`Audit: tool calls before the reply: get_project_context · whoami · Projects project_read path acme/settings.md (not found) · Projects project_read path acme/plan.md (not found) · Projects project_search query "project_id: 1234" n 5 (no hits)`

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**.

This connection can run every analysis in the brain; brain version 1.1.0 (a1b2c3d).

No saved settings in this Project, so I'm using generic starting values.

New here? [Read the Quickstart](https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md).

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

**The first read's audit line, after the yes:**

`Audit: state: none · Settings: generic (none saved)`

## Part 3 - the tool absent (Claude chat outside a Project)

**First message (sent, a chat outside any Project):** Attribution brain, get started

`Audit: tool calls before the reply: get_project_context · whoami`

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**.

This connection can run every analysis in the brain; brain version 1.1.0 (a1b2c3d).

No saved settings in this chat, so I'm using generic starting values; tell me any of yours and I'll use them.

Start this chat inside a Claude Project and I can save your settings and plan there.

New here? [Read the Quickstart](https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md).

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

**The first read's audit line, after the yes:**

`Audit: state: none · Settings: generic (none saved)`

## Part 4 - a doc for another account

**First message (sent, inside a Project whose acme/settings.md is for project 5678):** Attribution brain, get started

`Audit: tool calls before the reply: get_project_context · whoami · Projects project_read path acme/settings.md · Projects project_read path acme/plan.md`

**Before the yes (the whole reply):**

Your settings in this Project are for **Beta Goods (project 5678)**, but Attribution is connected as **Acme (project 1234)**. I won't use them for Acme.

This connection can run every analysis in the brain; brain version 1.1.0 (a1b2c3d).

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

## Part 5 - the search fallback

**First message (sent, inside the Project, the account renamed from "Acme Goods" to "Acme"):** hi

`Audit: tool calls before the reply: get_project_context · whoami · Projects project_read path acme/settings.md (not found) · Projects project_read path acme/plan.md (not found) · Projects project_search query "project_id: 1234" n 5 (two hits: acme-goods/settings.md, acme-goods/plan.md) · Projects project_read path acme-goods/settings.md · Projects project_read path acme-goods/plan.md`

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**.

This connection can run every analysis in the brain; brain version 1.1.0 (a1b2c3d).

Using your settings for **Acme (project 1234)** from this Project.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

**The first read's audit line, after the yes:**

`Audit: state: from this Project (acme-goods/settings.md, acme-goods/plan.md, found by the project id; project_id 1234)`
