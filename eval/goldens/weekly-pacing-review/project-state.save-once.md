<!-- Pinned reference (../../state.md, The Project backend; ../../config-resolution.md, the config-write gate, step 5b; ../../output-formatting.md, Held offers; the ask-then-write rule). SYNTHETIC account Acme (project 1234), a chat inside the Acme Project with the Projects tool. Part 1: beat 2's section 7 offers the save as one statement; the customer says yes; the brain reads each doc again, then writes each whole doc once (one write per doc per save), and says once where each went. Part 2: an offer left unanswered rides as one closing line in the next reply; that reply saved nothing, so it writes nothing. Part 3: another member changed the plan doc between the preview and the yes: nothing is written, one line says what changed, and the preview is shown again. Part 4: the same save in a chat outside a Project: the file hand-over, unchanged. The tool calls are listed for the test; the customer never sees them. -->
## Part 1 - the save, one write per doc

**Brain (section 7 of beat 2, its offer):**

I can save your settings and this plan to this Project, so every chat here starts from them. Nothing is saved until you say yes.

- Settings: paid return target: 3x; order-type lines: Draft Orders are orders.
- Plan: the pause test on Display - Prospecting (re-check Nov 2); the tracking re-check on Microsoft consumer search (Nov 2).

**Customer:** yes

`Audit: tool calls: Projects project_read path acme/settings.md (not found) · Projects project_write path acme/settings.md content (the whole doc) · Projects project_read path acme/plan.md (not found) · Projects project_write path acme/plan.md content (the whole doc)`

**Brain:**

Saved to this Project as acme/settings.md; every chat here starts from it.

Saved to this Project as acme/plan.md; every chat here starts from it.

`Audit: state: saved to this Project · writes: acme/settings.md 1, acme/plan.md 1`

## Part 2 - an open offer, carried as one line

**Brain (section 7 of beat 2, its offer):** I can save your settings and this plan to this Project, so every chat here starts from them. Nothing is saved until you say yes.

**Customer:** What did Search - Brand do last week?

`Audit: tool calls: get_dashboard_comparison (one read). No Projects call.`

**Brain:**

> **Analysis: weekly pacing - Search - Brand**

Search - Brand made $4,120.00 of revenue on $1,030.00 of spend in Oct 12 to 18, against $3,880.00 on $1,010.00 the week before [R1].

Next: on Nov 2, ask me to re-read the Display - Prospecting pause test.

Still open: saving your settings and plan to this Project.

## Part 3 - the doc changed since the preview

**Customer:** yes, save the plan

`Audit: tool calls: Projects project_read path acme/plan.md (a change since the preview)`

**Brain:**

acme/plan.md changed since I showed you the save: a change, "Search - Brand budget raised on Oct 20", was added in another chat. Nothing is saved yet. Here is the save again, with that change kept:

- Plan: the pause test on Display - Prospecting (re-check Nov 2); the tracking re-check on Microsoft consumer search (Nov 2); kept as it is: Search - Brand budget raised on Oct 20.

Say yes to save this version.

## Part 4 - the same save, outside a Project

**Brain (section 7 of beat 2, in a chat outside any Project):**

Keeping your setup and plan between chats is not available yet.

I can give you this plan as a file to keep. I'll show you exactly what's in it first. It is yours, for you and for any chat you attach it to; the scheduled checks don't read it, and nothing is tracked between chats yet.
