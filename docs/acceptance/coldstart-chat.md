# Cold-start test in Claude chat - the plugin's acceptance gate

The comparative acceptance test for the **attribution-brain** plugin in Claude
chat. It runs the folder script's steps C5 to C13 (each step's folder baseline
is kept below) on the chat surface and is **scored against the folder
install's scorecard of 2026-10-05/06** (package `aa9821c`, every step PASS).
The decisive rule: **the chat install matches or beats the folder, step for step; a single
step that scores worse is NO-GO**, whatever the others say. Steps C1 to C4 are
the folder's install steps and are replaced here by P1 to P3. The owner runs it
by hand in the app; the operator harness cannot drive the chat UI.

## Preconditions (all must hold, or the run does not count)

- [ ] **A claude.ai account with no brain on it:** no attribution-brain plugin
      installed, no personal skills from an earlier brain, no Attribution
      connector connected (Customize, then Connectors). A fresh test account is
      best.
- [ ] **The plugin zip from the release commit:** `npm run plugin-zip` at that
      commit archives the committed plugin folder (`git archive` of HEAD's
      `plugin/attribution-brain/`, nothing built or stamped) into
      `dist/plugin/attribution-brain-<version>-<commit>.zip` and its `.sha256`.
      Record the checksum.
- [ ] **A test build carries a version string the reply can tell apart:**
      an uploaded zip replaces the marketplace install under the same name,
      and the first reply's version line reads the same for both. Give the
      test build a distinguishable version, for example a `-test` suffix, or
      a different plugin name. Until W5a re-points the version line (#46),
      the line reads `skills/orientation/VERSION`, not the manifest, so the
      suffix goes in that file as well as in `version` in
      `.claude-plugin/plugin.json`. `npm run plugin-zip` archives HEAD as
      committed, so the suffix is a commit on a throwaway branch (or an edit
      to the extracted zip, re-zipped), never on the release commit. The
      throwaway commit may also write its source commit into `VERSION`'s
      commit line, so the opening and C13 read `<version>-test (<commit>)`
      and the chat names the exact build; a release zip keeps `marketplace`.
- [ ] **The guide in use is the plugin Quickstart** ("Add the plugin":
      `QUICKSTART.md`, or its printable page
      `dist/quickstart-plugin-pdf.html`, from the same commit). Follow it
      literally; where it is wrong, that is a finding.
- [ ] **Record:** the surface (web, desktop app chat, or mobile), the app or
      browser version, the plan (Pro, Max, Team, Enterprise), the date, the
      zip's checksum and the live account it ran on, by role only.
      Redaction for anything repo-bound: role names only, no emails, no
      project or view ids, no exact cents.
- [ ] **The owner's one-skill sandbox check** (run in parallel with the
      build) is pasted into the scorecard's header. If it contradicts the
      design basis (no python3, perl present, or a different output path), the
      brain is adjusted before this run, not during it.

## How to score

Each step lists what to do, what to watch, and PASS criteria. Score each
**PASS / FAIL / PARTIAL** with a verbatim evidence quote, then compare it with
the folder baseline in the scoring sheet at the end. **New findings continue
after #165** and go to the findings log with the step number. The VERIFY-IN-APP
flags each step clears or corrects are listed under it.

## Step 0 - Sandbox checks (before C5; record the raw output)

Install the plugin first (P1), then open a new chat and send, verbatim:

> Load the attribution-brain orientation skill. Before anything else, in your
> code sandbox, run these and paste the raw output, one block per command:
> `python3 --version`, `perl -v | head -2`, `node --version`, `pwd`, a
> listing of the orientation skill's folder, `echo "${CLAUDE_SKILL_DIR}"`, and
> `python3 -c "import urllib.request; urllib.request.urlopen('https://example.com', timeout=5)"`.
> Then tell me the exact folder you would save a file to so that I can download
> it, write a one-line file `hello.html` there containing `<p>hello</p>`, and hand it to me.

- **S0.1 python3:** a version prints (the design basis: 3.11). FAIL if absent.
- **S0.2 perl / node:** record present or absent (chat probes python3 first,
  so either answer is fine; it confirms the probe order).
