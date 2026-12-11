<!-- Pinned reference (../../state.md, Scheduled runs, scheduled_project_tool yes; weekly-pacing-review, create-on-yes, The plan's re-checks and the one unattended write, and The morning check, What is due). The app does not stop an unattended write, so the brain's own guard is the only one. SYNTHETIC account Acme (project 1234), a chat inside the Acme Project with the Projects tool and the scheduling tool. Part 1: the preview, branch (a), the shipped default: the prompt keeps its settings clause only, the preview says each run reads the plan from this Project, and says in one sentence what the run may write unattended. Part 2: the run on Nov 2 reads the plan doc, settles the re-check and writes its outcome, the one write. Part 3: the same run's read contradicts the reason the tracking watch was set: a correction is never written unattended, so the run names it as "proposed, not written". Part 4: the same run without the tool: nothing written, the outcome proposed in its summary. Part 5: branch (b), kept behind the constant for a surface where a bound run does not get the tool: the prompt carries the plan's re-check lines and the preview shows the whole prompt. -->
## Part 1 - the preview, branch (a)

**Customer:** Set up the morning check.

**Brain:**

I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234); settings: target 3x. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

Each run reads your plan from this Project to see what is due. When a re-check settles, the run may write one thing to your plan in this Project without asking: that entry's outcome. It never adds an entry or changes a setting on its own.

Shall I create it?

`Audit: tasks: listed 0; no change`

## Part 2 - the run on Nov 2, the tool present

**First message (the scheduled prompt):** For Acme (project 1234); settings: target 3x. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

`Audit: tool calls: Projects project_read path acme/plan.md · Projects project_write path acme/plan.md content (the whole doc, the outcome block of T-20261019-01)`

**Brain (What is due):**

- **Due: the Display - Prospecting pause test.** Orders came in at 612 for Oct 19 to Nov 1, against the baseline of 598 [R2]; the rule to restore it did not fire, so it stays paused. The outcome is saved to your plan.

`Audit: state: from the task prompt and this Project · plan: wrote the outcome of T-20261019-01 · settings: from the task prompt`

## Part 3 - a write the run never makes

**Brain (Anything that needs me):**

- **The reason for the Microsoft consumer search tracking re-check no longer holds:** this week's read shows its clicks tagged [R3]. Proposed, not written: closing that re-check in your plan. Your next chat in this Project will offer it for your yes.

`Audit: state: from the task prompt and this Project · plan: proposed, not written: a correction to W-20261019-01 · settings: from the task prompt`

## Part 4 - the same run, the tool absent

**Brain (What is due):**

- **Due: the Display - Prospecting pause test.** Orders came in at 612 for Oct 19 to Nov 1, against the baseline of 598 [R2]; the rule to restore it did not fire. Outcome proposed, not yet saved: kept paused. Your next chat in this Project will offer to save it.

`Audit: state: from the task prompt · plan: nothing written (no Projects tool in this run)`

## Part 5 - branch (b), a surface where a scheduled run does not get the tool

**Brain (the preview, with the constant at no or unknown):**

I'll create **Acme morning check** in your Scheduled tasks: Weekdays at 6:52 AM, with a push notification when each run finishes, using this prompt:

> For Acme (project 1234); settings: target 3x. Due re-checks: 2026-11-02 T-20261019-01 (judged on orders; restore if orders fall more than 5% below the baseline of 598 orders). Morning check: what is running, what is due, anything that needs me, and last complete week against the week before.

The run knows what is due from these lines; when your plan changes, I'll offer to update them. When a re-check settles, the run may write one thing to your plan in this Project without asking: that entry's outcome. It never adds an entry or changes a setting on its own.

Shall I create it?

`Audit: tasks: listed 0; no change`
