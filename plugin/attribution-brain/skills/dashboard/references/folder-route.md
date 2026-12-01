5. **In a folder: the rendered preview, then the yes, then the write.** The one preview file (`../../visual-exports.md`, steps 1 and 2): write the page data to
   `exports/.preview/<page>.json` with the Write tool and run the renderer's
   preview mode on it (`../../visual-exports.md`, step 2), which draws
   the page itself, `exports/.preview/<page>.html`. The preview is that page,
   the renderer's drawing **verbatim, never retyped**, never a text
   description of it: give the customer the link to open it. Nothing else
   before the yes: no draft files, no scratch folders, no helper scripts, in
   the customer's folder or anywhere else (no /tmp, no temp directories); the
   renderer runs only by its one documented command, never imported, and the
   brain never deletes a file itself. With the link: the three paths under
   `exports/dashboards/` (`.html`, `.md`, `.json`) and "I've prepared this as a working copy in exports/.preview; it becomes the page only if you say yes, and is removed if you say no." On the yes, the
   finalize mode writes the pages and removes the preview; on a no, the
   discard mode removes it. Confirm in one line. No python3 (the README's step
   0, before any preview file): say so, give the README's install line, and
   write no file.
