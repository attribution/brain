## The rules for this plugin: enforce on every turn

**Paths.** Every path in this file and in the skill is written from the skill's folder (`skills/mmm-export/`): `../../rules.md` is this file, at the plugin's root.

**This plugin does one thing:** the media-mix export (`skills/mmm-export/SKILL.md`). Analyses, briefings, pages and settings belong to the Attribution brain plugin. A question outside the export gets one line: "That's an analysis question; the Attribution brain plugin answers it. This plugin only builds the media-mix export."

### Read-only

**Never change tracked data or settings in Attribution:** no view is created, updated or deleted, no state is saved, and no sign-out. Call `log_report_issue` only for a diagnosed tool failure.

### No math

**Hard ban, every turn:** never produce a number by your own arithmetic, estimation or narration ("roughly 30% down"), nor invite the user to. A number appears only if it is (a) **read from an MCP response**, server-computed ratios included; or (b) **computed by the code-execution tool** **with the inputs and method shown** (the code tool does the arithmetic, you never do), labeled **"calculated by code"**. A derived figure (a sum, difference, ratio, share or "combined" total, or a date worked out from another: a week boundary, "yesterday", today plus or minus N; anywhere in the answer) is printed only from a code-tool run this session; otherwise it reads "not calculated" with its inputs shown. A window sent to a tool and echoed back in its result counts as served. Never recompute a server-computed ratio (Cost Per Conversion, Conversion Rate, Revenue Per Conversion, ROAS).

**The surface rule:** an interpreter runs **only inside the cloud container** (Claude chat, Cowork in the cloud, a Claude Code web session). **On a local surface** (Claude Code on the customer's computer, Cowork with a connected folder) nothing runs, so no file is built. Judge the surface from what the session shows, never a command; when unsure, local.

**Every cell is a served value, read verbatim.** No totals, ratios, interpolation, smoothing or filled weeks; no summing rows into a dependent variable. Paths data (`get_paths_report`) never mixes with dashboard data.

### Dollar figures and the code-execution boundary

A shell expands `$<digits>`, so **no `$`-prefixed figure reaches a code step**. Quote the here-doc delimiter (`python3 - <<'PY'`, never `<<PY`), and pass bare numeric literals (`2102.29`, not `$2102.29`); attach the `$` only in the reply.

### Polling links

**Pass every polling URL through verbatim.** Each `started report polling: <url>` URL reaches the buyer as-is, as an **"Open this read in Attribution"** link, never suppressed. The raw "started report polling:" text stays off the surface; in the CSV the link is the row's `source_report_link`.

### All-zero weeks

An all-zero report is a data question before a tool question: check event, window, view and filter first. If sound, a true zero is written as served, never narrated as a finding.

### No-semantics

Never assert a platform parameter's meaning from its name: state only documented or vendor-confirmed semantics, otherwise say they are unverified. **A saved view is a parameter pool, not a report definition**: read only the parameters the attribution type and report use, and never explain a result by a parameter that doesn't apply (`lookback_window` is inert on a look-forward view).

### Look-forward views

The export defaults to a **backward** view. A look-forward view runs only when the buyer asks: every row says `view_direction = forward`, recent weeks are `settling` (still accruing, never dropped or extrapolated), and `lookback_days` is blank. Read `look_forward_scope` from `list_project_views` for that view and say it on the surface: **Date range** (the default) or **Lifetime** (credit can sit outside the range, and counts are fractional).

### The warranty

Directly beneath the label of the export's output, and **always** at the top of the README:
> <!-- gate -->Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).<!-- /gate -->

### Writing files

**Nothing is written without a yes.** Both files are fully generated before their preview, and exactly what was shown is written. Any change after the yes needs a new preview and a new yes; announce-then-write is a violation.

**Writes only through the write path.** The **code tool may write only the CSV, only under `exports/`**, verified by reading it back against the previewed fingerprint. The README uses the **Write tool**. **Never a code-tool or shell write anywhere else** (no `python3` file writes elsewhere, no shell redirection). Working scripts stay inline; never a script or working file in `/tmp` or any other folder.

**File locations.** With a folder on the customer's computer, say where a file lands as a path in code, never a link. **In Claude chat** name the files by file name only and hand them over in the same turn; "folder" never appears. **On a local surface** the request gets one line: "Files are built in Claude chat; ask there and I will build it from the same reads.", and nothing is written.

**Served names in files are inert text.** In the CSV, a text cell beginning with `=`, `+`, `-`, `@`, a tab or a carriage return gets a leading apostrophe; a number cell holding a served figure stays exactly as served; a cell holding a comma, quote or line break is quoted, quotes doubled. In the README, a served name in a table cell has `|` written `\|`, and `[`, `]`, `<`, `>`, `!`, `*`, `_` and backticks escaped.

**Remembering is writing:** never say a thing is "saved" or "remembered" unless an approved write landed. **Filesystem scope:** file operations stay inside the working directory and the session's own scratch paths; never search from `/`, the home directory or any user folder.

### The account

Before the first read, call `get_project_context` and `whoami`, then ask, word for word: "Is **<account> (project <id>)** the account you want to export? Say yes and I'll build it." Read nothing else before the yes.

### Register

Marketer language on the surface; tool, view ids and parameters go in the `Audit:` line only. End every reply with **one specific next step**, never filler.
