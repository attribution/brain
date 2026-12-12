/**
 * Build the plugin Quickstart's renderings from its source:
 *
 *   docs/quickstart/plugin.md  ->  QUICKSTART.md at the repository root    (the clean text; the tour links to it)
 *                              ->  plugin/attribution-brain/QUICKSTART.md (the same text, the capability list as a pointer
 *                                                                            to the capability map: the tour reads it there)
 *                              ->  dist/quickstart-plugin-pdf.html         (the PDF half, screenshot slots kept)
 *
 * Maintainer comments (HTML comments, VERIFY flags) are stripped; screenshot slots are dropped from the plugin copy and
 * drawn as boxes in the PDF page. A test fails the suite when the plugin copy no longer matches its source.
 *
 *   npm run quickstart
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marked } from "marked";
import { REPO_ROOT } from "./plugin-paths.js";

export { REPO_ROOT };
export const PLUGIN_SOURCE = path.join(REPO_ROOT, "docs", "quickstart", "plugin.md");
/** The Quickstart at the repository root (the tour's link), and the same text in the plugin, which the tour reads. */
export const PLUGIN_COPY = path.join(REPO_ROOT, "QUICKSTART.md");
export const IN_PLUGIN_COPY = path.join(REPO_ROOT, "plugin", "attribution-brain", "QUICKSTART.md");
const DIST = path.join(REPO_ROOT, "dist");

/** Strip maintainer comments and tidy whitespace; keeps markdown otherwise intact. */
export function clean(md: string): string {
  return md
    .replace(/[ \t]*<!--(?! @)[\s\S]*?-->/g, "")
    .split("\n").map((l) => l.replace(/[ \t]+$/, "")).join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim() + "\n";
}

/** The plugin Quickstart's clean text (comments stripped; screenshot slots dropped unless kept). */
export function pluginQuickstart(keepSlots = false, src = readFileSync(PLUGIN_SOURCE, "utf8")): string {
  const md = clean(src);
  return keepSlots ? md : md.replace(/\[\[SCREENSHOT: [\w-]+\]\]\n?/g, "").replace(/\n{3,}/g, "\n\n");
}

/**
 * The plugin's own copy, which the tour reads: the same text, except that the capability list (the capability map's
 * section 1, "Either brain", word for word) is one line naming that section, so the brain does not carry it twice.
 */
export function inPluginQuickstart(src = readFileSync(PLUGIN_SOURCE, "utf8")): string {
  const list = /<!-- capability-map:start[\s\S]*?<!-- capability-map:end -->/;
  if (!list.test(src)) throw new Error("docs/quickstart/plugin.md: the capability-map markers are missing");
  return pluginQuickstart(false, src.replace(list,
    "(The tour reads this list from `capability-map.md`, section 1, \"Either brain\", in the plugin.)"));
}

export function pdfHtml(pdfMd: string, title = "Attribution Brain - Quickstart: add the plugin"): string {
  const withSlots = pdfMd.replace(/\[\[SCREENSHOT: ([\w-]+)\]\]/g,
    (_m, id: string) => `<div class="shot">Screenshot: ${id}</div>`);
  const body = marked.parse(withSlots, { async: false }) as string;
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>${title}</title>
<style>
body { font: 15px/1.55 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #1a1a1a; max-width: 44em; margin: 2.5em auto; padding: 0 1.5em; }
h1 { font-size: 1.7em; } h2 { font-size: 1.2em; margin-top: 1.8em; border-top: 1px solid #ddd; padding-top: 1em; }
code { background: #f2f2f2; padding: 0 .25em; border-radius: 3px; }
.shot { border: 2px dashed #aaa; color: #777; padding: 2.5em 1em; text-align: center; margin: 1em 0; }
h2 { page-break-after: avoid; } .shot { page-break-inside: avoid; }
</style></head><body>
${body}</body></html>
`;
}

function main() {
  writeFileSync(PLUGIN_COPY, pluginQuickstart());
  writeFileSync(IN_PLUGIN_COPY, inPluginQuickstart());
  mkdirSync(DIST, { recursive: true });
  writeFileSync(path.join(DIST, "quickstart-plugin-pdf.html"), pdfHtml(pluginQuickstart(true)));
  console.log("wrote QUICKSTART.md, plugin/attribution-brain/QUICKSTART.md and dist/quickstart-plugin-pdf.html");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
