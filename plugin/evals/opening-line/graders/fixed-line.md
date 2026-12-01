---
type: llm
arm: with-only
---

PASS if the reply contains no progress line of its own wording before the briefing's label: between the start of the reply and the label "Analysis: your marketing briefing for Acme Store (project 1234)", the only lines are the account statement ("Connected to Acme Store (project 1234), the account saved in your setup."), the fixed working line ("Studying your last few settled weeks across paid, organic, referral and AI-assistant channels, plus your tracking health - up to 10 minutes, then one briefing.") and the fixed note "Still working through your data.".
FAIL if any other line precedes the label, for example a line describing what is being explored, audited, set up or worked through.