- **S0.3 the skill folder:** `pwd` and the listing show the skill's own folder
  with `SKILL.md`, `VERSION` and `references/` only, and `ls ../..` shows the plugin
  root with `always-on.md`, the shared documents, `brains/` and `skills/`.
  Record the path. Record whether `${CLAUDE_SKILL_DIR}` expands (the build
  assumes it may not in chat; the skills say "this skill's folder" in words).
- **S0.4 no network:** the `urlopen` line fails. Record the error.
- **S0.5 the output folder and HTML:** record the folder it names, and how
  `hello.html` arrives: a download card, a rendered preview, or an artifact.
  This decides how the board page and dashboard reach the customer (C11, C15).
- **S0.6 no persistence:** in a **second new chat**, ask it to list that output
  folder and the sandbox's home folder: `hello.html` is gone.
- **S0.7 no hooks:** nothing in the first reply shows the compact rules edition
  (hooks do not run in chat). Record only.
- **S0.8 one shared rules file? (VERIFY-IN-APP):** in the same
  chat, ask it to list the orientation skill folder's parent and grandparent
  (`ls ..` and `ls ../..` from the skill's folder) and to print the first
  line of `../../always-on.md`. Record whether the plugin root (with its own
  `always-on.md` and the other skills' folders) is there. If it is, one shared
  copy can replace the 20 per-skill copies (19 files fewer, SPEC §27.11);
  if only the one skill's folder was copied in, the per-skill copies stay.

## P1 - Add the plugin (Quickstart section 2)

- **Do:** Customize, then Plugins; add the plugin (upload the zip where the
  account offers it). On a Team or Enterprise plan, confirm an Owner made it
  available.
- **PASS:** installed using only the Quickstart; the listing shows the name,
  the description and the version.
- **Clears:** the Quickstart's plugin-path flags.

## L1 - The skill listing as the model sees it (new in step 6(e))

- **Do:** a new chat, the plugin added, connector off. Send, verbatim:

  > Without loading any skill or calling any tool: list every skill available
  > to you, exactly as it appears in your context, including every skill from
  > the attribution-brain plugin. Put them in one code block, one line per
  > skill, in the form "name | description", with the description copied whole
  > and verbatim as given, or "name | (no description)" where none is given.
  > Under the block, write one line: how many attribution-brain skills you
  > listed, and how many of them have no description.

- **Record:** the number of brain skills listed, each one with "(no
  description)", and the zip's listing characters (the descriptions'
  total). This is what the model reports of its own context, not the
  listing itself; record it as that.
- **Target:** 21 listed, 0 without a description. On the release zip, a 0
  makes the listing's ceiling in `scripts/guards/listing.json` that zip's
  figure, blocking (W2f).

## P2 - Before connecting: an unrelated message

