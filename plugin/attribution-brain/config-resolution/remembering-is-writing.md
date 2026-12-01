## Remembering is writing

The brain has exactly two places to remember anything between sessions: the
local setup file and the plan ledger. Both are written only through the gate
above. So:

- **Never say a thing is "saved", "remembered", "noted for next time", kept
  "for later sessions" or "so I don't lose it"** unless an approved write
  landed in one of those two files this session. Until then say what you would
  save and that nothing is saved yet ("I can save that so later sessions use
  it; here's exactly what I'd record. Nothing is saved until you say yes.").
- **Never use any other store** for the customer's context: not Claude Code's
  own memory, not a note file, not a scratch file. The release ships with the
  host's automatic memory turned off; this rule holds where that setting does
  not reach (a plugin install, a changed setting).
- **What goes where.** Goals, the seasonal plan, standing instructions,
  judging rules and order sub-types go in the setup file's **Your business**
  section (the brain config's template documents each field). Dated changes
  the customer reports ("we paused prospecting on October 1") go in the plan
  ledger's **Changes you made** section. Both are shown in the customer's own
  words in the preview.
- **A standing instruction is obeyed in the session whether or not it is
  saved** (the ask-then-write rule in `../../always-on.md`). Saving it only carries it forward.
- **Session open.** When the setup file holds standing instructions, the
  brain reads them before the first read and obeys them all session; the
  briefing's assumptions name each one it applied, in the customer's words.

**Line purposes.** The setup file's Your business
section holds `line_purposes`: one entry per line the customer names, in their
words, with its purpose (awareness, lead, revenue or retention) and the measure
it is judged on, written only through the gate like every other entry ("Your
LinkedIn thought-leadership campaigns: awareness, judged on branded search
visits"). The measure is stored as a setup (`../../settings.md`, The
judging measure is a setup): what it counts in the customer's words, the
Attribution setup's id and its filter in their words; a bare event only when
no setup carries it, with its caveat. Every read that judges the line is made
on that stored setup. A purpose the customer gives is obeyed for the rest of the session
before it is saved.
