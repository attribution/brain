## Briefing surface contract

Binds the briefing (`../briefing/SKILL.md`), and any output that borrows its
sections:

- **Every money claim carries its timeframe** in plain words ("over the last
  full quarter", "the four settled weeks ending Sep 7"), never a bare verdict
  or an unexplained date range; comparisons name both periods; settled vs
  still-settling is said where it bends the read (`../../basis-selection.md`).
  This holds **everywhere money appears**: sections 3-4, the action box, and
  the watching-not-acting list ("$35,029.89 last quarter", never a bare
  "$35,029.89"). It binds **each sentence** that carries a figure,
  spend totals and figures in parentheses included ("Spend of $443,148 has
  $32,425 to date" names no period; "Thought Leadership Ads ($65,384.80)" needs
  "last quarter"), unless the line opens with a lead-in that names the period.
  A table names its period in its header or its caption. A payback
  or cohort total names its spend months explicitly ("over the March to
  September 2026 spend months"), never "those spend months".
  **Both brains, the briefing and the recap alike.** A read tag is not a
  timeframe: "spent $571.90 between them with zero
  orders on every read", "spent $376.34 on 7 tracked visits [R1]" and "the
  Meta one -$265.76 on [R1]" each need their month ("in September"). A
  threshold the brain applies ("at least $25") is a setting, not a money claim.
- **A from/to comparison names both ends**. "Revenue
  fell from about $3.70M to about $2.68M while spend rose from about $43.2k to
  about $48.1k", never "fell from about $3.70M while spend rose from about
  $43.2k", which gives neither "to" figure.
- **No math notation on the surface for a change.** A spend or
  revenue change reads as its two ends with its periods, "went from about
  $1,081 (September 16 to 29) to about $2,957 (September 30 to October 13)
  (the brain's calculation)", never as the expression ("|2,957.06 − 1,080.88| ÷
  1,080.88"). The expression and its result go in the read's audit line
  (`` `Audit: change = |2,957.06 − 1,080.88| ÷ 1,080.88 = 174%, perl` ``).
- **Sign or word, never both (the sign rule in chat).** A loss or a fall is said with a word and the size
  ("a loss of $701.82", "down $75.1K") or with the sign alone in a table cell
  ("-$701.82"), never both ("a loss of -$701.82"). The linter refuses it in
  every golden and skill template.
- **Labels are printed once.** An analysis label appears once per
  output, after its SKILL.md was read (the labeling rule in `../../always-on.md`), never before the
  read and never twice.
- **Share words carry a calculation** (both brains, every surface). "Most",
  "the majority", "nearly all", "almost all", "the bulk of", "over half" and
  the like, when they claim a share of money, orders or traffic, either carry
  the brain's calculation (the share, by the code tool, inputs shown; a
  `[D]` key in a recap) or are replaced by the figures themselves. "Most of
  September's profit came from channels with no spend" with no calculation is
  the failure. A ranking word about one row ("Email fell the most")
  is not a share claim. **A share of a change counts too:**
  "most of that jump is one line" claims the line's share of the change, so
  it is computed by the code tool (the line's change over the whole change,
  one window, one basis, inputs shown) and keyed, or the sentence is
  dropped; with no calculator in the session it is dropped, never said.
- **Every read carries its own full audit line** in section 1, in the form of
  `../../output-formatting.md`, Audit line. Never a shorthand such as
  "same basis as R5" or "same dates and scope as R3"; a read the reader cannot
  reconstruct from its own line is not auditable.
- **No cohort-age codes in the brain's own words.** Say "in its first month",
  "by month 3", never "M1", "M3" or "median M3", in prose and in table cells
  the brain writes. A server Summary quoted verbatim, in quotation marks, keeps
  its own wording.
- **Every claim in sections 3-4 is sourced.** A sentence that names a channel,
  a campaign, a figure or a month cites the read it comes from ("[R2]"), or is
  the brain's calculation with its inputs, or is labeled **(judgment)**. "Unpaid sources
  carry most of that" with no read behind it is the failure.
- **Assumptions** are each one business-language sentence plus a one-line
  reason, each correctable.
- **How-to standard: execution-complete at campaign level.** Each prescription
  gets a how-to carrying everything an agent with hands would need (the
  platform, the account, campaign names exactly as the platform shows them,
  the action, the dates, the scope, the test design, what is watched, when it
  is judged), even though the brain never executes. No click-by-click steps;
  each how-to ends: "If you want the exact steps in <platform>, ask me." Each
  teaches the why in one plain sentence.
- **Exactly one closing question**; offers are statements.
- **One working line** while the study runs, no per-report narration.
- Hedging language at the close — pick the one next step the user should take.
