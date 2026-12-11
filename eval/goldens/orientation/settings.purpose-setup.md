<!-- Pinned reference (../../settings.md, The judging measure is a setup): on the SYNTHETIC store Acme (project 1234), a Claude chat inside a Project with the Projects tool. Part 1: the customer names only an event; the brain finds the two setups whose conversion event is that event and asks which, naming each by what it counts and its filter. Part 2: the answer is stored as the setup and read back. Part 3: a line whose event no setup carries: the bare event is stored with its caveat in the setting, and the read-back line suggests the admin create a filtered setup. Part 4: the task clause carries the setup. Figures and ids are synthetic. -->
## Part 1 - the customer names only an event

**Customer:** Acme Corporate PMax runs for leads. Judge it on form submissions.

**Brain:**

Two of your Attribution setups count form submissions: corporate gift forms, forms on the corporate gifts page (Attribution setup 9001), and every form on the site, newsletter sign-ups included (Attribution setup 9003). Which one should judge Acme Corporate PMax?

`Audit: list_project_views: "Acme Corporate Form" (9001), Form Submitted, filter page title contains "Corporate Gifts"; "All Forms" (9003), Form Submitted, no filter. Settings: nothing changed yet.`

## Part 2 - the answer, stored as the setup

**Customer:** 9001.

**Brain:**

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- settling horizon: 7 days (generic)
- goal: blended (generic)
- paid return target: 2.5x (generic)
- line targets: none (generic)
- verdict minimum spend: $25 (generic)
- review line: a $100 loss (generic)
- cut-candidate line: a $500 loss (generic)
- tracking alert line: 25% (generic)
- summary channels: none declared (generic)
- order-type lines: none (generic)
- leads or awareness lines: Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page) (yours)
- step cap: 25% (generic)
- test window: the length of the read that fired the test, 14 days when that read is longer than 30 days (generic)
- AI assistant names: ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic (generic)

Every read that judges Acme Corporate PMax now counts corporate gift forms on that setup, not every form on the site.

I can save these settings to this Project, so every chat here starts with them. I'll write exactly the block above and nothing else; say yes to save.

`Audit: Settings: said in this chat; yours: leads or awareness lines Acme Corporate PMax judged on "Acme Corporate Form" (9001) (yours).`

## Part 3 - no setup carries the event

**Customer:** Meta - Awareness runs for awareness too. Judge it on Newsletter Signup.

**Brain:**

Your settings for Acme (project 1234):
- revenue setting: Net Revenue (set in Attribution)
- settling horizon: 7 days (generic)
- goal: blended (generic)
- paid return target: 2.5x (generic)
- line targets: none (generic)
- verdict minimum spend: $25 (generic)
- review line: a $100 loss (generic)
- cut-candidate line: a $500 loss (generic)
- tracking alert line: 25% (generic)
- summary channels: none declared (generic)
- order-type lines: none (generic)
- leads or awareness lines: Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page), Meta - Awareness (judge on every Newsletter Signup on the site; no Attribution setup counts only these sign-ups yet) (yours)
- step cap: 25% (generic)
- test window: the length of the read that fired the test, 14 days when that read is longer than 30 days (generic)
- AI assistant names: ChatGPT, GPT, OpenAI, Perplexity, Gemini, Bard, Copilot, Claude, Anthropic (generic)

Meta - Awareness is judged on every Newsletter Signup on the site, because none of your Attribution setups counts only the sign-ups it brings. Your Attribution admin can create a setup that counts only these sign-ups; when one exists, I'll offer to switch to it.

I can save these settings to this Project, so every chat here starts with them. I'll write exactly the block above and nothing else; say yes to save.

`Audit: list_project_views: no view's conversion event is Newsletter Signup; stored as the bare event with its caveat. Settings: said in this chat; yours: leads or awareness lines (yours).`

## Part 4 - the task clause carries the setup

> For Acme (project 1234); settings: leads lines: Acme Corporate PMax (judge on corporate gift forms, Attribution setup 9001, forms on the corporate gifts page), Meta - Awareness (judge on every Newsletter Signup on the site; no Attribution setup counts only these sign-ups yet). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.
