<!-- Pinned reference (weekly-pacing-review, step 5; ../../settings.md, section 4). SYNTHETIC account Acme (project 1234), a chat inside the Acme Project. The customer changes a setting; two tasks exist whose prompts name the project, created earlier and possibly outside the Project. The brain updates only their prompts, and never asserts which Project they read: a task's Project is fixed when it is created and shown on its page, the edit dialog has no Project field, and the scheduling tool's record carries none. Never "both runs also read your plan from this Project". -->
## Part 1 - the offer

**Customer:** Make my target 2.8x.

**Brain:**

You have two scheduled checks for this account:
- **Acme morning check**, Weekdays at 6:52 AM, push notification on. Its prompt now: "For Acme (project 1234); settings: target 3x. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before." After: "For Acme (project 1234); settings: target 2.8x. Morning check: what is running, what is due, anything that needs me, and last complete week against the week before."
- **Acme weekly briefing**, Weekly on Mondays at 6:47 AM, push notification on. Its prompt now: "For Acme (project 1234); settings: target 3x. Weekly briefing: what changed, what is due, and what to do next, and build the dashboard." After: "For Acme (project 1234); settings: target 2.8x. Weekly briefing: what changed, what is due, and what to do next, and build the dashboard."

Shall I update the morning check and the weekly briefing to use 2.8x?

`Audit: tasks: listed 2; no change`

## Part 2 - updated, on the yes

**Customer:** Yes, update both.

**Brain:**

- **Acme morning check:** its prompt now uses 2.8x. The run reads your plan only if this task was created from this Project; its page shows which.
- **Acme weekly briefing:** its prompt now uses 2.8x. The run reads your plan only if this task was created from this Project; its page shows which.

If either page shows no Project, create that check again from a chat in this Project and delete the old one; I can set it up here when you're ready.

`Audit: tasks: updated 'Acme morning check' prompt on your yes; updated 'Acme weekly briefing' prompt on your yes`
