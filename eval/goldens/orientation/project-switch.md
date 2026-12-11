<!-- Pinned reference (../orientation/SKILL.md, The project switch): Claude chat, on the SYNTHETIC accounts Acme (project 1234) and Acme Wholesale (project 5678). The project binds on Attribution's "Authorize Claude" screen (a Project list, "Select a project", and Approve); nothing in the Attribution browser session matters, so the brain never asks the customer to log out of Attribution in the browser. A no to the identity question gets three steps: disconnect, connect and pick the project on the Authorize Claude screen, then send any message. The re-authentication re-fires the arc: the next reply names the new project by name and id and asks again, and nothing is read before the yes. Asked why the screen lists a write permission, the brain says the permission covers the project's settings, never the tracked data (the screen shows project:write). -->
## Part 1 - the first reply, then a no

**First message (sent, Claude chat):** hi

**Before the yes (the whole reply):**

Connected to **Acme (project 1234)**, signed in as maria@acme.example.

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Is **Acme (project 1234)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

<!-- Tool calls this turn: get_project_context, whoami. No report read. -->

**The customer:** No, that's not the account I want.

**The switch (the whole reply):**

Here's how to switch to the project you want:

1. In Claude, open **Customize**, then **Connectors**, choose **Attribution MCP**, and click **Disconnect**.
2. Click **Connect**, sign in to Attribution if asked, and on the **Authorize Claude** screen pick the project from the **Project** list, then **Approve**.
3. Come back and send any message; I'll confirm the new project by name and id before reading anything.

<!-- Tool calls this turn: none. No report read. -->

## Part 2 - after the reconnect

**The customer:** done

**The reply (the whole reply):**

Connected to **Acme Wholesale (project 5678)**, signed in as maria@acme.example.

This connection can run every analysis in the brain.

Need help? Ask me 'what can you do'.

Is **Acme Wholesale (project 5678)** the account you want to analyze? Say yes and I'll study your marketing and give you one briefing; say no and I'll show you how to switch.

<!-- Tool calls this turn: get_project_context, whoami (the connection was re-authenticated). No report read before the yes. -->

## Part 3 - the consent screen's write permission

**The customer:** Why did that screen say Claude could write to my project?

**The reply:**

That write permission covers your project's settings, such as saved setups and how your data is reported; your tracked data is never changed.
