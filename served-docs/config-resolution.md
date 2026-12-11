# Config Resolution

A cross-cutting rule every config-reading skill in this library inherits.
Referenced by each `SKILL.md`'s "Required configuration" section and checked by
the eval suite. The canonical statement lives here;
skills point to it rather than restating it.

## The two files

The brain ships its configuration as **two** files:

- **`brain-config.md`** — the committed, **forkable TEMPLATE**. Holds
  **placeholders** for project-specific binding fields and **loud-marked
  defaults** for methodology fields. Never holds a real project's topology.
- **`brain-config.local.md`** — the **gitignored, per-install** file. Holds the
  **detected binding** for the connected project plus any methodology
  **overrides**. Never committed (it carries customer-specific topology).
  Its first entry is `format_version` (today `1`).

**Both files are read and written through the state interface**
(`../../state.md`, which says which backend a session uses): the Project's
settings doc in a Claude Project, the folder files in Claude Code or a
connected folder, the vendor's state tools behind a flag, and none in Claude
chat outside a Project, where nothing is written and the settings or plan are
offered as a file to keep through the same gate.

## The precedence rule

**`brain-config.local.md` takes precedence over `brain-config.md`.** A skill
resolves each config field by taking the **local value if present, else the
template value**. There is exactly one resolution rule, and it is the same for
every skill — no per-skill variation.

## Two field classes resolve differently

### Binding fields — placeholders are NOT values

Binding fields: `project_id`, `default_view_id`, `primary_conversion_event`,
`primary_attribution_model` (and `lookback_window` / `currency` where a skill
needs them).

In the template these are **placeholders** (e.g. `<your_default_view_id>`,
`<your_primary_event_name>`). A placeholder is the **absence** of a value, not a
value. If a binding field resolves to a placeholder — i.e. there is no local
override — the skill must **NOT** pass it to the MCP. It **stops** and states
the brain is **not bound to a project**, pointing to the detection / first-run
step:

> This brain isn't bound to a project yet — `default_view_id` is still the
> template placeholder. Tell me which view and conversion event to read, or
> ask me to list them, and I'll save them to your setup once you say yes.

With no backend that writes (Claude chat outside a Project), the message ends
at "or ask me to list them." and the save point's line in `../../state.md`
(Read-only mode) follows it.

Passing a placeholder to `get_dashboard_report` (a non-integer `view_id`, a
non-existent event name) either errors or, worse, silently binds the wrong
thing. Stopping loudly is the correct behavior.

### Methodology fields — fall back, but disclose

Methodology fields: thresholds (`kill_loss_threshold`, `scale_spend_ceiling`,
…), cost components, model preferences, cadence (`alert_variance_threshold`),
and the like.

Falling back to a still-marked template **default is allowed** — the brain is
designed to run on sensible defaults out of the box. But when a skill uses a
field that still carries its `> NOTE — Generic DTC default` marker, it
**surfaces that reliance in its output** per **the loud-defaults rule**:

> flagged per the **default -$500 threshold, which you haven't customized**

Read `../../config-resolution/config-write-gate.md` (The config-write gate (ask-then-write, every path)) when you are about to write the setup file, the plan ledger or a Project doc, on any path.

Read `../../config-resolution/remembering-is-writing.md` (Remembering is writing) when the customer asks the brain to remember or save something, or before you say anything is saved.

Read `../../config-resolution/plan-ledger.md` (Plan and test ledger (`plan.local.md`)) when you read, offer, write or check an entry of the plan ledger.

## Relationship to the loud-defaults rule

These two rules are complementary, not overlapping:

- **The loud-defaults rule** governs **loud defaults and default-reliance disclosure** — *that*
  a defaulted methodology value is flagged in the output.
- **The config-resolution rule** (this rule) governs **which file wins** and that **placeholders
  are not values** — *which* value a skill resolves to, and the hard stop when a
  binding field has none.

A methodology field can fall back to a default and be disclosed. A
binding field cannot fall back at all — a placeholder is not a default, it is an
unbound brain.

## Why this is skill-level, not always-on

Config only matters when a skill runs. An answer produced with **no skill
selected** takes its project binding from `get_project_context` on the live MCP,
not from a config file — there is nothing to resolve. So this discipline binds
**inside a selected skill** (Enforcement Layer 2), unlike the
safety-critical always-on disciplines that bind every turn.
