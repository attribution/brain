# Attribution media-mix export

A Claude plugin that builds one thing: an export of your Attribution data for a media-mix model. It reads weekly
attributed spend, revenue and conversions by channel (the 52 most recent complete weeks, by default) and writes a CSV
with a README for whoever runs your model, only after you say yes to the exact files it shows you.

- **Where it runs:** Claude chat, or Cowork in the cloud, where files can be built. On Claude Code or Cowork with a
  folder on your computer, it says that files are built in Claude chat.
- **What it needs:** your Attribution account, through the Attribution connection this plugin sets up.
- **What it never does:** change anything in Attribution, do its own arithmetic on your figures, or write a file you
  have not seen and approved.

For analyses, briefings and pages, install the Attribution brain plugin. This plugin only builds the export.

Ask: "Export weekly spend and revenue by channel for our MMM."
