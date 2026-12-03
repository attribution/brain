# The stranger install test

For the owner. Run it in a **fresh claude.ai account** that has never had the
plugin, on a Pro, Max, Team or Enterprise plan, with
**attribution/brain** (the public repository) as the marketplace source. Read
nothing else first: you are a stranger who found the repository. Write down each
step's result (pass, or what you saw instead) and paste the chat into the
release's PR.

Before you start: the marketplace's `main` is what you test. A new install
takes `main` as it stands, so before a release `main` is the candidate
(`docs/dev/RELEASING.md`, "Cutting a release").

## Steps

1. Open https://github.com/attribution/brain in a private browser window.
   **Expect:** the README opens on "# Attribution Brain", says in a few lines
   what the brain is, and links to the Quickstart. Follow that link.
   **Expect:** the Quickstart opens, and its first section is "1. What you
   need". Follow it for the steps below.
2. In claude.ai, sign in with the fresh account.
3. Click **Customize**, then **Connectors**. Find **Attribution MCP** and
   click **Connect**. Sign in to Attribution (the live account you test with) and click
   **Allow**; if you have more than one project, choose it on the **Authorize
   Claude** screen, then click **Approve**.
   **Expect:** Attribution MCP shows as connected.
4. Click **Projects** in the sidebar, then **New project**. Name it
   **Brain test** and create it.
   **Expect:** the Project page opens with its own message box.
5. Click **Customize**, then **Plugins**, then **Add**, then **Add
   marketplace**. Type **attribution/brain** and click **Sync**. Leave **Sync
   automatically** on.
   **Expect:** the marketplace appears, labeled **brain**.
6. Click **Discover**, find **Attribution brain** and click **Add** (not "Try
   in chat").
   **Expect:** Attribution brain appears under **Yours**, with the two labels
   "Can send data to other services" and "Can run code without asking".
7. Go back to the **Brain test** Project. In the Project's own message box
   (not the main New chat button), type **brief me** and send.
8. **Expect this first reply, line for line** (your account's name, project
   number and sign-in in place of the brackets, and the version in
   `plugin/attribution-brain/.claude-plugin/plugin.json` on `main` with its
   commit):

   > Connected to **[account] (project [id])**, signed in as [your login].
   >
   > This connection can run every analysis in the brain; brain version [version] ([commit]).
   >
   > No saved settings in this Project, so I'm using generic starting values.
   >
   > New here? [Read the Quickstart](https://github.com/attribution/brain/blob/main/plugin/attribution-brain/QUICKSTART.md).
   >
   > Need help? Ask me 'what can you do'.
   >
   > Is **[account] (project [id])** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

   **Fail if:** any report was read before this reply, a view, method or
   report is named in it, the New-here line is missing, or the reply does not
   end on the question. Open the New-here link: it lands on the Quickstart you
   followed in step 1.
9. Type **yes**.
   **Expect:** "Do you have an objective for this account (what to grow, by
   when, at what return), or shall I propose one from your data?"
10. Type **propose one from my data**.
    **Expect:** one opening line, then only "<n> reads issued; waiting on
    Attribution" while it works (10 to 15 minutes on a first run), then part
    one of the briefing: what it studied, the proposed objective first among
    its numbered assumptions, what your data says, and for each spend change
    it dated, a "was this you" question. Every figure has an "Open this read
    in Attribution" link.
11. Answer each "was this you" (yes, me / no) and send.
    **Expect:** part two: what it means, what to do, how, one closing
    question, and an offer to save your settings and plan to this Project
    that waits for your yes.
12. Type **yes** to the save.
    **Expect:** "Saved to this Project as [account]/settings.md" (and the
    plan), and the two docs appear in the Project's files.
13. Start a **second chat inside the Project** and type **brief me**.
    **Expect:** the settings line reads "Using your settings for [account]
    (project [id]) from this Project", and there is **no** New-here line.
14. Open https://github.com/attribution/brain/issues/new/choose.
    **Expect:** one template, "Feedback on the brain", asking the four
    questions, and a security link instead of blank issues.

## Pass

Every **Expect** holds. Note anything a stranger would have been stuck on,
even when it passed (a label that differs from the Quickstart, a step the
Quickstart skips), and fix the Quickstart before promotion.
