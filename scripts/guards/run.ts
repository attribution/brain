/**
 * The architecture audit, one command: `npm run audit`. Prints every section's tables (markdown) over the plugin folder
 * as it stands, and can write the headline numbers to a file to compare a change against.
 *   npm run audit                 # print all sections
 *   npm run audit -- --json PATH  # also write the headline numbers to PATH
 */
import { writeFileSync } from "node:fs";
import { leakage, leakageReport } from "./leakage.js";
import { LOCATION_NOTE_RE, normalize, shippedFiles, shippedSkills, sum, wordCount } from "./lib.js";
import { goldensReport } from "./goldens.js";
import { mirrorReport, surfaceReport } from "./mirrors-and-surfaces.js";
import { copyCost, couplings, hitSplit, pathForms, reconciliation } from "./paths.js";
import { listingReport } from "./rules.js";
import { LINE_LIMIT, WORD_LIMIT, depsReport, graph, loads, sizeReport } from "./size-and-deps.js";

const files = shippedFiles();
const g = graph(files);
const L = loads(g);
const named = (ids: string[]) => sum(ids.map((i) => g.words.get(i) ?? 0));
const BRIEFING_EXAMPLE = ["skill:briefing", "doc:always-on", "doc:output-formatting", "doc:settings", "doc:config-resolution", "skill:orientation"];

/** Point checks the review cites: the always-on changelog preamble, the location note, banned working words. */
function pointChecks(): string {
  const ao = files.find((f) => f.rel === "always-on.md")!.text;
  const pre = ao.slice(0, ao.indexOf("\n1. **"));
  const skills = shippedSkills(files);
  const noteLines = skills.map((s) => (s.body.match(LOCATION_NOTE_RE)?.[0] ?? "").split("\n").filter(Boolean).length);
  const derived = sum(skills.map((s) => (s.body.match(/brain-derived/g) ?? []).length));
  return [
    `always-on.md before rule 1: ${pre.split("\n").length} lines, ${wordCount(pre)} words (of ${wordCount(ao)}).`,
    `"In this plugin (generated)" block: in ${noteLines.filter((n) => n > 0).length} of ${skills.length} skills, ${Math.max(...noteLines)} lines each, ${sum(noteLines)} lines in all.`,
    `The four documents every skill names (always-on, config-resolution, no-math-discipline, output-formatting): ${sum(["always-on", "config-resolution", "no-math-discipline", "output-formatting"].map((n) => wordCount(files.find((f) => f.rel === `${n}.md`)!.text)))} words.`,
    `Skill files quoting the "2026-10-23 chat" incident: ${skills.filter((s) => normalize(s.body).includes("2026-10-23 chat")).length}.`,
    `"brain-derived" in skill bodies (a label always-on rule 13 bans on the surface): ${derived}.`,
  ].join("\n");
}

const sections: [string, string][] = [
  ["0. Point checks", pointChecks()],
  ["1. Leakage inventory", leakageReport(leakage(files))],
  ["2. Size audit", sizeReport(g) + `\n\nThe briefing run's named reads (${BRIEFING_EXAMPLE.join(", ")}): ${named(BRIEFING_EXAMPLE)} words.`],
  ["3. Dependency graph", depsReport(g)],
  ["4. Mirror audit", mirrorReport()],
  ["5. Surface matrix (counts)", surfaceReport()],
  ["P1. Phase 2: path references vs content citations", hitSplit() + "\n\n" + pathForms()],
  ["P2. Phase 2: the four universally-named documents, copy cost", copyCost()],
  ["P3. Phase 2: goldens by skill", goldensReport()],
  ["P4. Phase 2: test and settings couplings", couplings()],
  ["P10. Amendments: the listing check", listingReport()],
  ["P14. Amendments: the path tallies reconciled", reconciliation()],
];

for (const [h, body] of sections) console.log(`\n## ${h}\n\n${body}`);

const jsonAt = process.argv.indexOf("--json");
if (jsonAt > 0) {
  const skills = shippedSkills(files);
  const leaks = leakage(files);
  const out = {
    shippedTextFiles: files.length,
    leakage: { total: sum(leaks.map((r) => r.total)), filesWithHits: leaks.filter((r) => r.total > 0).length },
    skills: {
      count: skills.length,
      overLines: skills.filter((x) => x.bodyLines > LINE_LIMIT).map((x) => x.name),
      overWords: skills.filter((x) => x.bodyWords > WORD_LIMIT).map((x) => x.name),
      bodyWords: sum(skills.map((x) => x.bodyWords)),
      descriptionWords: sum(skills.map((x) => wordCount(x.description))),
      descriptionChars: sum(skills.map((x) => [...x.description].length)),
    },
    instructionLoad: Object.fromEntries(L.map((l) => [l.name, { own: l.own, direct: l.direct, closure: l.closure.toLocaleString("en-US") }])),
    briefingNamedReads: named(BRIEFING_EXAMPLE),
  };
  writeFileSync(process.argv[jsonAt + 1], JSON.stringify(out, null, 2) + "\n");
}
