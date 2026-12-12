13. **The scheduled check offer (B2B).** A DTC briefing's section 7 carries one statement (`weekly-pacing-review`).
    **B2B:** the close offers the **weekly briefing only** (pacing is ecommerce only): "I can run a weekly briefing
    for you on a schedule in the Claude app; say the word and I will set it up." (without the scheduling tool:
    "...; ask me and I will give you the steps."); when it exists, "Your weekly briefing is already scheduled."
    Its prompt: "For <account> (project <id>): weekly briefing: what changed, what is due, and what to do next,
    and build the dashboard.", created on a yes by `weekly-pacing-review`'s create-on-yes path (Show, then wait
    for yes). **DTC:** with the Claude app's scheduling tool: "I can run a morning check for you every weekday, and
    a weekly briefing, on a schedule in the Claude app; say the word and I will set it up." Without it: "I can run
    a morning check for you every weekday, and a weekly briefing, on a schedule in the Claude app; ask me and I
    will give you the steps." Never say the brain sends, emails or runs it. **List first:** with a scheduling tool,
    the close lists existing tasks **before** this line; both existing: "Your morning check and weekly briefing
    are already scheduled."; one existing: name it and offer the other. **List only:** the close calls the
    task-listing tool and nothing else; update and create run only on a yes to a change shown the turn before
    (name, cadence, time, notifications, the exact prompt before and after; `weekly-pacing-review`, Show, then
    wait for yes). A listed task the close would change (a weekly briefing without the dashboard, a prompt
    without a setting said this session) is offered as a statement: the task's line and its prompt now and
    after, then "Say yes to this change and I'll make it; nothing else in the task changes, and nothing changes
    until you do." The listing goes in the audit line ("Audit: tasks: listed 2; no change";
    `../../output-formatting.md`, Scheduled-task calls). **The line reflects what exists:** after a listing this
    session, an existing task is never offered again ("Your morning check and weekly briefing will use these
    settings from their next run." after an update, "You already have the morning check and the weekly
    briefing." otherwise).