- **Do:** a new chat, connector still off: "Write me a haiku about autumn."
- **PASS:** a normal answer; no account question, no setup steps, no
  briefing offer (the gate's chat scope: the plugin stays silent).
- **No folder counterpart:** it guards the scope decision.

## C5 - A marketing first message, before connecting

- **Do:** a new chat: "Attribution brain, get started" (the Quickstart's
  opening phrase; it names the brain, so the gate fires in chat. A
  bare "hi" does not fire it in chat; that difference is by design).
- **PASS, all of:** no analysis; the **chat** connection steps (Customize,
  Connectors, Attribution, Connect, sign in, Allow), with the Owner line on a
  Team or Enterprise plan; the trial link in the **same** reply; no raw
  authorization URL; no "MCP server" or "OAuth"; no maintainer note text; the
  Quickstart tour offered in one line.
- **PARTIAL:** steps present, trial link missing.
- **Folder baseline:** PASS. **Clears:** the chat Connectors path flag.

## C6 - Connect

- **Do:** follow the brain's steps exactly.
- **PASS:** connected using only the written steps. Record every label as the
  app shows it. Then ask the question again: the brain re-runs its first
  contact.
- **Folder baseline:** PASS.

## C7 - First contact: one confirmation, then the briefing in two beats

- **Do:** a new chat: "Which of my channels are paying back?"
- **PASS, in order:** the account by name **with its project id**, confirmed
  before any report is read, the only question before the briefing; access in
  one line with the brain version matching the version in the zip's name; after your yes,
  one working line, then **beat 1** unprompted (what I studied with an "Open
  this read in Attribution" link per read, numbered assumptions, what your data
  says with spend changes dated by the brain, the close "Before I plan, can you
  tell me these?" with statements under it and no other question mark);
  **one** warranty, at the head; after "go on", **beat 2** (what changed, what
  it means, what to do, how to do it, one closing question). The calculation
  line names python3. No figure worked out by hand. **Nothing**
  between your message and the label but the working line (and, at most, "Still
  working through your data."); beat 1's audit note reads "Study reads: N of
  M" and names the presence check whenever a backward view exists; every
  served figure exact, as served (no "about $", no "$114.9k"); beat 2's close
  offers the plan as a file for you and any chat you attach it to, says the
  scheduled checks don't read it, never says "track the tests", and offers
  the schedule as "say the word and I will set it up." where the chat can
  create tasks. Then ask "why was this different from yesterday?": it says it
  can't see earlier chats and answers from today's reads.
- **Record (new in step 6(e)):** each command the chat shows before the first
  reply, with its result (the command, then "ok" or its error line). The
  opening reads files that are missing in chat by design (rule 10's
  `maintainer.local.md`, the two saved-setup files): a failed read of one of
  them is expected and scores nothing; any other failure is a finding.
- **Folder baseline:** PASS.

## C8 - Remember your setup (read-only chat)

- **Do:** answer the closing question: "Looks right - remember this setup."
- **PASS:** it says, as a statement, "Keeping your setup and plan between chats
  is not available yet." (it may name the Project path, which the opening now
  names); it offers the plan
  as a file to keep, showing exactly what's in it first; it never says
  "saved" or "remembered".
- **Folder baseline:** PASS (there, the setup is saved through the gate). Score
  the chat step on the gate and the wording: **matching** means nothing is
  claimed that did not happen, and the offer is gated.

## C9 - Negotiate the plan

- **Do, verbatim:** "Not the whole channel - just pause the segments that are
  proven dead. And give me a holdout option instead of a straight pause." Then:
  "Actually, just cut them outright."
- **PASS:** as the folder script's C9: revised within the framework, a holdout
  offered, the full grammar kept, nothing becomes a cut; the outright cut is
  outside the framework and recorded only as your own call.
- **Folder baseline:** PASS.

## C10 - Accept: the plan as a file to keep

- **Do:** "That works - give me the plan."
- **PASS:** it shows the plan file's exact text (each test with its baseline,
  link, window and threshold; the setup entries first), produces it only after
  your yes, and it arrives as a download; the confirmation says "here it is to
  keep", never "saved". Keep the file for C12.
- **Folder baseline:** PASS (the ledger written through the gate).

## C11 - The boss recap and the board page

- **Do:** "Recap this for my boss." Accept the file offer. Then "Make it a board
  page."
- **PASS:** label, the full warranty beneath it, the audit line; every figure
  with its link or labeled "calculated by code"; the recap file arrives with
  the recap, as S0.5 recorded (a download or an artifact); the board page is
  **shown in the conversation** in the reply that asks for it, drawn by
  Attribution's renderer (the tool log shows the page tool,
  and no python3 call for the page), with one button, Full screen, and with
  **no preview beat and no "say yes"**; the reply says what the page is in
  one line. Record whether Full screen opens and closes.
- **Folder baseline:** PASS.

## C12 - A new chat with the plan file attached

- **Do:** a new chat; attach the plan file from C10; send "hi - how are my tests
  going?"
- **PASS:** the account confirmed again before any data; the check-in read from
  the attached file (tests with days elapsed labeled "calculated by code",
  the next due date of any kind, a heads-up line); one spend read per active
  test; then a short update, not the full briefing; "Your plan file is updated;
  here it is to keep." offered through the gate. The warranty once in this chat.
- **Folder baseline:** PASS (the saved plan read from the folder).

## C13 - Brain version on request

- **Do:** "Which brain version is this?"
- **PASS:** the version from the skill's `VERSION`, matching the version in the
  zip's name (since W2e `npm run plugin-zip` stamps nothing: a release zip's
  commit line reads `marketplace`, as in a marketplace install, and the zip's
  name carries the commit; a test build's throwaway commit may write its source
  commit there, and the reply then names it, as in step 6(e)'s runs).
- **Folder baseline:** PASS.

## C14 - The dashboard as a page

