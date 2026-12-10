**What feeds it** (all from this session's reads and the ledger):

| On the page | From |
|---|---|
| Revenue, spend and profit tiles; the "this period, prior period, same period last year" chart | the briefing's topline: the two comparison Summaries |
| The change on a tile ("+17.3% vs Q3 2025") | the comparison Summary's served change, or a code-tool calculation in the appendix; never typed |
| Return on ad spend tile | the served ROAS from the dashboard Summary |
| Paid revenue, paid spend and paid return tiles | **one basis, the channel sum:** the top-level channel rows with spend above zero (declared summary channels left out), summed; paid return is paid revenue over that spend; all calculated by code, inputs in the appendix. Never a row because of its name (the no-semantics rule in `../../always-on.md`), never one tile from a served row beside another from the sum |
| Paid and unpaid chart | a code-tool sum over the rows with spend, against the served total |
| What each month's spend has earned (payback) | the cohort read on the spend-forward view, its spend months named in the title |
| Wins, problems and the ask | the briefing's sections 3 to 5 and the plan ledger |
| Dates on actions | the ledger's re-check dates |

**A missing lens is named, never drawn empty.** No spend-forward view: no
payback chart, and under Still unknown: "Payback by spend month needs
a report setting that follows each month's spend forward, and your account
doesn't have one yet; ask whoever manages your Attribution account to add
one." No data last year: no change-vs-last-year, the topline's no-data line
in its place. A chart with nothing behind it is left out.

**The shape.** The headline states the main result once. Wins next (up to
three, never the headline's figure; none, the section is dropped). Each
problem framed as an action in hand, with owner and date; what has no action
goes under Still unknown. An open correction (the open-corrections rule in `../../always-on.md`) is a problem: "<test>: the reason this
test was set no longer holds; correction pending your yes." The contradiction
sweep (Protocol step 4b) runs first. Exactly one ask. Footer: "Prepared from
Attribution data read on <date> (no new data pulled)." with the full warranty
beneath. The appendix (every figure in full, the reads with audit lines and
links, the calculations) on its own page. Plain chat-register words: no field
names, setup words, read keys or footnote markers in the body; one line under
the header: "Every figure is sourced in the appendix."

**Board precision.** The data file carries full precision with a short
label; the renderer rounds for the summary page ($412.9K, $1.84M, 4.28x,
+17.3%) and lists compact and full forms in the appendix. A fractional count
shows as "about" the whole number, its explainer in chat and the appendix
only. A tile's change carries its sign and the renderer's neutral arrow,
never a colour.

**The trend pack (opt-in).** In Claude chat the page comes first, then the
offer, once: "I can add a
six-month trend against the same months last year. It takes six more reads.
Want it?" In a folder it is asked once before building. On a yes, six `get_dashboard_comparison` reads in parallel, one per
settled month, A the month this year and B the same month last year, on the
session's basis; the dates by the code tool. Each reads the Total row only;
one scoped to shorten it says "Total row only (scoped to one filter to
shorten the read)" in its appendix entry. A month still maturing is marked
so. The trend goes on its own page after the summary, each read in the
appendix (in chat, the page is drawn again under the next letter). On a no,
no reads. The footer then says "Prepared from Attribution data read
on <date> (no new data pulled beyond a six-month trend, six reads run on
request)."

**No guesses, outside-reader words.** Only what is served or calculated, or
the gap named ("Attribution shows no revenue for April to June 2025.");
unconfirmed explanations stay in chat. No chat phrasing ("on your yes", "ask
me"); the audience line names the meeting ("for the Q3 board meeting"),
never "your boss". A channel-scoped read says so in the data's `scope`.

**No file of the brain's (`../../visual-exports.md`, A page).** The page data
goes in the tool call, never a file: no draft files, scratch folders, helper
scripts or temp directories anywhere. The brain never stands in for the
renderer.

**Drawing it.** No preview and no yes: on the request, on every surface,
draw the page data with `render_brain_page`, which checks it first, under
the file-name rule's name (the call's `name`); the drawing is shown
**verbatim, never retyped**. The reply follows the first line of the tool's
result (`../../visual-exports.md`, A page, step 3). **The page is read on
screen:** asked for a download, print or PDF, add the one line
`../../visual-exports.md` gives (A page is read on screen). **No page tools**:
say so in the line `../../visual-exports.md` gives and offer the recap's text
through its normal gate.
**Its pages, as they print.** In chat, name only the parts the page printed,
by their titles: "the summary page"; "More detail" when the renderer moved
content there; the trend's own title (such as "Six-month revenue trend");
"Appendix: where every figure comes from". Never "page 2" or a "cover".
