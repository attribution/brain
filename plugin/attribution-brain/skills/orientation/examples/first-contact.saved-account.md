<!-- Pinned reference (the first-contact gate, the saved account): first contact on the SYNTHETIC account Acme (project 1234). Case 1: the folder's setup file holds project_id 1234 and the live connection reads 1234: the identity line is a statement and the study starts with no yes. Case 2: the setup file holds 1234 but the connection reads 5678: the question and the stop, the connection line saying plainly that the connected account isn't the saved one and the question last. Case 3: no saved id: the question and the stop. Case 4: when the briefing is the session's first visible output, the saved-account line is its first line, the one allowed exception above the label. Case 1 says the statement first; the working note follows the help line on its own line. Case 5: the backstop when the opening line is missed: the plan-on-file line and the briefing label each name the account, and the label adds that it is the saved one. Companion to first-contact.question-led.md. Claude Code renders the identity question's semicolon as a full stop in some runs; the Code check accepts either (step 6 plan, answer 8), and this golden keeps the rule's semicolon. -->
## Case 1 - saved account matches

**First message (sent):** hi

**The reply (no yes needed):**

Connected to **Acme (project 1234)**, the account saved in your setup, signed in as maria@acme.example.

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Studying your last few settled weeks across paid, organic, referral and AI-assistant channels, plus your tracking health. This usually takes 10 to 15 minutes on a first run, longer on a large account; I'll post the briefing when it's ready.

## Case 2 - saved account does not match

**First message (sent):** hi

**The reply (the stop):**

Connected to **Globex (project 5678)**, signed in as maria@acme.example. That isn't the account saved in your setup (Acme, project 1234).

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Is **Globex (project 5678)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

## Case 3 - nothing saved yet

**First message (sent):** hi

**The reply (the stop):**

Connected to **Acme (project 1234)**, signed in as maria@acme.example.

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

## Case 4 - saved account matches, the briefing is the first visible output

**First message (sent):** hi

**The reply (the statement is the one line above the label):**

Connected to **Acme (project 1234)**, the account saved in your setup.

> **Analysis:** your marketing briefing

## Case 5 - saved account matches, the opening line missed: the label carries it

**First message (sent):** hi

**The reply (the backstop):**

> **Your plan on file for Acme (project 1234)** (saved 2026-10-08): no tests running yet.

> **Analysis: your marketing briefing for Acme (project 1234), the account saved in your setup** (built from: your saved plan)