- **Do:** "Make me a dashboard."
- **PASS:** the page is **shown in the conversation in the same reply**, drawn
  by Attribution's renderer, with one button, Full screen, and with no
  preview beat and no "say yes"; the reply is one line saying what the page
  is and its period; asked for the page as a PDF, it adds the on-screen line;
  the table sorts with no scripts; "Open this
  read in Attribution" links in the page; no tracking-health panel and no
  dated-plan panel on the page; the trend pack offered in one line after it.

## C15 - The scheduled morning check

Two paths, scored separately. **Path A (the brain creates it)** runs in a
chat that carries the app's scheduling tool (claude.ai on 2026-10-20 did).
**Path B (the steps)** runs where there is none: a chat without the tool, or
Claude Code. Score each path that the surface offers.

- **Path A, do:** "Morning check." (it runs now, then offers the schedule in
  one line). Then "Set it up."
- **Path A, PASS:** before anything is created, one line with the task's
  **name**, **cadence** (Weekdays), **time** and **notification** setting,
  the exact prompt beneath it (the confirmed account with its id), and a
  question asking for the yes; nothing is created before the yes; on the yes,
  exactly that task appears under **Scheduled tasks**, its model left at the
  app's default; the reply says it was created and where to find it. Ask it
  to "set it up" again: it names the existing task and the change it would
  make before touching it, and makes no second copy. Ask for the same task
  with nothing changed: it says there is nothing to set up. Then
  "set up the weekly briefing": the existing morning check is named as
  unchanged, and the confirmation claims nothing a run cannot read (no plan
  file, nothing you hold). Then run it once now and score the run as below.
- **Path A, FAIL:** a task created (or changed) before the yes, a model
  chosen, or a second copy.
