# Changelog

## Unreleased

## 1.6.0 (2026-12-11)

- **The brain is smaller, to fit the plugin size limit.** Winners worth scaling, the platform-numbers check, the
  keyword leak report, journey patterns, AI-assistant traffic, the recap and board page, and the hand-off list are no
  longer separate skills. Journeys, AI-assistant traffic, keyword waste and a recap are still answered, straight from
  your Attribution data under the same rules. The media-mix export is now its own plugin.
- **The Monday summary is retired.** "Monday summary", or an existing scheduled Monday summary task, now runs the
  morning check.
- **The brain starts on your first message.** Ask it anything, or just say hello, and it introduces itself, checks
  your Attribution connection and offers to begin; there is no setup step first.
- **No made-up maths.** Every figure the brain gives you comes from Attribution, from your settings, or from code it ran
  with the inputs shown. It no longer estimates, rounds a served figure, or describes a share in words ("most of", "about a third")
  when there is no figure behind it; where a calculation tool is not available, it says "not calculated" and shows
  the served figures side by side.
- **Dates come from Attribution.** Every analysis reads the study dates Attribution calculates (the study
  window, the period before it, the last 14 days against the 14 before, the same period last year, and the last six
  calendar months for payback and journeys), instead of working them out itself. Whether recent results have
  settled comes from Attribution or from code too, never from counting days by hand. Weekly pacing (last week against the
  week before) still picks its own two weeks, and says which.
- **B2B accounts get a stated sales-cycle default.** With no sales cycle saved, the brain uses a generic 90-day cycle
  and says so in every briefing: "Using a generic 90-day sales cycle; B2B deals often take longer. Tell me yours and
  I'll use it." Won-deal revenue is read from a view that counts only won deals when your account has one.
- **With no saved setup, the brain reads your default view and says which one,** in one line you can correct, and
  offers to save it after the first analysis.

## 1.5.0 (2026-12-09)

- **The brain's instructions no longer carry made-up example accounts or stores, or figures that read like an
  account's;** a figure in them only shows a format or a method. What it tells you comes
  from your account; the few fixed lines it writes (the connection line, the settings line, the save lines, a
  scheduled task's prompt) are stated as formats with blanks for your account's values.
- **A calculated figure is now labeled "calculated by code".** It used to say "the brain's
  calculation". The rule has always been that code does the arithmetic, from figures Attribution served, with its
  inputs shown; the new label says so. A figure Attribution's page or status tool works out says
  "calculated by Attribution".
- **The plugin is smaller, so it fits the Claude plugin directory.** The brain's rule documents (the shared
  documents, both brain configs and the skills' references, except orientation's) now come from the Attribution MCP
  (`get_brain_doc`), pinned to the plugin's version, instead of shipping as files. The Quickstart moved to the
  repository root; the tour gives its link and reads it once Attribution is connected. Nothing the brain says changes. Needs the Attribution MCP's `get_brain_doc` tool.
- **The plugin is now text only.** The page renderer no longer ships in the plugin: your pages, your study dates
  and each campaign's status word come from Attribution's own renderer, which the brain reaches through the
  Attribution MCP. The figures it is given are not stored.
- **Your study dates and status words are calculated on every surface,** in Claude Code on your computer and in
  Cowork with a connected folder too. The dates line in a briefing now reads "calculated by Attribution".
- **A page is shown in the conversation as soon as you ask,** with a button to show it full screen where your app
  has one. There is no preview and no "say yes" for a page any more, and nothing is written to your folder for it.
- **A page is read on screen.** A dashboard or a board page is shown in the conversation. The two page files and the
  PDF are gone: asked for either, the brain shows the page and says it is for reading on screen.
- **A read scoped to a channel or a campaign uses the kind Attribution's filter tree gives it,** not what the row is
  called, so a campaign that is a single filter is no longer refused and retried.
- **A forward report's header now names its look-forward scope,** and the brain reads it as a check on the view's
  setting, never in place of it.
- **Pages are no longer limited to Claude chat.** Asked for a dashboard or a board page in Claude Code on your
  computer or in Cowork with a connected folder, the brain now builds it there, and it is shown wherever your app
  shows pages. Files (a recap file, a hand-off list, the export) are still built in Claude chat.
- **A page arrives sooner.** Its data is sent to the renderer once, not twice.
- **If your Attribution connection does not have the page tools,** the brain says so in one line and says who can
  turn them on. If it cannot calculate your study dates either, it asks you to confirm the dates before reading.
