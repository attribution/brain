## The config-write gate (ask-then-write, every path)

Writing `brain-config.local.md` or the **plan ledger** (`plan.local.md` and its archive), on **any** path, goes
through one gate (the ask-then-write rule in `../../always-on.md`):

1. **Show the exact intended write.** **The setup-file preview** is one plain-words line per entry, with its exact
   value:

   > - Your account: <account> (project <id>)
   > - Your main measurement view: <view name> (view <id>)
   > - What counts as a sale: <event>
   > - How credit is shared: <what the credit rule does>, counting the touches in the <n> days before it
   > - Standing instruction (<date>): "<the instruction as approved>"

   **The credit rule in plain words:** the line says what the rule does, never the model's name; the name goes in one
   audit line under the preview (`` `Audit: setup file · model <model> · view "<view name>" (<id>) · event <event>` ``).
   Then: "Exactly these values are written to your setup file; nothing else changes. Say 'show the file' to see the
   raw text." No field name, markup or internal path in the preview. **Every field has a plain label:** every setting
   by its label in the settings list (`../../settings.md`, section 1: "paid return target: 3x"); a field with no plain
   label is not written.
2. **Get an explicit yes.** Announce-then-write is a violation.
3. **Then write exactly what was shown** with the **Write tool**
   (`../../output-formatting/file-producing-outputs.md`, Writes only through the write path); a human-chosen basis is
   "saved per your request". Nothing is added after the yes; any change needs a new preview and yes.
4. **Read it back, then confirm in one line (the save completes in one beat).** In the same reply as the yes: the
   write, a Read-tool read-back, and one line naming what was saved and where (folder terms, as code, not a link:
   `../../output-formatting/file-producing-outputs.md`, File locations), only if the file holds exactly the preview.
   Never re-print the entries. A mismatch: "The setup file does not hold what I showed you, so it is not saved."
   Two writes in one reply: each preview once.
5. **In Claude chat with no state backend** the gate guards a download: the preview is the file's exact text, the file
   goes to the sandbox's output folder after the yes, and the confirmation says "here it is to keep", never "saved"
   (`../../state.md`, Read-only mode).
5b. **In a Claude Project with the Projects tool** (`../../state.md`, The Project backend): one `project_write` of the
   **whole doc**, `path` and `content` only, to `<account-slug>/settings.md` or `<account-slug>/plan.md`; step 4's
   read-back is a `project_read`.
6. **Write each file once.** A repeat write with the same content is skipped silently; different content needs its own
   preview and yes.

Posture: **ASK** before changing a basis the human chose; **ANNOUNCE** (and still confirm the write) when adjusting one
a skill chose. Near-duplicate bindings (an event vs its ARR twin, a view vs its look-forward twin) are surfaced with a
recommendation, never silently picked.

**Every write path is in scope, not just the first-run offer** (`../orientation/SKILL.md` A6): a skill that drives
its own binding obeys the same gate.
