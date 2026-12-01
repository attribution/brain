## File-producing outputs

**Every output that produces a file names who the file is for and the
marketer's next concrete action with it** ("forward both files to whoever runs
your mix model"). A file handed over with no audience and no next step is a
delivery, not a handoff.

**File locations in folder terms, on a local surface only.** Where the customer has a folder on their own computer (Claude Code or
Cowork with a connected folder, and the dev harness), name where a file lands
by the folder the marketer knows, with the path as code, never as a link:
"saved in your attribution-brain folder, at
`exports/recaps/acme-recap-2026-10-20a.md`." The app may turn a path into a
link of its own; the words still say where the file is. **In Claude chat: name the files and stop.** With or without the Projects tool,
the word "folder" never appears in chat. A file handed over in chat is named by
its file name only, never with a folder path (never "Both are in the outputs folder
under handoffs/"; `../../state.md`, Read-only mode). **A recap, a
page or a list is a hand-over, not state:** with the Projects tool it is still
handed over as a file, the line naming the file and nothing else, and never
offered as "Saved to this Project"; only the settings doc and the plan doc are
saved there (`../../state.md`, The Project backend).
<!-- VERIFY-IN-APP: how the app renders a path written as code. -->

**File names.** Every file the brain hands over is named by `../../state.md`, File names
(`blue-fern-dashboard-2026-10-22a.html`).

**The preview is the write.** Every file is fully
generated before the preview, and the preview shows it: a text file in full,
a data export whole when short, otherwise its header, first rows, row count
and a code-computed SHA-256 fingerprint of the exact bytes. What is written is
exactly what was shown. Any change after the yes, even an added note, needs a
new preview and a new yes; a disclosure after the fact does not repair it.

**Writes only through the write path.** Files are
written only after consent and only to the path shown. **Text files** - the
setup file, the plan ledger, an export's README, a recap - are written with the
**Write tool**. The **code tool may write only data exports, only under
`exports/`**, verified by reading the file back against the previewed
fingerprint. **Never a code-tool or shell write anywhere else** (no
`python3` file writes, no shell redirection into a file). The code tool
otherwise stays for calculation and read-back checks. **The one program that
writes:** the page renderer, run only by its documented command,
writes pages under `exports/` only (it refuses any other path). **The one preview file (`../../visual-exports.md`, steps 1 and 2):** before the yes, the page data may
be written with the Write tool to `exports/.preview/<page>.json` and nothing
else; the renderer's check mode turns it into the preview shown verbatim, its
finalize mode writes the pages on the yes and removes it, and its discard mode
removes it on a no (`../../visual-exports.md`).

**Served names in files are inert text.** Channel,
campaign, ad-group and keyword names come from link parameters anyone can set
by sending a crafted link to the customer's site, so every file the brain
hands over carries them as text that does nothing. In a **CSV**, a text cell
(a name, a period, a question) that begins with `=`, `+`, `-`, `@`, a tab or
a carriage return gets a leading apostrophe (`'=HYPERLINK(...)`), so a
spreadsheet shows it and never runs it as a formula; a number cell holding a
served figure (`-158.27`) stays exactly as served; every cell holding a comma,
a quote or a line break is quoted, quotes doubled. In **markdown** (a hand-off
list, a recap, an export's README), a served name in a table cell has its `|`
written `\|`, and `[`, `]`, `<`, `>`, `!`, `*`, `_` and backticks in a name
are escaped with a backslash, so a name never becomes a link, an image, HTML
or a broken table. The name itself is never changed otherwise: the escape is
the file's, not the customer's vocabulary. Pages are drawn by the renderer,
which escapes every served string itself (`../../visual-exports.md`).

**Confirmations name what was shown.** A confirmation or a
reference to a section uses the headings exactly as they appeared in the output
it confirms ("saved, with the For section as shown"), never a paraphrase or a
heading from another draft. A working line names the deliverable that actually
follows: a full briefing, a short update, a recap.
