## The config-write gate (ask-then-write, every path)

Resolving config is a **read**. **Writing** config — creating or changing
`brain-config.local.md`, on **any** path — is gated (the ask-then-write rule in `../../always-on.md`). So is writing the **plan ledger** (`plan.local.md` and its
archive, below): the ask-then-write rule reads "no config or plan file is written until...".
There is exactly **one** write gate, and every writer obeys it, no exceptions:

1. **Show the exact intended write.** Name the fields and the values you would
   save, in plain language (register — "your view, conversion event, and
   attribution model," not the raw field names). **The setup-file preview** is one plain-words line per entry, each with
   its exact value:

   > - Your account: <account> (project <id>)
   > - Your main measurement view: <view name> (view <id>)
   > - What counts as a sale: <event>
   > - How credit is shared: <what the credit rule does>, counting the touches in the <n> days before it
   > - Standing instruction (<date>): "<the instruction as approved>"

   **The credit rule in plain words:** the preview line says what
   the rule does ("credit shared evenly across the touches that led to the
   order"), never the model's name (not "linear" on the
   preview); the model's name goes in one audit line under the preview
   (`` `Audit: setup file · model <model> · view "<view name>" (<id>) · event <event>` ``).
   Then one statement: "Exactly these values are written to your setup file;
   nothing else changes. Say 'show the file' to see the raw text." The raw
   file text (field names, code fences, comments) appears only when the
   customer asks for it. No snake_case key, no file-format markup and no
   internal path appears in the preview. **Every field has a plain label:** each entry the file holds has its own line, the
   account and the three basis entries as above and every setting by its
   label in the settings list (`../../settings.md`, section 1: "paid return
   target: 3x"); a field with no plain label is not written. The write itself is unchanged: the
   file holds exactly the entries the lines name. (The failure: a plain
   list, then the whole file with its field names and a
   repository path.)
2. **Get an explicit yes.** Announce-then-write is a violation: the buyer
   confirms before anything lands on disk.
3. **Then write exactly what was shown**, and attribute a human-chosen basis
   as such ("saved per your request"). The write is the preview: every entry
   is generated before the preview and nothing is added after the yes. Any
   change after the yes needs a new preview and a new yes. The setup file and the plan ledger are text files, written with the
   **Write tool** (`../../output-formatting/file-producing-outputs.md`, Writes only through the write
   path).
4. **Read it back, then confirm in one line (the save
   completes in one beat).** The preview is shown **once**, before the yes;
   after the write, confirm in one line what was saved and where, and never
   re-print the entries. The write, a read-back of the file with the Read
   tool, and that one line come in the same reply as the yes, never a second
   question to finish the save; the line comes only when the file holds
   exactly the previewed entries. A read-back that does not match is
   said plainly ("The setup file does not hold what I showed you, so it is
   not saved.") and nothing is called saved. When two writes are proposed in one reply (the setup
   and the plan, say), each preview appears once. Name the
   location in folder terms, as code, not as a link
   (`../../output-formatting/file-producing-outputs.md`, File locations).
5. **In Claude chat with no state backend** the gate guards a
   download instead of a write: the preview is the file's exact text, the file
   is produced in the sandbox's output folder only after the yes, and the
   confirmation says "here it is to keep", never "saved" (`../../state.md`,
   Read-only mode).
5b. **In a Claude Project with the Projects tool** the gate guards a write into the Project, as `../../state.md`,
   The Project backend, has it (the re-read before the write, one write per doc per save, the confirmation): the
   write is one `project_write` of the **whole doc**, with `path` and `content` only, to
   `<account-slug>/settings.md` (the setup entries and settings) or `<account-slug>/plan.md` (the plan), and the
   read-back of step 4 is the `project_read` after the write.
6. **Write each file once.** One yes, one write per file. A second
   write of the same file with the same content in the same reply is skipped,
   and the skip is not narrated; a write with different content needs its own
   preview and yes (step 3).

Posture: **ASK** before changing a basis the human chose; **ANNOUNCE**
(and still confirm the write) when adjusting a basis a skill chose. Near-duplicate
bindings — a base conversion event vs an ARR-variant twin, a base view vs a
look-forward twin — are always surfaced with the distinction and a
recommendation, never silently picked.

**Every write path is in scope, not just the first-run offer.** The first-run
arc's persist-offer (`../orientation/SKILL.md` A6) is the visible path, but a skill
that hits an unbound config and drives its own binding is **also** a write path
and obeys the same gate. If a
path can write config, it shows the write and waits for the yes.
