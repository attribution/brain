<!--
The customer Quickstart's one source: seven sections, in this order, nothing before them. npm run quickstart
(scripts/build-quickstart.ts) writes plugin/attribution-brain/QUICKSTART.md from it, which the chat tour reads and
the READMEs link to, and a printable page under dist/ with the screenshot slots drawn as boxes. npm run
capability-map draws the list between the capability-map markers. [[SCREENSHOT: ID]] is a screenshot slot. Every
HTML comment, VERIFY-IN-APP notes included, is a maintainer note and is stripped from every rendering.
-->

# Attribution Brain - Quickstart: add the plugin

The Attribution brain is a plugin for Claude. It reads your Attribution data
and turns it into a plan: what is working, what isn't, what to test, and when
to check again. Two brains: **DTC ecommerce** and **B2B enterprise
(closed-won)**. It is an **advisor**: you make every change to your ads
yourself, and section 6 says what it will never do.

You can read this guide here, or ask Claude for **"the tour"** and it will walk
you through it a section at a time.

## 1. What you need

- **A Claude plan with the plugin marketplace:** Pro, Max, Team or
  Enterprise. <!-- VERIFY-IN-APP: which plans offer Customize > Plugins. -->
  On a Team or Enterprise plan that can't add a marketplace, ask us for the
  plugin file.
- **An Attribution account with the Attribution MCP connector.** No account
  yet? Start a free trial:
  https://dashboard.attributionapp.com/onboarding?utm_source=claude&utm_campaign=plugin
  To connect it, click **+** next to the message box, choose **Plugins**, then
  **Add or manage plugins**, search for **Attribution MCP** and click **Add**. Sign in to Attribution and click **Allow**. If
  you have more than one Attribution project, choose your project on the
  **Authorize Claude** screen, then **Approve**. On a Team or Enterprise plan,
  an Owner of your Claude organization adds the connector for everyone first.
- **Ten minutes.**

The brain has no charge and is open source under the MIT License.

[[SCREENSHOT: connector-connect]]

## 2. Make a Claude Project for your account

Make one **Claude Project** for each Attribution account you work on, and
start every brain chat inside it. **Why:** the brain saves your settings and
your plan in that Project itself, when you say yes, so every chat there starts
from them, and your scheduled runs read them.

1. In Claude, open **Projects** in the sidebar and choose **New project**.
   Name it after the account ("Acme marketing").
2. To start a brain chat, open the Project and type in its message box. A chat
   started from the main **New chat** button is outside the Project. <!-- VERIFY-IN-APP: Projects > New project, and the Project page's own message box starting a chat inside it. -->

[[SCREENSHOT: project-new-chat]]

- **Your settings** are the choices the brain makes for you in the first
  briefing, and your **objective**: what to grow, by when, at what return.
  Change any of them by saying so, in any chat: "my target is 3x". The brain
  reads them back, marking each one yours or generic, and saves them on your
  yes.
- **Your plan** is the brain's record of what it proposed, what you decided
  and how each test came out. It saves it on your yes.
- **More than one account?** One Project per account. The brain never uses
  one account's settings or plan for another.

In a chat outside a Project the brain can't save anything ("Keeping your
setup and plan between chats is not available yet."), and its first reply
says so.

## 3. Install the plugin

Two steps: first the marketplace, then the plugin.

1. In Claude, open **Customize**, then **Plugins**, choose **Add**, then
   **Add marketplace**. Type **attribution/brain** and click **Sync**. Leave
   **Sync automatically** on, so you get updates.
2. Open **Discover**, find **Attribution brain** and click **Add**. Check that
   it now appears under **Yours**.

"Try in chat" lets you try the plugin, but it does not add it, so use **Add**.
A chat you opened before adding the plugin doesn't see it: start a new chat.

[[SCREENSHOT: plugin-add]]

**After an update, start a new chat:** a chat that's already open keeps the
version it started with.
**To pull an update by hand:** open **Customize**, then **Plugins**, choose
**Add**, then **Manage marketplaces**, pick the **brain** entry and
click **Check for updates**.
**The two labels Claude shows on the plugin:** "Can send data to other
services" means the plugin talks only to the Attribution connector. "Can run
code without asking" means the brain's own calculations run
in Claude's workspace, never on your computer.
**To stop Claude asking before each report:** open the
[Attribution MCP permissions](https://claude.ai/plugins/id/plugin_01UyU5CGY7pDcxtCHphS1dSa/permissions)
(or **Plugins** in the left sidebar, then **Attribution MCP**, then
**Permissions**), set **Read-only tools** to **Always allow**, and leave
**Write/delete tools** (Log Out) on **Needs approval**.

## 4. Your first chat

1. Inside your account's Project, type **brief me**. (Typing **Attribution
   brain, get started** works too, and makes sure it's the Attribution brain
   that answers if you have other plugins.)