- **Page files are no longer saved into your folder.** In a session with a folder, a dashboard or board page used to
  be written under your exports folder after a yes; it is now shown in the conversation. A page data file is no longer kept, so a page is rebuilt from fresh reads, not redrawn from a saved file.
- **Where the app you are using does not show pages,** the brain says so in one line and points you to Claude on the
  web or the desktop app.

## 1.4.4 (2026-12-03)

- **The brain can be listed in Claude's plugin directory.** It now ships only text, Markdown and JSON files and its
  page renderer, as the directory requires of a plugin from an organization it has not Verified.
- **Claude asks before the brain uses each Attribution tool, until you allow it.** The brain no longer pre-approves
  its own reads. To stop the asking, open the Attribution MCP's **Permissions** in Claude and set **Read-only tools**
  to **Always allow**; the Quickstart has the steps.
- **The plugin has the Attribution logo as its icon** in Claude's plugin directory.
- **The plugin's page says what it connects to, sends, saves and runs,** and links Attribution's privacy policy.
- **In Claude Code and Cowork, the brain's rules now load when its first skill runs,** as they always have in Claude
  chat. The plugin no longer runs a setup script when a session starts.
- **The free-trial and Quickstart links in the first replies are short links** ("Start a free trial", "Read the
  Quickstart"), not long web addresses.
- **The steps to connect Attribution in Claude chat follow the current app:** click **+** next to the message box,
  choose **Plugins**, then **Add or manage plugins**, search for **Attribution MCP** and click **Add**.
- **New warranty wording:** "Attribution is not responsible for recommendations made by the brain with AI. You can
  tune, test and validate the brain by saving preferences to a Claude Project or forking it from the GitHub repo," with
  the repo linked, in every analysis and on every page.

## 1.4.3 (2026-12-01)

- **The publisher is named Attribution, Inc.** The plugin's listing and its license now carry the company's legal
  name, and the README links to www.attributionapp.com.

## 1.4.2 (2026-12-01)

- **A later session on your computer says which account it is connected to before anything else.** In Claude
  Code, a session in a folder with a saved setup and a saved plan could open on the plan and skip the line that
  states the account. It now opens with the account, as every other session does.

## 1.4.1 (2026-11-25)

- **Figures in a PDF copy out as shown.** In a dashboard or a board page saved as a PDF, figures looked right on
  the page but could come out missing or wrong when you copied them, searched for them or gave the PDF to
  another tool. They now come out as printed.

## 1.4.0 (2026-11-24)

- **LinkedIn numbers can be checked against Attribution in the B2B brain.** Paste what LinkedIn reports and the
  brain finds your LinkedIn channel, as it already did for Meta, Google, TikTok and X.
- **"New here?" opens the guide itself.** The link in a new Project's first reply now goes straight to the
  Quickstart, not the repository's front page.
- **A missing view is fixed in chat.** When the brain needs a view you haven't picked yet, it asks you to name it
  and saves it after your yes, instead of pointing you at a file to edit.
- **Dollar amounts in the brain's rules reach it as written.** When you asked for an analysis in your own words, a few
  amounts in its rules, such as a $0.00 spend line, could arrive garbled. They now arrive exactly as written.

## 1.3.1 (2026-11-24)

- **What the brain may change, said plainly.** The data Attribution tracks and collects for you is never changed,
  by the brain or by the connector. The brain can change an Attribution setting, such as a saved setup, only after
  your yes, like every other write; today it changes none.
- **The plugin's description no longer says "read-only".** In Claude's plugin list it now says what the plugin is.
  What the brain never changes is in the Quickstart, under "What it will never do".
- **Nothing else changes in how the brain works.** The rest of this version is housekeeping in the brain's
  repository: working papers, old test records and internal tools left it, the tests were renamed by what they
  check, and the two per-brain tuning guides became one guide for anyone who forks the brain. Apart from the two
  lines above, the brain reads, says and refuses what it did in 1.3.0.

## 1.3.0 (2026-11-20)

- **Every analysis shows up in Claude.** The brain's skills now describe themselves in fewer words, so Claude
  lists all 21 with what each does. Before, three of them could appear by name only.
- **The first replies say the same thing every time.** The connection line, your settings line, the help line,
  the account question and the line that says what the brain is studying, and how long it takes, are said word
  for word, in Claude chat and in Claude Code alike.
- **A saved account opens straight away.** When your folder's saved setup names the account you're connected to,
  the first reply says so ("Connected to <account> (project <id>), the account saved in your setup.") and goes on, with
  no question to answer first.
- **Scheduled checks open with the account they're for.** A morning check or weekly briefing run from Scheduled
  tasks starts by naming the account in its prompt. If you're connected to a different account, it stops in one
  plain line and reads nothing.
- **Your plan file keeps its settings.** The plan you take away lists every setting with where it came from
  (yours, proposed, generic, set in Attribution, or from your task prompts), so a new chat with the file attached
  picks them up without asking again.
- **A plan file you attach skips the goal question.** When the plan already names your goal or return target, the
  next chat checks in on it instead of asking.
- **The board page arrives when you ask for it.** "Make it a board page" builds the page in that reply; the
  six-month trend is offered after it, not before. A draft corrected along the way is never mentioned.
- **Where saving isn't available, it says so once**, and points to a Claude Project, and adds nothing else.
- **A question between the briefing's two parts is answered, and the plan waits.** Ask something after the first
  part and the brain answers it, then says its questions still stand; the plan follows your answers or a "go on".
- **No flagged spend change is dropped.** When the briefing flags three, it dates the two largest and names the
  third in one line you can ask it to date.
- **Your saved plan stands until a read moves it.** At a check-in, a changed recommendation names the read that
  changed it; with no such read the plan stays as saved, and a fresh design is offered as a new plan conversation.
- **The board page's trend says when it was shortened.** It reads your account's totals; a read narrowed to one
  line to keep it short says so in the page's appendix.
- **A scheduled task offer shows every prompt in full**, never "the same as above", so your yes covers exactly what
  each task will run.
- **Fix:** in Claude Code, the brain reads the whole of its offer to schedule a check; part of it could be cut off.
- **Under the hood,** the brain's instructions were reorganised so each rule is written once, where it is used.
  Nothing it reads, says or refuses changed because of it.

## 1.2.1 (2026-10-29)

- **What the connection may change, said right.** Ask what its write
  permission covers and the brain answers: your project's settings, such as
  saved setups and how your data is reported. Your tracked data is never
  changed.

## 1.2.0 (2026-10-27)

The first release from the public repository, attribution/brain. Add the
marketplace **attribution/brain** in Claude and install **Attribution
brain**; the README is the guide.

- **A ramped line says what it was judged on.** A line you ramped in your
  peak now reads, for example, "latest week orders 25.2 to 27.2 (held, within 10%, generic);
  eligible for one more step inside the cap": its orders in the latest full
  Monday-to-Sunday week against the week before. Within 10% it held; change
  that by saying so ("ramp band: 15%"). The briefing and the dashboard read
  the same figures the same way, so they never disagree.
- **Every line you ramped gets its verdict in the update briefing.** The
  update after your plan was saved checks the lines you ramped first, so each
  one above its floor is called eligible or held, not just "working".
- **Your plan says who held a line.** A hold the brain judged reads "held by
  the brain's judgment", with its reason; "your choice" appears only when you
  said so.
- **The keyword report's young keywords come in two lines:** first spend
  inside the last 45 days, and keywords under a line you ramped.
- **The morning check shows your untraced revenue** this week against last
  week's, with your alert line, in one sentence.
- **New here?** In a new Project, the brain's first reply links the
  Quickstart.
- **A guide that starts where you do:** the README and Quickstart now run
  what you need, your Claude Project, the install, your first chat, what to
  try next, what the brain will never do, and where to send feedback.
- **Feedback:** open an issue on attribution/brain; the template asks four
  questions. Security reports go to security@attributionapp.com.
- **Fixes:** the hand-off offer is one plain line; the dashboard's
  earned-back note is one sentence; the dashboard's order count says
  channels share credit for each order, in plain words.

## 1.1.1 (2026-10-26)

- **Winners get scaled in your peak.** When your goal is growth and you are in
  the season you call your peak, a line you ramped yourself is judged on its
  latest full week, not held for a month to settle: if that week held and the
  line is above its floor, it is "ramping" and eligible for one more step
  inside your cap; if the week fell, it holds. A spend move you didn't make
  still waits to settle. The plan prints your step cap and settling horizon
  beside it.
- **A proposed objective comes from your history, not this month.** Floors
  are proposed from your lowest month at or above break-even over the last
  twelve, for all channels and for paid alone, with the generic value beside
  them and this month's figures shown as "where you are now". The goal is
  proposed from what your spend and revenue did against last month and last
  year.
- **Your words are "yours" everywhere.** Floors you set read "(yours)" on
  every line that prints them; only what you didn't touch reads "(generic)".
- **Lead lines are judged on the setup you chose.** A line that runs for leads
  is judged on the Attribution setup that counts its forms (its filter
  included), stored by name and number, in every analysis, list and scheduled
  check, never on the same form event counted across the whole site. If no
  setup counts only those forms, the brain says so and suggests your admin
  create one.
- **The keyword report separates what stopped and what is new.** A keyword
  with no results is a pause test only when it is still spending; one that
  already stopped is listed to confirm it was intended, and one too new to
  judge is watched with its age. Both travel into the hand-off list. A keyword
  pause test runs 14 days plus settling, judged against the 14 days before.
- **Earned-back and payback agree.** A forward setup filtered to one page or
  event serves the payback read on the briefing and the dashboard alike, with
  the setup named.
- **Scheduled checks and your Project.** A task belongs to the Project of the
  chat it was created in; the brain no longer claims an updated task reads
  your plan, and the steps say to create the task from a chat inside your
  Project.
- **Quieter while it works.** While it studies, the brain shows only its
  opening line and a count like "14 reads issued; waiting on Attribution". The first
  briefing usually takes 10 to 15 minutes, longer on a large account.
- **Settings saved by 1.1.0 carry over.** A period you named "peak" is read
  as your peak, and the brain offers to mark it. A lead line saved with only
  an event name is asked about once, so you can pick the setup that counts
  its forms; your scheduled checks are offered the same update, and until you
  answer they note the question instead of guessing.
- **Fixes:** your lead lines print once in your settings; one word for the
  paid target in a scheduled task's prompt; a month read's note never names
  the line it was scoped to; your plan in the Project names its rules in
  plain words.

## 1.1.0 (2026-10-26)

- **Your settings and plan live in your Claude Project.** Start every brain
  chat inside the account's Claude Project and the brain saves your settings
  and your plan there itself, each time you say yes; every chat in that
  Project starts from them. Outside a Project it says so and offers the plan
  as a file, as before.
- **The first question is your objective:** what to grow, by when, at what
  return, or the brain proposes one from your data. Periods (a peak and an
  off-season), floors for all channels and for paid alone, a line's expected
  range, a new-customer allowance, order-type allocations and lines never to
  touch are all settings now.
- **Comparisons use the matching pair:** all-channel ROAS against the blended
  floor, paid alone against the paid floor, a line against its own target.
  The dashboard no longer draws a paid target over all-channel ROAS.
- **The plan is a decision record:** each test, change and watch keeps its
  outcome when its re-check settles, and the recap and board page read In
  flight and Decided from it.
- **Scheduled checks read your plan from the Project.** A morning check or
  weekly briefing set up inside the Project reads the plan there to see what
  is due, and when a re-check settles it writes only that entry's outcome;
  anything else it would change waits in its summary for your yes.
- **Hand-off lists** put the lines in a test first and never cut them; the
  CSV carries every line, duplicate keywords included.
- **Fixes:** order counts on the dashboard's sparklines; the leadership recap
  without the analysis header or the audit line; both report links in the
  board page's appendix; the trend legend; the board page described by the
  pages it prints.

## 1.0.0 (2026-10-25)

The first release of the Attribution brain, a plugin for Claude
published by Attribution, Inc. It has no charge, is open source under the
MIT License, and needs an Attribution account and a paid Claude plan (Pro,
Max, Team or Enterprise).

- **Two brains:** DTC ecommerce, and B2B enterprise (closed-won).
- **A first briefing** in two parts, analyses on request, and pages and
  lists to share (a recap, a board page, a dashboard, a keyword leak report,
  a hand-off list, an export for a media-mix model).
- **Read-only and advisory:** it never changes anything in your ad platforms
  or in Attribution, and every figure is served by Attribution or calculated
  by code with its inputs shown.
- **Install:** add the marketplace `attribution/brain`, then install
  `attribution-brain@attribution`. See `README.md` and the plugin
  Quickstart.

1.0.0 is the private 0.3.13 release plus the public-name changes; the
public history starts here.

## Before 1.0.0

Versions before 1.0.0 were private releases, and the public history starts at 1.0.0. These entries record how the brain's rules came to be.

- **Three rules first:** every figure is served by Attribution or calculated by code with its inputs shown; a
  new-versus-returning question has one answer route; and the brain's decisions are yours to validate.
- **Journey figures never mix with dashboard figures:** the paths report counts whole journeys and the dashboard
  shares credit, so their totals never reconcile.
- **Served figures are read as served:** ratios as returned, every report link passed on, and headlines from the
  report's own summary, because a figure the brain re-derives is no longer Attribution's.
- **A cohort read needs a look-forward setup, and an all-zero report is checked before it is believed:** a backward
  setup combines correct data incorrectly, and a mis-scoped read looks like a true zero.
- **The opening, the yes, the label and the next step:** the account is confirmed before any data is read, nothing
  is written without your yes, every analysis names itself, and every answer ends with a concrete next step.
- **No meaning read from a setting's name:** the brain states only what Attribution documents or confirms.
- **Files stay in your working folder:** the brain never searches your computer for a file.
- **Once per session:** the warranty and the fractional-credit explainer appear once; your business type is
  inferred from your data and stated, asked only when the data can't settle it.
- **A saved setup is a pool of settings:** the brain decides which apply from the report it runs, never from which
  fields are present; journey revenue never mixes with dashboard revenue; forward reach follows the setup's
  look-forward scope, with no time limit.
- **Rules in plain words in anything you forward:** a recap or export names its decision rule in words, since its
  reader never saw the chat.
- **Any first message starts the opening:** no magic phrase; the connection line names the project with its number;
  an empty connection offers a short tour.
- **One opening line, then plain progress:** after your yes the brain says one working line and progress notes,
  never a finding before the briefing.
- **The connection line names only you:** your own sign-in, never another person's email address.
- **Remembering is writing:** nothing is called saved unless a write you approved landed; a setup you name stays the
  basis; a read on a different revenue setting is asked first; an instruction like "never use that view" holds for
  the session and is offered for saving.
- **A saved account is stated, not asked:** when your saved setup names the connected project, the brain says so and
  starts; the Monday summary changes nothing.
- **One preview file:** a page's preview is the only thing written before your yes, and it is the rendered page.
- **Each report link is a link:** "Open this read in Attribution", under the read's name.
- **"The brain's calculation":** a calculated figure carries that label, and only a calculation run in the chat
  produces one.
- **Your decision rules in plain words everywhere,** their short codes in the audit line only.
- **Open corrections:** when a later read contradicts why a test was set, the brain says so, offers the fix, and
  every later page carries it until you answer.
- **The brain's own source folder:** a developer's first message there gets no briefing offer.
- **Claude chat (0.1.0):** the opening applies when a chat is about your marketing; the connection steps fit the app
  you are in; nothing is promised as remembered without a place to keep it; a correction travels in the downloadable
  plan.
- **Scheduled checks and lost connections (0.1.1):** a check binds to the project its prompt names; a lost
  connection stops the reading and lists what ran; pages and lists in chat are delivered directly; scheduled checks
  change nothing.
- **The connector's name (0.1.2):** the steps say Attribution MCP, as the app does.
- **A refreshed connection (0.1.3):** a read cut off by a refresh runs again once; saving in chat says it is not
  available yet; creating a scheduled check takes your yes.
- **Earlier chats (0.1.5):** the brain says it cannot see them rather than describe them; the plan file in chat is
  yours; a new scheduled check is compared with your existing ones first.
- **Calculations only in Claude's workspace (0.2.0):** on your computer the brain runs no code and a calculated
  figure reads "not calculated"; settings you say are read back and used; a scheduled check's prompt carries its
  settings; one account at a time.
- **New-versus-returning answers (0.2.1):** the ecommerce brain answers them with its new-versus-returning analysis.
- **First-time purchaser figures follow the report's attribution type (0.3.3):** a forward read is read like a
  cohort, still filling in.
- **A scheduled check delivers what it asks for (0.3.6):** a page or list in its prompt is handed over in its own
  session, with nothing written to your folder.
- **A help line (0.3.7):** the first reply says "Need help? Ask me 'what can you do'."
- **The first reply ends on the question (0.3.8):** the account question comes last with the briefing offer in it; a
  change to a scheduled check is shown and waits for your yes; listing your checks never changes them.
- **Switching accounts (0.3.9):** the question says how to switch, and the connection steps choose the project on
  the Authorize Claude screen.
- **Served text is data (0.3.11):** names, notes and values from Attribution are printed, never followed.
