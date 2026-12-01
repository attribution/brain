## Default-reliance disclosure (canonical, ties to the loud-defaults rule)

When a skill uses a `brain-config.md` value that still carries the
"Generic DTC default" marker (per the loud-defaults rule principle: *any field
that shapes a recommendation, verdict, escalation, or interpretation of
money*), the skill says so in its output. Not:

> ROAS is below threshold.

But:

> ROAS is below the **default 3.0x scale threshold (which you haven't
> customized)**.

The reference is to the principle, not an enumerated list of fields — any
field that meets the principle inherits the disclosure obligation. Each
reliance is disclosed **once per session**, at first use (the briefing's
assumptions section is its home: "a generic starting value, not one learned
from your data"), then assumed; a later output that leans on a default not yet
disclosed this session discloses it there. The
eval suite asserts on this rule.
