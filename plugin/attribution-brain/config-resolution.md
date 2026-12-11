# Config Resolution

Inherited by every config-reading skill ("Required configuration").

## The two files

- **`brain-config.md`** — the committed **TEMPLATE**: binding **placeholders**, **loud-marked** methodology defaults.
- **`brain-config.local.md`** — **gitignored, per-install**: the detected binding plus overrides. First entry
  `format_version` (today `1`).

**Both files are read and written through the state interface** (`../../state.md`, which names each surface's
backend; with none, nothing is written and the file is offered to keep through the same gate).

## The precedence rule

**`brain-config.local.md` takes precedence over `brain-config.md`:** each field is the **local value if present, else
the template value**, for every skill.

## Two field classes resolve differently

### Binding fields — placeholders are NOT values

`project_id`, `default_view_id`, `primary_conversion_event`, `primary_attribution_model` (and `lookback_window` /
`currency` where needed). A placeholder (e.g. `<your_default_view_id>`) is the absence of a value: never pass it to the
MCP. **No saved binding, a project connected:** read the project's default view, its event and model from
`list_project_views`, say once, word for word, "I'm reading your default view, <view> (<event>, <model>); tell me if another fits better.", and read; offer to save them
through the write gate after the first analysis. A scheduled run asks nothing and names the default in its audit
line. **No project connected:** stop and say the brain is **not bound to a project**:

> This brain isn't bound to a project yet: no Attribution project is connected.
> Connect one. I'll save it to your setup once you say yes.

With no backend that writes (Claude chat outside a Project), the message ends at "Connect one." and the
save point's line in `../../state.md` (Read-only mode) follows it.

### Methodology fields — fall back, but disclose

Thresholds (`kill_loss_threshold`, `fix_loss_threshold`, …), cost components, model preferences, cadence
(`alert_variance_threshold`). Falling back to a template **default is allowed**, but a field still carrying its
loud marker (`> NOTE — Generic DTC default`, `> NOTE — Generic B2B SLG default`: on every field that shapes a
recommendation, verdict, escalation or interpretation of money, until tuned) is disclosed in the output per **the
loud-defaults rule**, never stated as objective truth:

> flagged per the **default -$500 threshold, which you haven't customized**

Read `../../config-resolution/config-write-gate.md` (The config-write gate (ask-then-write, every path)) when you are about to write the setup file, the plan ledger or a Project doc, on any path.

Read `../../config-resolution/remembering-is-writing.md` (Remembering is writing) when the customer asks the brain to remember or save something, or before you say anything is saved.

Read `../../config-resolution/plan-ledger.md` (Plan and test ledger (`plan.local.md`)) when you read, offer, write or check an entry of the plan ledger.

## Relationship to the loud-defaults rule

Loud-defaults flags a defaulted value; this rule picks the file and stops only with no project connected.

## Why this is skill-level, not always-on

With no skill selected the binding comes from `get_project_context`; this binds inside a selected skill.
