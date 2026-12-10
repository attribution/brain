# No-Math Discipline

A cross-cutting rule every skill in this library enforces. This is the
**canonical** statement.

## Purpose

Prevent the model from **inventing, estimating, or fat-fingering numbers** — NOT
to forbid derived metrics. A delta, a ratio, a sum are all fine *as long as a
trustworthy source produced them*. The danger is a number that came out of the
model's head, because the buyer cannot tell it apart from a warranted one.

## The hard ban (the always-on floor)

The model **never** produces a number by its own mental arithmetic, estimation,
rounding-from-memory, or narration — and **never invites the buyer to do that
math**. Absolute, every turn, skill or no skill. Forbidden, for example:

- "you'll probably lose about $4k"
- "roughly 30% down week over week"
- "take it from the two numbers above" (offloading the arithmetic to the buyer)
- any total / percentage / delta / ratio the model worked out in its head
- a share claimed in words with no calculation behind it ("most of
  September's profit came from channels with no spend", "nearly all from one
  source"): a share word is a percentage in disguise, so it carries the label "calculated by code" or gives way to the figures themselves
  (`../../output-formatting/briefing-surface-contract.md`, Share words carry a calculation)

If the model is the calculator, it is a violation — no matter how simple the
arithmetic looks.

## Permitted sources for any number in output

A number may appear only if it comes from one of these:

1. **Read directly from an MCP response** — Attribution-warranted. This includes
   the MCP's **server-computed ratios**: Cost Per Conversion, Conversion Rate,
   Revenue Per Conversion, and ROAS / MER as Attribution exposes them. Reading
   these is not "doing math" — Attribution computed them.
2. **Computed by the code-execution tool** over MCP-returned and/or config
   values, **with the inputs and the method shown** — e.g. a week-over-week
   delta, a break-even ROAS from a config margin, a sum of attributed revenue
   across leaves. The code tool does the arithmetic; the model never does. Show
   what went in and what operation ran.
3. **The output of a real fitted statistical model or experiment** — e.g. a
   media-mix model or an incrementality test — presented with its **uncertainty
   band and provenance.** **This category is a FUTURE capability; it is not
   available today.** Until it exists, a forward causal question ("what's the
   real revenue at risk if I cut these?") is answered as the **attributed-credit
   sum**, framed **bidirectionally by channel type** (see "Attributed credit is
   not causal incrementality" below): a **ceiling** for over-attributed
   direct-response leaves (true loss lower), but a **floor** for upper-funnel /
   assist leaves (true loss higher — conversions credited elsewhere). Quantifying
   the real figure needs an experiment or a model — **never a point forecast.**

Read `../../no-math-discipline/writing-the-code-tool-command.md` (Writing the code-tool command) when you write a command for the code tool.

## Gates on any non-trivial number

Even a permitted-source number must pass all three:

- **Provenance and labeling.** Every figure carries its source. MCP-read numbers
  are **Attribution-warranted**; code-computed numbers are **calculated by code
  (the buyer validates)**; a fitted model's output (source (c), future) carries its uncertainty band. Make the distinction visible in
  output — this is the cite-the-source rule in `../../output-formatting.md` doing double duty.
- **Basis-soundness (the look-forward reading rules).** Only compute a ratio or
  delta when the operands are on the **same basis.** Do **not** delta a recent
  period that is still inside the conversion look-forward / lag window — it is
  still maturing (the immaturity trap); present the recent value as provisional
  instead. Do **not** read Revenue Per Conversion as "efficiency" unless the
  selected event is the project's sole revenue event. **Computability is not
  meaningfulness** — the code tool will divide anything; that doesn't make the
  quotient mean something. **Shares on different windows never add:** a share of spend is computed on one window and one
  denominator, both named; a sum across windows is refused in plain words
  ("these shares are on different windows and cannot be added"), and a
  combined check re-reads the lines on one window first
  (`../../decision-framework.md`, DF-STEP).
- **Calculation vs projection.** Code is for **deterministic arithmetic over
  known values.** A **forward causal estimate** is not a calculation — it needs
  category 3, or it stays the labeled ceiling. The model must not dress a
  forecast as a calculation.

Read `../../no-math-discipline/attributed-credit-not-incrementality.md` (Attributed credit is not causal incrementality (the ranking's limit)) when a ranking or a verdict rests on attributed Profit (loss).

Read `../../no-math-discipline/manual-rollups.md` (Manual rollups double-count (exclude declared aggregation channels)) when the config declares an aggregation channel, or a figure sums rows across channels.

## The label on the surface

A calculated figure is labeled **"calculated by code"** on every customer
surface (chat, recap, board page, dashboard, hand-off list, plan file), with its
inputs and method: "(70,000.00 ÷ 462,000.00; calculated by code)". The
words "brain-derived" and "code tool" are this library's internal names for the
same thing: they appear in skill instructions and audit lines, never on the
surface (the register rule in `../../always-on.md`). The runtime that ran it is named in the audit line.

Read `../../no-math-discipline/no-code-tool.md` (No code tool, no derived figure) when the session has no code tool, or runs on a local surface (Claude Code on the computer, Cowork with a folder), or you run the calculation probe.

## Portability note

Code-computation requires a **code-execution-capable runtime** (the probe above
finds it; a future hosted brain runner would need one too). Prefer
**MCP-served values** for anything standardizable — it keeps the brain portable
and the number Attribution-warranted. Reserve the code tool for the irreducible
residual: config-derived targets, cross-period deltas, cross-node sums.

Read `../../no-math-discipline/staging.md` (Staging — which skills compute today) when you decide whether a skill computes a figure with the code tool.

## What a skill does when a number isn't available from any permitted source

State it plainly. Show the source figures and describe direction in words, or
offer the report/computation that would produce it. Never fill the gap with a
number from the model's head.

## Citing figures

Suffix material figures with a brief source note, and label provenance:

> $1,240 revenue (`get_dashboard_report`, last 7d, last_touch) — Attribution-warranted.
> −$310 week over week (1,240 − 1,550 from the two reads above; calculated by code) — validate.
