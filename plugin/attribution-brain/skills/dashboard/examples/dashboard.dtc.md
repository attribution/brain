<!-- Pinned reference: the dashboard on the SYNTHETIC account Acme (project 1234), after a briefing: the settled window (Sep 2 to Oct 1, 2026 as of Oct 8, the generic 7-day settling horizon), four headline boxes with six-month charts, the second row, ROAS by calendar month, one box per paid channel with each campaign's status word, unpaid sources, What stands out, and the appendix that sources every figure. Tracking health and the plan's dated items are not on it. The page runs the reads it lacks, said in one line before they run. The faces (Inter, Poppins) are named and never fetched: they are not bundled, so a machine without them shows the system sans-serif (bundling as @font-face woff2 is a later decision). Two routes. In a folder: the preview is the rendered page itself, drawn by the renderer's preview mode beside the one preview file and opened by its link, never a markdown retelling of it; the three paths under exports/dashboards/ and the one disclosure line; on the yes, the finalize mode writes the pages and removes the preview, and one line confirms. In Claude chat: no preview and no yes; the page is built and handed over in the one turn (the ask-then-write rule's chat clause), as two files, the page and its markdown twin; the data file is working scratch and is never attached. Asked for a PDF, the page is printed through its print stylesheet with the PDF tool orientation found, a third file; with none, one line says so and points to the footer's save-as-PDF line. The audit line names the PDF tool or "none". Every file handed over is named <account-slug>-<kind>-<as-of date><letter> (acme-dashboard-2026-10-08a.html, .md, .pdf), the as-of date the session's own (fixed at its first read), a rebuild the same day taking the next letter; the reply names every file the renderer handed over, read from the renderer's own line, so a PDF is never left unnamed. The page itself is eval/visual-snapshots/dashboard.dtc.html. -->

## In a folder

**Customer:** Make me a dashboard.

**Brain:**

This needs a few more reads: the six calendar months, the recent-change read, the prior window's total, the presence check and the first-time read. Running them now.

Here's the dashboard as it would be saved. Open the preview: [exports/.preview/dashboard.html](exports/.preview/dashboard.html)

It shows Sep 2 to Oct 1, 2026 for Acme (project 1234) against the 30 days before, the last six calendar months, and every paid channel and campaign with its status word, with an appendix that sources every figure.

If you say yes, it goes in your brain folder on this computer, in the exports folder:

- `exports/dashboards/acme-dashboard-2026-10-08a.html` (the page)
- `exports/dashboards/acme-dashboard-2026-10-08a.md` (the same content as text)
- `exports/dashboards/acme-dashboard-2026-10-08a.json` (the figures behind it)

I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no.

**Customer:** Yes.

**Brain:**

Written: `exports/dashboards/acme-dashboard-2026-10-08a.html`, with the same content in `exports/dashboards/acme-dashboard-2026-10-08a.md` and the figures behind it in `exports/dashboards/acme-dashboard-2026-10-08a.json`. The working copy in exports/.preview is removed.

Next: Prospecting - Broad is losing on the page; ask me for a profit leak review of it.

## In Claude chat

**Customer:** Make me a dashboard.

**Brain:**

This needs a few more reads: the six calendar months, the recent-change read, the prior window's total, the presence check and the first-time read. Running them now.

Here's your dashboard for Sep 2 to Oct 1, 2026: acme-dashboard-2026-10-08a.html (the page), with the same content in acme-dashboard-2026-10-08a.md. It shows the account against the 30 days before, the last six calendar months, and every paid channel and campaign with its status word. Every figure is sourced in the page's appendix, with a link to its report. The plan lives in the briefing and the recap, not on this page.

`Audit: marketing dashboard · reads R1 to R13, each in the page's appendix · calculations: python3 · pdf: print from the browser (no fit tool in this session) · settings: generic (none saved)`

Next: Prospecting - Broad is losing on the page; ask me for a profit leak review of it.

## In Claude chat, as a PDF (a PDF tool in the session)

**Customer:** Make me a dashboard as a PDF.

**Brain:**

This needs a few more reads: the six calendar months, the recent-change read, the prior window's total, the presence check and the first-time read. Running them now.

Here's your dashboard for Sep 2 to Oct 1, 2026: acme-dashboard-2026-10-08a.pdf (the page as a PDF, ready to print or send), acme-dashboard-2026-10-08a.html (the page) and acme-dashboard-2026-10-08a.md (the same content as text). Every figure is sourced in the page's appendix, with a link to its report. The plan lives in the briefing and the recap, not on this page.

`Audit: marketing dashboard · reads R1 to R13, each in the page's appendix · calculations: python3 · pdf: google-chrome · settings: generic (none saved)`

Next: Prospecting - Broad is losing on the page; ask me for a profit leak review of it.

## In Claude chat, as a PDF (no PDF tool in the session)

**Customer:** Give me the dashboard as a PDF.

**Brain:**

This needs a few more reads: the six calendar months, the recent-change read, the prior window's total, the presence check and the first-time read. Running them now.

Here's your dashboard for Sep 2 to Oct 1, 2026: acme-dashboard-2026-10-08a.html (the page), with the same content in acme-dashboard-2026-10-08a.md. To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on). Every figure is sourced in the page's appendix, with a link to its report. The plan lives in the briefing and the recap, not on this page.

`Audit: marketing dashboard · reads R1 to R13, each in the page's appendix · calculations: python3 · pdf: print from the browser (no fit tool in this session) · settings: generic (none saved)`

Next: Prospecting - Broad is losing on the page; ask me for a profit leak review of it.

## In Claude chat, rebuilt the same day

**Customer:** Make the dashboard again; I fixed the Display catch-all tagging.

**Brain:**

Here's your dashboard for Sep 2 to Oct 1, 2026, rebuilt on the same reads' dates: acme-dashboard-2026-10-08b.html (the page), with the same content in acme-dashboard-2026-10-08b.md. The earlier files, acme-dashboard-2026-10-08a, are unchanged. Every figure is sourced in the page's appendix, with a link to its report. The plan lives in the briefing and the recap, not on this page.

`Audit: marketing dashboard · as of 2026-10-08 (this session's date) · reads R1 to R13, each in the page's appendix · calculations: python3 · pdf: print from the browser (no fit tool in this session) · settings: generic (none saved)`

Next: Display - Prospecting still reads tracking hold on this window; its orders land on the catch-all until the fixed tagging has run a full settling horizon, so I'll re-read it on Oct 15, 2026 (the brain's calculation: today plus your 7-day settling horizon, generic).