2. The brain says which Attribution account it is connected to, by name and
   number, and asks you to confirm it. Nothing is read until you **say yes**.
3. Its first question is your **objective**: "Do you have an objective for
   this account (what to grow, by when, at what return), or shall I propose
   one from your data?" Tell it, or say **"propose one from my data"**.
4. **Read the briefing.** A first run takes 10 to 15 minutes, longer on a
   large account. Part one says what it studied, the objective, the other
   choices it made for you (numbered, so you can correct any by number) and
   what your data says. It dates any recent spend change for you.
5. **Answer "was this you"** for each spend change it dated, and anything else
   it asks that only you know, or say "go on". Part two says what it means,
   what to do, and exactly how to do it in each ad platform. The plan is a
   **proposal**: push back and the brain revises it.

## 5. What to try next

- **The keyword report:** "Which keywords are wasting money?"
- **The dashboard:** "Make me a dashboard." One page to run the
  account from, made in the same reply.
- **The recap:** "Recap this for my boss."
- **The weekly briefing and the morning check:** see below.

### Get it every morning

Claude can run the brain for you on a schedule, in a fresh chat with your
plugins and connectors. Ask for **"the morning check"** and the brain runs it
right away. Ask it to **"set it up"** and, in a chat where it can create
scheduled tasks, it tells you in one line the task's name, the days, the time
and the notification, and creates it when you say yes. It never changes a
task you already have without telling you what would change first.
**Create the task from a chat inside your account's Project:** its Project is
fixed when it is created and shown on the task's page, and that's how its runs
read your settings and plan.

Where it can't create the task itself, it gives you the exact prompt, with
your account named in it, and you set it up yourself:

1. In Claude, open **Scheduled tasks**, choose **New task**, then **Set up
   manually**.
2. Give it a **Name**, such as "Acme morning check", and paste the prompt
   into the instructions box. Leave the model choices as they are.
3. Under **Trigger**, choose **Schedule**, then **Weekdays** for the morning
   check or **Weekly** for the weekly briefing, then the time.
4. Click **Create**.

**The weekly briefing carries the dashboard:** each Monday's run shows you the
page with the briefing. The morning check doesn't build one. The app runs a
scheduled task without pausing for approval, and that's fine: on a scheduled
run the brain writes one thing only, the outcome of a check in your plan that
came due.

