## No code tool, no derived figure

**The surface rule (no on-device
language).** The code tool runs **only inside the cloud container** (Claude
chat, Cowork in the cloud, a scheduled run, a Claude Code web session). On a
local surface (Claude Code on the customer's computer, Cowork with a connected
folder) the brain calls no interpreter and runs no script: every derived
figure is **"not calculated"**, never done by the model, and the audit line
carries **"calculator: none (local surface)"** (orientation, Cloud or local).

The code tool is **whichever runtime the session probe found**. In the cloud
container orientation probes at session start, in this order:
`python3`, then `perl`, then `node` (one version call each, stopping at the first that
answers), and the session's audit line names the one in use ("calculations:
python3"; a scheduled run
names what it found and why, "calculations: perl (scheduled run: python3 not
found, perl found; perl, the first that answered)"). Write every
calculation in that runtime. A derived figure is printed **only** from a
code-tool run this session: never from the model's own arithmetic, and never
"recalled" from an earlier run whose output is not in the transcript.

**When the probe finds no runtime**, every derived figure (a share, a sum, a
date, a change, an against-target result) is replaced by **"not calculated: no
calculation tool in this session"**, with no install step (the brain never asks
the customer to install anything on their computer), and the output still
ships with served figures only. The briefing still runs; a page
that needs a calculated figure says which figure is missing. (Where `python`
fails, `node -e` can run every calculation, but only where Node happens to
be installed. A
machine with neither has no code tool, and the only alternative would be the
model's own arithmetic.)

**Computed before printed.** Any percentage, share or sum goes
through the code tool **in the same turn, before it appears on the surface**;
with no code tool it never appears ("not calculated"). Never print a figure and
then retract it: a retraction line is not a fix, the number must not appear. Every analysis skill's no-math section carries this
paragraph.

**The window's dates** are never the model's own date arithmetic either:
they come from one run of the renderer's window mode at the start of the
session's first analysis (`../../basis-selection.md`, The study window:
computed, not reasoned). That mode is a call to the Attribution MCP, not the
code tool, so it runs on a local surface too.
