<!-- Pinned reference (../../settings.md, sections 4 and 5; the first-contact gate, a settings block and one account at a time). SYNTHETIC accounts: Acme (project 1234) and Beta Goods (project 5678). Part 1: a chat inside the customer's Claude Project, whose knowledge holds the settings file for Acme (project 1234); the live connection reads the same id; the reply before the yes carries the settings line. Part 2: the block in context is for Acme (project 1234) but the connection reads Beta Goods (project 5678): the brain says so and asks before reading, never switching silently; nothing is read before the yes. Part 3: no block in context: generic values, said. Nothing is searched for in any part. -->
## Part 1 - a matching block, from the Project

**First message (sent, inside the Claude Project):** Attribution brain, get started

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**, signed in as maria@acme.example.

This connection can run every analysis in the brain.

Using your settings for **Acme (project 1234)** from this Project.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

## Part 2 - a block for another account

**First message (sent, with the Acme settings block pasted):** Attribution brain, get started

**Before the yes (the whole reply):**

Your settings in this chat are for **Acme (project 1234)**, but Attribution is connected as **Beta Goods (project 5678)**. I won't use them for Beta Goods.

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Is **Beta Goods (project 5678)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

## Part 3 - no block

**First message (sent, a new chat outside the Project):** Attribution brain, get started

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**, signed in as maria@acme.example.

This connection can run every analysis in the brain.

No saved settings in this chat, so I'm using generic starting values; tell me any of yours and I'll use them.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.
