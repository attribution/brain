<!-- Pinned reference: the board page on the SYNTHETIC account Acme (project 1234), after a recap. The customer asks for a board page; the brain asks once about the trend pack (a no means no new reads); the preview is the rendered page itself, drawn by the renderer's preview mode beside the one preview file (exports/.preview/) and opened by its link, never a markdown retelling of it, with the three paths and the one disclosure line; on the yes the renderer's finalize mode writes the pages and removes the preview file, on a no its discard mode removes it. A third ending shows the no-python3 path, found before any preview file is written. -->
**Customer:** Make it a board page for Thursday's leadership meeting.

**Brain:**

I can add a six-month trend against the same months last year. It takes six more reads. Want it?

**Customer:** No, just the page.

**Brain:**

Here's the board page as it would be saved. Open the preview: [exports/.preview/board.html](exports/.preview/board.html)

It prints on one page, with the appendix after it: the Q3 2026 topline, revenue against Q2 2026 and Q3 2025, paid against unpaid, what each month's spend has earned so far, what went well, the problems and what we are doing, what we are watching, the one ask, and what is still unknown.

If you say yes, it goes in your brain folder on this computer, in the exports folder:

- `exports/recaps/acme-board-2026-10-08a.html` (the page)
- `exports/recaps/acme-board-2026-10-08a.md` (the same content as text)
- `exports/recaps/acme-board-2026-10-08a.json` (the figures behind it)

I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no.

**Customer:** Yes.

**Brain:**

Written: `exports/recaps/acme-board-2026-10-08a.html`, with the same content in `exports/recaps/acme-board-2026-10-08a.md` and the figures behind it in `exports/recaps/acme-board-2026-10-08a.json`. The working copy in exports/.preview is removed.

Next: open the page in your browser and print it, or attach it to Thursday's invite.

## Ending 2 - the customer says no

**Customer:** No, not this time.

**Brain:**

Done: the working copy in exports/.preview is removed, and nothing else was written.

Next: on 2026-10-14, start the pause test on the generic search keywords; ask me for the page again whenever you want it.

## Ending 3 - python3 is not installed (found before any preview)

**Customer:** No, just the page.

**Brain:**

I can't draw the page on this computer yet. The visual page needs a one-time install: on a Mac, open Terminal, type `xcode-select --install` and follow the prompts (elsewhere, install Python 3 from python.org); then ask me to make the page again.

Meanwhile I can save the recap above as a text file, `exports/recaps/acme-recap-2026-10-08a.md`, exactly as shown. Nothing is written until you say yes.

Next: install it and ask me for the page, or say yes to the text version for Thursday.
