<!-- Pinned reference (../briefing/SKILL.md, Status words, by the page's rules): on the SYNTHETIC store Acme (project 1234), the visual fixture's rows. The brain never re-implements the status rules in its own code, so the briefing and the page cannot diverge. Part 1: the status words are the renderer's status mode (get_brain_status_words) run over the session's rows, and the audit line says so. Part 2: the connection does not offer the status tool; the renderer cannot run and nothing stands in for it, not even the session's own code tool, so the audit line says "status rules not run" and the briefing carries no status words. Beat 1 excerpts only. -->
## Part 1 - the renderer ran

**From "What your data says":**

- **Search - Product** is held for tracking: its no-spend line, Product - catch-all, holds 8 orders while the line with spend shows none [R4].
- **Search - Competitor** spent $900.00 with no orders on this read, the prior 30 days or the presence check [R4][R6].

`Audit: status words · the page's status rules, run by the renderer, over [R4] campaign and ad-group rows, [R5] recent spend, [R6] presence`

## Part 2 - the renderer could not run

**From "What your data says":**

The hold, zero and stopped tests were not run here, so no line is judged on them.

`Audit: status words · status rules not run (no status tool on this connection)`