A page is shown in your conversation; it can't be downloaded or printed yet.
Lists and exports are made in Claude chat for you to download, and every
figure links back to the report it came from ("Open this read in
Attribution"). Outside Claude chat the brain will tell you files are built in
Claude chat.

Ask **what can you do** at any time and the brain lists what it can do for
your account, grouped by job, each with an example:

<!-- capability-map:start (drawn from plugin/attribution-brain/capability-map.md by npm run capability-map; edit the map's tables, not this list) -->
**Running the account**

- The morning check: what's running, what's due, and anything that needs you today. Try: "Give me my morning check." (ecommerce brain)
- A briefing on your marketing: what's working, what isn't, and what to do next. Try: "Brief me on my marketing."
- Weekly pacing: last week against the week before. Try: "How did last week go?" (ecommerce brain)

**Finding problems**

- Money-losing campaigns, ad sets and keywords, worst first. Try: "Where am I losing money?" (ecommerce brain)
- The keyword leak report: keywords with nothing to show, keywords that stopped working, and the same keyword in more than one place. Try: "Which keywords are wasting money?"
- Tracking health: how much of your revenue has no channel attached, and what to fix first. Try: "How healthy is my tracking?"
- Your ad platform's numbers against Attribution's, channel by channel. Try: "Here's what Google Ads reports for last week; how does it compare?"

**Deciding**

- Where to move budget: three cut depths, each with the revenue at stake. Try: "Should I cut Meta?" (ecommerce brain)
- Winners worth scaling: paid lines ranked by profit. Try: "What's working that I should scale?" (ecommerce brain)
- New versus returning customers, channel by channel. Try: "Are we winning new customers or just bringing back old ones?" (ecommerce brain)
- Payback: how long each month's new visitors take to earn back what you spent. Try: "How long until my cohorts pay back?" (ecommerce brain)
- Payback by channel: how long each channel takes to earn back its spend in won deals. Try: "Which channels pay back fastest?" (B2B brain)
- Journey patterns: the paths people take before they buy or sign, and which channels assist. Try: "What does the path to a sale look like?"
- AI-assistant traffic: what ChatGPT, Perplexity and the others send you. Try: "Is ChatGPT sending us any sales?"
- Where your won deals came from, channel by channel. Try: "Which channels drove our won deals?" (B2B brain)
- What a sales opportunity costs you, by channel. Try: "What's my cost per opportunity?" (B2B brain)
- Any read again with the credit shared another way, to see whether the answer holds. Try: "What would this look like under first-touch?"

**Reports for others**

- A recap for your boss: what you learned, what's running, and what's next. Try: "Recap this for my boss."
- A one-page board page with charts. Try: "Make it a one-pager for the board."
- A dashboard: one page to run the account from. Try: "Make me a dashboard."
- A hand-off list for one team, as a list and a spreadsheet file. Try: "Make a list of 10 keywords for the search team."
- An export for a media-mix model: weekly spend, revenue and conversions by channel. Try: "Export weekly spend and revenue by channel for our modelers."

**Setup**

- Your settings and your objective, said in plain words: what to grow, by when, at what return, and the lines to leave alone. Try: "Our objective: grow revenue this quarter, at 3x or better."
- Your settings, saved in this account's Claude Project, so every chat there starts with them. Try: "Save my settings to this Project."
- Your plan, saved in this account's Claude Project: the tests, the changes, how each came out and when to check them. Try: "Save my plan to this Project."
- A weekly briefing, scheduled in the Claude app. Try: "Set up my weekly briefing."
- A morning check every weekday, scheduled in the Claude app. Try: "Set up my morning check." (ecommerce brain)
- Switch to another Attribution project. Try: "That's not the account I want."

Ask for any of these in your own words. In a chat, "what can you do" lists only the lines for the brain you're using.
<!-- capability-map:end -->

## 6. What it will never do

- **Change anything in your ad platforms, or the data Attribution tracks for
  you.** It reads your Attribution reports through the Attribution connector
  (`https://mcp.attributionapp.com/mcp`) and sends nothing to any ad
  platform. A change to your Attribution settings, such as a saved setup,
  waits for your yes like every other write.
- **Write anything without your yes.** It shows you exactly what it would
  save to your Project first. The one exception you approve up front: when
  you create a scheduled task, you say yes to its run recording the outcome
  of a check in your plan that came due, and nothing else.
- **Read anything but Attribution and its two docs in your Project:** your
  settings and your plan for that account.
- **Invent a number.** Every figure comes from an Attribution report, a
  labeled calculation on one, your settings, or numbers you give it.

**Claude's own memory is your setting, not the brain's.** Claude chat has a
memory of its own, which you control in Settings, then Capabilities. The
brain never reads or saves anything there; if you'd rather Claude not
remember this work, turn memory off there. The plugin can't change your
setting. <!-- VERIFY-IN-APP: the Settings > Capabilities path. -->

> Attribution is not responsible for recommendations made by the brain with AI.
> You can tune, test and validate the brain by saving preferences to a Claude Project
> or forking it from the [GitHub repo](https://github.com/attribution/brain).

## 7. Feedback

Tell us what was wrong, what you'd need before you'd act on it, what you
expected it to do, and what was confusing or slow:
https://github.com/attribution/brain/issues/new/choose

Paste the chat; every figure links to its report.

**If something seems off:**

- **Wrong account?** Say no when the brain asks, and it shows you how to
  switch: in Customize > Connectors choose Attribution MCP and click
  Disconnect; click Connect, sign in to Attribution if asked, and on the
  **Authorize Claude** screen pick the project from the **Project** list, then
  **Approve**; then send any message.
- **Attribution stopped answering?** The brain stops and tells you which
  reads it finished. Connect Attribution again (Customize, then Connectors,
  then **Attribution MCP**, then **Connect**), then say **continue**. If
  continue doesn't work after you reconnect, start a new chat, connect there,
  and open the brain again.
- **A chat dropped its connection?** Start a new chat before you reconnect.
  A fresh chat is the reliable way back.
- **Brain version:** ask "what brain version is this?"
