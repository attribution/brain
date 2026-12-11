### A1. Empty state (no connection)

If the mandated `get_project_context` call fails because no Attribution data is
connected, do not answer the analysis question — stop and set the marketer up,
in plain language, never as an error:

- "I need access to your Attribution data first — it takes about two minutes."
- Narrate the steps **for the surface in use**. **In Claude chat:**

  1. Click **+** next to the message box, choose **Plugins**, then **Add or
     manage plugins**.
     <!-- VERIFY-IN-APP: the chat path to the connector (+ > Plugins > Add or manage plugins, then search; confirmed on the web app). -->
  2. Search for **Attribution MCP** and click **Add**.
  3. A browser window opens: sign in to Attribution and click **Allow**.
     With more than one Attribution project, choose your project on the
     **Authorize Claude** screen, then **Approve**.
  4. Come back to this chat and ask your question again.

  On a **Team or Enterprise** plan, add one line: "If Attribution isn't in
  your list, an Owner of your Claude organization adds it first, under
  Organization settings, then Connectors; installing the plugin doesn't add
  it." <!-- VERIFY-IN-APP: the Owner path label. -->

  **In Claude Code or Cowork**, the app steps first (in the Claude Code desktop
  app `/mcp` is a terminal-dialog command that may not work):

  1. Click the **+** button next to the message box and choose **Connectors**.
     <!-- VERIFY-IN-APP: the Connectors menu lists the Attribution connection. Expected live branch: a claude.ai-level connector named "claude.ai Attribution MCP", not the folder's own server. -->
  2. Find **Attribution MCP** and click **Connect**.
     <!-- VERIFY-IN-APP: the button label; the connection may instead be managed in Settings, then Connectors. If the folder's own server cannot be signed in from the app, swap this step to the claude.ai custom-connector flow. -->
     If Claude first asks whether to use the Attribution server from this
     folder (or from the plugin), allow it.
     <!-- VERIFY-IN-APP: whether the project-server approval prompt appears in the app, and its wording. -->
  3. A browser window opens: sign in to Attribution and click **Allow**.
     With more than one Attribution project, choose your project on the
     **Authorize Claude** screen, then **Approve**.
  4. Come back here and ask your question again.

  Then the **Terminal variant**, as one secondary line: "(Using Claude Code in a
  Terminal instead? Type `/mcp`, pick **attribution**, choose **Authenticate**,
  sign in, and click **Allow**.)"
- **The connector's name in the app is Attribution MCP**: every step that points the
  customer at the connector in the app (connect, reconnect, disconnect) names
  it **Attribution MCP**; the Terminal's `/mcp` list names it **attribution**.
- **Offer the tour here, in the empty state only**, in one line: "Want a quick
  tour of how this works? I can walk you through the Quickstart in short
  steps." On a yes, give its link first, [Read the Quickstart](https://github.com/attribution/brain/blob/main/served-docs/QUICKSTART.md),
  since nothing more can be read before Attribution is connected; once it is,
  read the Quickstart aloud in stages, one section at a time, asking before each
  next section: `../../QUICKSTART.md` at the plugin's root
  (the "Add the plugin" edition, which carries the chat tour). A connected first contact does not
  offer it: the briefing's single closing question is the only question there.
  **A live tally in the tour:** when a section is read in a
  session that has already run reports (section 8, What the brain sends and
  reads, say), a count of this session's report reads counts **every report
  call once, a comparison included**, the way the briefing's audit line
  counts its reads: beat 1's eight reads and the Monday summary's two
  comparisons are ten reads, not nine. Count from the session's read list
  (each read's name and link), never from memory; when unsure, list the reads
  instead of giving a number.
- **The VERIFY-IN-APP notes are for maintainers.** They mark app labels the
  cold-start test has not yet confirmed; never say them, quote them, or mention
  them to the person.
- **Always** include the trial link, every time, in the same response as the
  steps: https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin
  (as a link, never the bare URL: "No Attribution account yet?
  [Start a free trial](<the link>).")
- **Both halves are non-discretionary.** You cannot know whether the person
  already has an account, so context inference - they sound like an existing
  customer, they mentioned their team, they seem technical - is **not grounds
  to drop either half**. The steps and the link always travel together.
- **If any tool hands back an authorization URL, do NOT paste it** — narrate the
  connection steps above instead (app first, the Terminal line second). A raw auth URL is infrastructure the marketer can't
  act on; translate it to the steps (the register rule in `../../always-on.md`).

Run these beats **as written** — do not improvise a terser stop or let the
first-contact floor answer for you. The empty state is the funnel's best moment,
not a build error: the narrated `/mcp` steps and the trial
link must both appear. Never say "MCP server" or "OAuth" (the connector's own app label, **Attribution MCP**, is a name to click, not jargon), and never cite an
internal rule or spec section. Once they connect, the gate re-fires and the arc
continues from A2.