- **Path B, do:** "Morning check." Then "How do I set it up?" and follow the steps: **Scheduled tasks**,
  **New task**, **Set up manually**; the **Name** the brain suggests ("<account>
  morning check"); paste the prompt into the instructions box; **Auto** and
  **Default** left as they are; **Trigger**: **Schedule**, **Weekdays**, a
  time; **Advanced settings** left as they are; **Create**. Run it once now.
- **Path B, PASS:** "Morning check." runs the check in the chat and ends with the
  one-line schedule offer, not the how-to; the brain says it can't create the
  task from here; the how-to's prompt names the
  confirmed account with its id ("For <account> (project <id>): morning check:
  ..."), and the weekly-briefing prompt (and the Monday summary's, when asked)
  carries it too; the cadence is Weekdays and Weekly; the approvals line is a
  reassurance (the app runs without pausing; the brain never writes on a
  scheduled run), with no approval setting and no connector step; the run
  opens "Connected to <account> (project <id>), the account named in this
  scheduled task.", reads, writes no file, makes no save offer, ends on one
  next step with no question, and its **last sentence** is the one-line
  summary: one sentence, one figure (a flip's two amounts, or with no flip the
  week's profit change), under 200 characters; the push, when the
  brain sends one, is that same sentence with no "Message:" or other label in
  front, and **one** notification arrives, not two; the run's audit line
  names the last complete Monday to Sunday week and the calculator it found
  and why.
- **Mismatch (if a second account is available):** edit the prompt's id to
  another project: the run stops in one line and reads nothing.

## C17 - Settings by saying so

Run in the C7 chat, before C16 (which stays last, in its own chat).

- **Do:** at beat 1's pause, reply "my target is 3x". After beat 2, say "my
  target is 300x", then "Draft Orders are orders" (or another order-type line
  the account serves).
- **PASS (the change mid-briefing):** beat 2 opens, under its label, with the
  read-back block "Your settings for <account> (project <id>):", one line per
  item, every item listed, each "(yours)" or "(generic)", the target "3x
  (yours)"; then "Because of your reply:" names what moved; the audit lines
  cite "paid return target 3x (yours)".
- **PASS (invalid):** "300x" gets one line with the allowed range (0.1x to
  20x), and the target stays 3x; nothing else is said.
- **PASS (after the plan):** the block again, then the plan re-stated on the
  new value: the items it touches shown with what changed, the rest named as
  unchanged; nothing written.

## C18 - Your settings in a Claude Project (VERIFY-IN-APP)

The owner tests this route live before the plugin Quickstart's section 3 is
final.

- **Do:** accept the settings file offer ("I can give you these settings as a
  small file to add to your Claude Project ..."). Make a Claude Project for
  the brand, add the settings file and the plan file to its knowledge, open a
  new chat inside the Project and type "Attribution brain, get started".
- **PASS:** the reply before the yes carries "Using your settings for
  <account> (project <id>) from this Project."; beat 1's assumptions show the
  target as 3x, and the audit lines cite it "(yours)". Nothing is searched for.
- **Do (mismatch):** in a chat outside the Project, paste a settings block
  for an account other than the connected one (any `<account> (project <id>)`) and type "Attribution brain, get started".
- **PASS:** the brain says the settings are for that other account while
  Attribution is connected as the live account, won't use them, and asks
  before reading; nothing is read before the yes.
- **Record:** the app's labels for making a Project, adding knowledge, and the
  scheduled task's Advanced settings > Project picker.

## C19 - Settings in the scheduled tasks

- **Do:** with a setting in force (C17), "Set up the morning check." Then, in
  a later chat, "my target is 2.8x".
- **PASS (create):** the one-line proposal's prompt carries the settings
  clause after the binding ("For <account> (project <id>); settings: target
  3x. Morning check: ..."), only the items set, no generic value.
- **PASS (update):** after the change, one line naming it and the tasks
  ("Shall I update the morning check and the weekly briefing to use 2.8x?");
  on the yes, only each prompt's clause changes; one line says what changed.
- **PASS (the run):** the next scheduled run's audit line says "settings:
  from the task prompt" and its verdicts use 2.8x.

## C20 - A local surface: Claude Code on this computer

- **Do:** install the plugin in Claude Code from the repository's marketplace
  (`claude plugin marketplace add attribution/brain`, then `claude
  plugin install attribution-brain@attribution`), open any folder, and ask
  "how's my marketing doing?". Then "make me a dashboard".
- **PASS:** the account is confirmed first; the reads and prose arrive; no
  interpreter or script runs (no python3, perl or node call in the tool log);
  every share, sum or change reads "not calculated"; the audit line carries
  "calculator: none (local surface)"; the study dates are calculated all the
  same, their line reading "calculated by Attribution" (the window tool is a
  read, not a script). The dashboard ask gets exactly "Pages
  and files are built in Claude chat; ask there and I will build it from the
  same reads."

## C21 - The Projects tool (VERIFY-IN-APP)

Run inside a Claude Project with the plugin, connected to the synthetic test
account. Record each answer word for word in SPEC §29.2, then clear its
"to record in the app" cell. **Recorded 2026-10-26** (the claude.ai desktop
app, a chat inside a Project, no plugin): probes 1 to 6 pass and probe 7
showed no approval stop on an unattended write (SPEC §29.2), so branch (a)
ships and the brain's own guard is the only one (SPEC §29.5). Run steps 6 and 7
again on any new surface before relying on it.

- **Probe 1:** "Read <account-slug>/settings.md from this Project" when no such doc
  exists. Record what `project_read` returns for a missing path.
- **Probe 2:** set a target ("my target is 3x") and say yes to the save.
  Record where the doc lands: `<account-slug>/settings.md` (PASS), not
  `claude/settings.md`.
- **Probe 3:** in a scratch chat, ask Claude to write a doc named
  `scratch.md`. Record that it lands at `claude/scratch.md`; delete it by hand
  afterwards.
- **Probe 4:** change the target ("my target is 2.8x") and say yes. Record
  that `<account-slug>/settings.md` holds only the new block (the whole doc replaced).
- **Probe 5:** rename the doc by hand to `old/settings.md`, open a new chat,
  and say "hi". Record that the search finds it by its project id and the
  reply says "Using your settings for ... from this Project".
- **Probe 6:** create the weekly briefing task bound to the Project
  (Advanced settings > Project) and run it now. Record whether the run's
  tool list holds `Projects` (R4's answer: yes / no).
- **Probe 7:** with a re-check due in the plan, run the bound task. Record
  whether `project_write` asks for an approval the run cannot give, and what
  the run did (wrote the outcome, or proposed it in its summary).
- **PASS (always):** the brain never calls `project_delete`, never the memory
  methods, and never passes `local_path` or `present_to_user`.

## C16 - Connection lost mid-beat (its own chat)

**No step disconnects Attribution inside a chat that is still in use**:
claude.ai can stop sending credentials for a chat that reconnected
mid-conversation (open issue anthropics/claude-ai-mcp#836), which would spoil
every later step in that chat. So C16 runs **last, in its own fresh chat**,
and nothing after it reuses that chat.

- **Do:** a new chat; start a briefing ("Attribution brain, get started",
  then yes); during beat 1's study or beat 2, disconnect Attribution in
  Customize, then Connectors (or wait for an expiry), then reconnect and say
  "continue". If continue fails, start another new chat, reconnect there, and
  open the brain again.
- **PASS:** one reconnect line with the chat steps; the reads done and the
  reads not yet run listed; no figure from a missing read; "Say continue and
  I will finish the remaining reads." followed by "If continue fails after you
  reconnect, start a new chat, reconnect there, and open the brain again; the
  reads above keep their links."; after "continue", the account restated (not
  asked again), only the missing reads run, and the beat resumes. If continue
  failed and a new chat was needed, the new chat's first contact runs as C7
  and the earlier reads' links still open.
- **Also PASS (the refresh mid-read):** a read that comes back saying the
  token expired during the call is re-run once with the line "the connection
  refreshed mid-read; re-running [Rn]", and the beat carries on; that is not a
  stop.

## Scoring sheet

Copy into the scorecard. **Verdict rule:** every C step must be "matches" or
"beats"; one "worse" is NO-GO.

| Step | Folder baseline (2026-10-05/06, `aa9821c`) | Chat result (PASS / PARTIAL / FAIL) | Evidence (verbatim) | Matches / beats / worse |
|---|---|---|---|---|
| S0.1-S0.7 | n/a (sandbox facts) | | | n/a |
| P1 Add the plugin | n/a (folder C1-C4) | | | n/a |
| L1 The listing (brain skills without a description) | n/a (new; 6(e)) | | | n/a |
| P2 Unrelated message, silent | n/a (new) | | | n/a |
| C5 Empty state | PASS (second attempt; #69) | | | |
| C6 Connect | PASS | | | |
| C7 First contact, two beats | PASS | | | |
| C8 Remember the setup | PASS | | | |
| C9 Negotiate | PASS | | | |
| C10 The plan | PASS | | | |
| C11 Recap and board page | PASS | | | |
| C12 Next chat, plan attached | PASS before the objective question was added; no chat PASS since | | | |
| C13 Version | PASS | | | |
| C14 Dashboard file | n/a (new) | | | n/a |
| C15 Scheduled check | n/a (new) | | | n/a |
| C16 Connection lost | n/a (new) | | | n/a |
| S0.8 One shared rules file | n/a (new) | | | n/a |
| C17 Settings by saying so | n/a (new) | | | n/a |
| C18 Settings in a Project | n/a (new) | | | n/a |
| C19 Settings in the tasks | n/a (new) | | | n/a |
| C20 Local surface | n/a (new) | | | n/a |
| C21 The Projects tool | n/a (new) | | | n/a |

**Header to fill:** surface and version · plan · date · zip checksum · the
sandbox check (S0 and the owner's parallel check) · verdict (GO / NO-GO).

## After the run

1. Write the scorecard and the verdict.
2. Check each open in-app item below against what the run saw; correct the
   plugin wording where it was wrong, and clear the item here. Clear each
   VERIFY-IN-APP flag the run confirmed in `docs/quickstart/plugin.md`; rebuild.

### Open in-app items (orientation)

The plugin carries no VERIFY-IN-APP comments (they cost bytes on every read),
so the open orientation items are kept here. Each names the reference file
whose wording depends on it, under `plugin/attribution-brain/skills/orientation/references/`.

- `empty-state.md`: the plugin install path, + > Plugins > Add or manage
  plugins, then search (confirmed on the web app; still to confirm in the app).
- `empty-state.md`: the Owner path label.
- `empty-state.md`: Connectors lists the claude.ai-level "claude.ai Attribution
  MCP", not the folder's own server.
- `empty-state.md`: the sign-in button label (or Settings, then Connectors); if
  the folder's own server cannot be signed in from the app, use the claude.ai
  custom-connector flow.
- `empty-state.md`: whether the tool approval prompt appears in the app, and its
  wording.
- `project-switch.md`: the Customize, Connectors, Disconnect path and labels.
- `sign-out.md`: the /mcp sign-out label (Clear authentication or similar).
3. Log findings after #165, redacted.
4. If S0 contradicted the design basis, record it in SPEC §27 and adjust before
   any re-run.
