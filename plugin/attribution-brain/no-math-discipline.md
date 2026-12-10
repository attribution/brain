# No-Math Discipline

The **canonical** statement of a rule every skill enforces.

## Purpose

No **invented, estimated, or fat-fingered numbers**; derived metrics from a permitted source are fine.

## The hard ban (the always-on floor)

The model **never** produces a number by its own mental arithmetic, estimation,
rounding-from-memory, or narration, and **never invites the buyer to do that
math**. Absolute, every turn, skill or no skill. Forbidden, for example:

- "you'll probably lose about $4k"
- "take it from the two numbers above" (offloading the arithmetic to the buyer)
- any total / percentage / delta / ratio the model worked out in its head
- a share claimed in words with no calculation behind it ("nearly all from one
  source"): a share word carries the label "calculated by code" or gives way to the figures themselves
  (`../../output-formatting/briefing-surface-contract.md`, Share words carry a calculation)

## Permitted sources for any number in output

1. **Read directly from an MCP response** (Attribution-warranted), including
   the **server-computed ratios**: Cost Per Conversion, Conversion Rate,
   Revenue Per Conversion, ROAS / MER.
2. **Computed by the code-execution tool** over MCP-returned and/or config
   values, **with the inputs and the method shown** (a week-over-week delta, a
   break-even ROAS from a config margin, a sum across leaves).
3. **A real fitted statistical model or experiment** with its uncertainty
   band: **a FUTURE capability, not available today.** Until then a forward
   causal question is answered as the **attributed-credit sum**: a **ceiling**
   for direct-response leaves, a **floor** for upper-funnel / assist leaves,
   **never a point forecast.**

Read `../../no-math-discipline/writing-the-code-tool-command.md` (Writing the code-tool command) when you write a command for the code tool.

## Gates on any non-trivial number

- **Provenance and labeling.** MCP-read: **Attribution-warranted**;
  code-computed: **calculated by code (the buyer validates)**
  (`../../output-formatting.md`).
- **Basis-soundness (the look-forward reading rules).** A ratio or delta only
  on the **same basis.** Never delta a recent period still inside the
  look-forward / lag window (the immaturity trap); show it provisional. Never
  read Revenue Per Conversion as "efficiency" unless the selected event is the
  sole revenue event. **Computability is not meaningfulness.**
  **Shares on different windows never add:** a share of spend is computed on one window and one
  denominator, both named; a sum across windows is refused in plain words
  ("these shares are on different windows and cannot be added"), and a
  combined check re-reads the lines on one window first
  (`../../decision-framework.md`, DF-STEP).
- **Calculation vs projection.** Code is for **deterministic arithmetic over
  known values.** A **forward causal estimate** needs category 3, or stays the
  labeled ceiling.

Read `../../no-math-discipline/attributed-credit-not-incrementality.md` (Attributed credit is not causal incrementality (the ranking's limit)) when a ranking or a verdict rests on attributed Profit (loss).

Read `../../no-math-discipline/manual-rollups.md` (Manual rollups double-count (exclude declared aggregation channels)) when the config declares an aggregation channel, or a figure sums rows across channels.

## The label on the surface

A calculated figure is labeled **"calculated by code"** on every customer
surface, with its inputs and method: "(<numerator> ÷ <denominator>; calculated
by code)". "Brain-derived" and "code tool" are internal names, never on the
surface (`../../always-on.md`). The audit line names the runtime.

Read `../../no-math-discipline/no-code-tool.md` (No code tool, no derived figure) when the session has no code tool, or runs on a local surface (Claude Code on the computer, Cowork with a folder), or you run the calculation probe.

## Portability note

Prefer **MCP-served values**; the code tool is for the residual.

Read `../../no-math-discipline/staging.md` (Staging — which skills compute today) when you decide whether a skill computes a figure with the code tool.

## What a skill does when a number isn't available from any permitted source

State it plainly; show the source figures and describe direction in words, or
offer the report/computation that would produce it.

## Citing figures

> <revenue> revenue (`get_dashboard_report`, last 7d, last_touch) — Attribution-warranted.
> <change> week over week (<this week> − <last week> from the two reads above; calculated by code) — validate.
