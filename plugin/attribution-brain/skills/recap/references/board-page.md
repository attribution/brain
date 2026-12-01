**What feeds it** (all from this session's reads and the ledger):

| On the page | From |
|---|---|
| Revenue, spend and profit tiles; the "this period, prior period, same period last year" chart | the briefing's topline: the two comparison Summaries (prior period and same period last year) |
| The change on a tile ("+17.3% vs Q3 2025") | the comparison Summary's served change, or a code-tool calculation listed in the appendix; never typed |
| Return on ad spend tile | the served ROAS from the dashboard Summary |
| Paid revenue, paid spend and paid return tiles | **one basis, the channel sum:** the top-level channel rows with spend above zero (declared summary channels left out). Paid revenue is their summed revenue; paid spend is their summed spend; paid return is paid revenue over that spend. All three are the brain's calculation (code tool), inputs listed in the appendix. Never a row because of its name (a row called "Paid Traffic" is a customer-defined filter in one account and absent in another: config over name, the no-semantics rule in `../../always-on.md`), and never one tile from a served row beside another from the sum |
| Paid and unpaid chart | a code-tool sum over the rows with spend, against the served total |
| What each month's spend has earned (payback) | the cohort read on the spend-forward view, its spend months named in the title |
| Wins, problems and the ask | the briefing's sections 3 to 5 and the plan ledger |
| Dates on actions | the ledger's re-check dates |

**A missing lens is named, never drawn empty.** No spend-forward view: no
payback chart, and one line under Still unknown ("Payback by spend month needs
a report setting that follows each month's spend forward, and your account
doesn't have one yet; ask whoever manages your Attribution account to add
one."). No data last year: no change-vs-last-year on the tiles and the
topline's one no-data line in its place. A chart with nothing behind it is
left out.

**The shape.** The headline states the main result once. Wins first, other
than the headline's result (up to three, or none): a win never repeats the
headline's figure, and with nothing else to list the section is dropped. Then
each problem framed as an action already in hand, with its owner and date;
nothing open is hidden: what has no action yet goes under Still unknown. An
open correction (the open-corrections rule in `../../always-on.md`) is a problem: "<test>: the reason this
test was set no longer holds; correction pending your yes." The contradiction
sweep (Protocol step 4b) runs before the board page's preview too.
Exactly one ask. The footer is worded for an outside reader ("Prepared from
Attribution data read on <date> (no new data pulled).") with the full warranty
beneath it. The appendix (every figure with its full value, then the reads
with their audit lines and links, then the calculations) on its own page,
skippable. Plain words on the page, the chat register: no field names, no
setup words, no read keys and no footnote markers in the body; one quiet line
under the header says "Every figure is sourced in the appendix."

**Board precision.** The data file carries each figure at full precision with
a short label; the renderer rounds for the summary page ($412.9K, $1.84M,
4.28x, +17.3%) and lists each figure's compact and full forms in the appendix.
A fractional count shows as "about" the whole number on the page; the
fractional-count explainer goes in chat and the appendix, never under Still
unknown. A change on a tile carries its sign and a neutral arrow (the
renderer's), never a colour. The dashboard and the trend-pack table keep full
precision.

**The trend pack (opt-in).** In Claude chat the page comes first: it is
built from this session's reads and handed over in the reply that asks for
it, and the offer follows it, once: "I can add a
six-month trend against the same months last year. It takes six more reads.
Want it?" In a folder it is asked once before building, and so always before
any preview (never after one). On a yes, six `get_dashboard_comparison` reads in parallel, one per
settled month, A the month this year and B the same month last year, on the
session's basis; the dates by the code tool. The trend reads each Total row
only; a read scoped to one filter to shorten it says so in its appendix entry
("Total row only (scoped to one filter to shorten the read)"). A month still maturing (within
one sales cycle, or a DTC month still settling) is marked so. The trend goes
on its own page after the board summary, each read listed in the appendix (in
chat, the page is built again with it, under the next letter). On
a no, no new reads. This is the one exception to "no new data pulled"; the footer label then names it ("Prepared from Attribution data read
on <date> (no new data pulled beyond a six-month trend, six reads run on
request).").

**No guesses, outside-reader words.** The page says only what is served or
calculated, or names the gap ("Attribution shows no revenue for April to June
2025."); an explanation the data can't confirm ("most likely tracking started
in July 2025") stays in chat. No chat phrasing on the page ("on your yes",
"ask me"); the audience line names the meeting ("for the Q3 board meeting"),
never "your boss". A read that used a channel scope says so in the data's
`scope` field, so the appendix call text carries it. The renderer refuses
guess words and chat phrasing.

**The one preview file (`../../visual-exports.md`, steps 1 and 2).** Before the yes, exactly one file
may exist: the page data at `exports/.preview/<page>.json`, written with the
Write tool, and the page the renderer draws beside it as the preview. Nothing else, nowhere else: no draft files, no scratch folders, no
helper scripts, in the customer's folder or anywhere else (no /tmp, no temp
directories). The renderer runs only by its one documented command, never
imported from another script, and the brain never deletes a file itself
(`../../visual-exports.md`).

**Writing it.** Write the preview file and run the renderer's preview mode
on it: the preview is the rendered page itself,
`exports/.preview/<page>.html`, the renderer's drawing **verbatim, never
retyped**, never a text description of it. Give the customer the link to open
it, the paths (`exports/recaps/<name>.html`, `.md` and `.json`, the name by
the file-name rule, `acme-board-2026-10-08a`) and the one
disclosure line: "I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no."
On the yes, the renderer's finalize mode writes the pages from that same file
and removes it; on a no, or a change of mind, its discard mode removes it.
Confirm in one line. **No python3** (the README's step 0, before any preview
file): say the page can't be drawn on this computer yet, give the README's
install line, and offer the recap's text version through its normal gate;
never fail silently. **In Claude chat:** no preview and no yes:
on the request, the page is drawn straight into the sandbox's output folder
(`--finalize <name> --outdir <output folder>`) and handed over in the same
turn, named by its file names only, never with a folder path.
**Its pages, as they print.** Describing the page in chat names
its parts by the titles the page prints, and only the ones it printed: "the
summary page"; "More detail", only when the renderer moved content there;
"<the trend's own title>" (such as "Six-month revenue trend"), only with the
trend pack; and "Appendix: where every figure comes from". Never "page 2", a
"cover", or a section the page does not carry.
