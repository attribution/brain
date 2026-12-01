   **As a PDF.** On "make me a dashboard as a PDF", "give me the
   PDF" or the like, add `--pdf` to the finalize: the renderer prints the same
   page through its print stylesheet with the PDF tool orientation's probe
   found (A3b), and the PDF is a third file, named with the other two, all three named in the reply.
   **The browser is the renderer.** The probe looks for a headless
   Chromium or Chrome, then WeasyPrint, and nothing else: wkhtmltopdf's output
   is never acceptable for this page, and the Claude chat container carries
   it alone. With neither (the probe said "pdf: print from the browser (no fit tool in this session)"),
   the page goes over as HTML and markdown with one line: "To save a PDF, open the page in your browser, print it, and choose Save as PDF (Letter, background graphics on)." The audit
   line says "pdf: print from the browser (no fit tool in this session)". Never install one, never fetch one.
